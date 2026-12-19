import type { Metadata } from "next";
import "./globals.css";
import { getPublicSiteSettings } from "@/lib/data/public";
import { getPublicSiteUrl } from "@/lib/format";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSiteSettings().catch(() => null);
  const siteUrl = getPublicSiteUrl();
  const title =
    settings?.seoTitle ||
    settings?.businessName ||
    "FastAndReliableServiceCameroon (FARScmr)";
  const description =
    settings?.seoDescription ||
    settings?.tagline ||
    "Browse curated stays and freshly prepared food items and inquire directly via WhatsApp.";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${settings?.businessName || "FastAndReliableServiceCameroon (FARScmr)"}`,
    },
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: settings?.businessName || "FastAndReliableServiceCameroon (FARScmr)",
      images: settings?.ogImage?.url
        ? [{ url: settings.ogImage.url, alt: settings.ogImage.altText || title }]
        : settings?.heroPoster?.url
          ? [{ url: settings.heroPoster.url, alt: settings.heroPoster.altText || title }]
          : undefined,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-canvas text-ink antialiased selection:bg-violet/15 selection:text-ink">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
