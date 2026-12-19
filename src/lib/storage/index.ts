import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { inspectImageBuffer, MAX_UPLOAD_BYTES } from "./image-utils";

export interface StoredFileResult {
  storageKey: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
}

export interface StorageAdapter {
  saveImage(buffer: Buffer, folder?: string): Promise<StoredFileResult>;
  deleteFile(storageKey: string): Promise<void>;
}

/**
 * Prevents path traversal by validating that a storage key only contains safe
 * path segments (no `..`, leading slashes, drive letters, or null bytes).
 */
export function isSafeStorageKey(key: string): boolean {
  if (!key || key.includes("\0") || key.startsWith("/") || key.startsWith("\\")) {
    return false;
  }
  if (key.includes("..") || key.includes(":")) {
    return false;
  }
  return /^[a-zA-Z0-9/_-]+\.[a-zA-Z0-9]+$/.test(key);
}

export function getLocalStorageRoot(): string {
  const configured = process.env.LOCAL_STORAGE_DIR || "storage/uploads";
  return path.resolve(process.cwd(), configured);
}

class LocalStorageAdapter implements StorageAdapter {
  async saveImage(buffer: Buffer, folder = "uploads"): Promise<StoredFileResult> {
    const validated = validateImageUpload(buffer);
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "") || "uploads";
    const filename = `${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${validated.extension}`;
    const storageKey = `${safeFolder}/${filename}`;
    const root = getLocalStorageRoot();
    const targetPath = path.resolve(root, storageKey);

    if (!targetPath.startsWith(root + path.sep)) {
      throw new Error("Invalid storage target path");
    }

    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, buffer);

    return {
      storageKey,
      url: `/api/media/${storageKey}`,
      mimeType: validated.mimeType,
      sizeBytes: buffer.length,
      width: validated.width,
      height: validated.height,
    };
  }

  async deleteFile(storageKey: string): Promise<void> {
    if (!isSafeStorageKey(storageKey)) return;
    const root = getLocalStorageRoot();
    const targetPath = path.resolve(root, storageKey);
    if (!targetPath.startsWith(root + path.sep)) return;
    try {
      await fs.unlink(targetPath);
    } catch {
      // Ignore already-removed files
    }
  }
}

class S3StorageAdapter implements StorageAdapter {
  private client: S3Client;
  private bucket: string;
  private publicBaseUrl: string;

  constructor() {
    const bucket = process.env.S3_BUCKET;
    const accessKeyId = process.env.S3_ACCESS_KEY_ID;
    const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
    const publicBaseUrl = process.env.S3_PUBLIC_BASE_URL;

    if (!bucket || !accessKeyId || !secretAccessKey || !publicBaseUrl) {
      throw new Error(
        "S3 storage requires S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, and S3_PUBLIC_BASE_URL.",
      );
    }

    this.bucket = bucket;
    this.publicBaseUrl = publicBaseUrl.replace(/\/+$/, "");
    this.client = new S3Client({
      region: process.env.S3_REGION || "auto",
      endpoint: process.env.S3_ENDPOINT || undefined,
      credentials: { accessKeyId, secretAccessKey },
    });
  }

  async saveImage(buffer: Buffer, folder = "uploads"): Promise<StoredFileResult> {
    const validated = validateImageUpload(buffer);
    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "") || "uploads";
    const storageKey = `${safeFolder}/${Date.now()}-${crypto.randomBytes(8).toString("hex")}.${validated.extension}`;

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
        Body: buffer,
        ContentType: validated.mimeType,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );

    return {
      storageKey,
      url: `${this.publicBaseUrl}/${storageKey}`,
      mimeType: validated.mimeType,
      sizeBytes: buffer.length,
      width: validated.width,
      height: validated.height,
    };
  }

  async deleteFile(storageKey: string): Promise<void> {
    if (!isSafeStorageKey(storageKey)) return;
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
      }),
    );
  }
}

export function validateImageUpload(buffer: Buffer) {
  if (!buffer || buffer.length === 0) {
    throw new Error("Uploaded file is empty.");
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error(
      `Image exceeds the maximum size limit of ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB.`,
    );
  }
  const detected = inspectImageBuffer(buffer);
  if (!detected) {
    throw new Error(
      "Unsupported file format. Upload a valid JPEG, PNG, WebP, or GIF image.",
    );
  }
  return detected;
}

export function getStorageAdapter(): StorageAdapter {
  const provider = (process.env.STORAGE_PROVIDER || "local").toLowerCase();
  if (provider === "s3") {
    return new S3StorageAdapter();
  }
  return new LocalStorageAdapter();
}
