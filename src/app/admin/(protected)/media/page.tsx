import { prisma } from "@/lib/db";
import { MediaLibraryManager } from "@/components/admin/MediaLibraryManager";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const items = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
          Visual Assets
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Media Library
        </h1>
        <p className="mt-1 text-sm text-muted">
          Upload images, update alt text, and manage assets used across stays,
          food, and site branding.
        </p>
      </div>
      <MediaLibraryManager items={items} />
    </div>
  );
}
