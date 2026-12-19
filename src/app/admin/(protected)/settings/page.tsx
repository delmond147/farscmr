import { prisma } from "@/lib/db";
import { getPublicSiteSettings } from "@/lib/data/public";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [settings, media] = await Promise.all([
    getPublicSiteSettings(),
    prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 80 }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
          Concierge Configuration
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Site Settings
        </h1>
        <p className="mt-1 text-sm text-muted">
          Configure brand identity, WhatsApp inquiry number, service areas,
          currency, hero media, and policies without code changes.
        </p>
      </div>

      <SettingsForm
        initial={settings}
        mediaLibrary={media.map((m) => ({
          id: m.id,
          url: m.url,
          altText: m.altText,
          width: m.width,
          height: m.height,
        }))}
      />
    </div>
  );
}
