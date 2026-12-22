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
    "Fast And Reliable ServiceCameroon (FARScmr)";
  const description =
    settings?.seoDescription ||
    settings?.tagline ||
    "Welcome to Fast & Reliable Service Cameroon. We help you source for guest houses, hotels, apartments, studios, RTK. No need to spend months searching ever!";

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${settings?.businessName || "Fast And Reliable ServiceCameroon (FARScmr)"}`,
    },
    description,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: settings?.businessName || "Fast And Reliable ServiceCameroon (FARScmr)",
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
