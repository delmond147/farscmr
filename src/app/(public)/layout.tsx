import { getPublicSiteSettings } from "@/lib/data/public";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { FloatingConciergeDock } from "@/components/layout/FloatingConciergeDock";
import { ConsentBanner } from "@/components/analytics/ConsentBanner";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getPublicSiteSettings();

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader settings={settings} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <FloatingConciergeDock settings={settings} />
      <ConsentBanner analyticsEnabled={settings.analyticsEnabled} />
    </div>
  );
}
