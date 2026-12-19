import { NextResponse } from "next/server";
import { getCurrentAdmin, verifySameOrigin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getStorageAdapter } from "@/lib/storage";
import { sanitizePlainText } from "@/lib/validation/schemas";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin" }, { status: 403 });
  }

  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rawAlt = formData.get("altText");
    const altText =
      typeof rawAlt === "string" ? sanitizePlainText(rawAlt).slice(0, 200) : "";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please choose an image file to upload." },
        { status: 400 },
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const adapter = getStorageAdapter();
    const saved = await adapter.saveImage(buffer, "cms");

    const media = await prisma.mediaAsset.create({
      data: {
        storageKey: saved.storageKey,
        url: saved.url,
        mimeType: saved.mimeType,
        sizeBytes: saved.sizeBytes,
        width: saved.width,
        height: saved.height,
        altText: altText || sanitizePlainText(file.name.replace(/\.[^.]+$/, "")),
      },
    });

    await prisma.adminAuditLog.create({
      data: {
        action: "create",
        entityType: "media",
        entityId: media.id,
        summary: `Uploaded media asset (${media.mimeType}, ${Math.round(media.sizeBytes / 1024)} KB)`,
      },
    });

    return NextResponse.json({ media }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Unable to upload image.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
