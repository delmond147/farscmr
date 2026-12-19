import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { FoodForm } from "@/components/admin/FoodForm";

export const dynamic = "force-dynamic";

export default async function NewFoodPage() {
  const [media, settings] = await Promise.all([
    prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 60 }),
    prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { currency: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/food"
          className="inline-flex items-center gap-1.5 rounded-full border border-border-subtle bg-surface px-3.5 py-1 text-xs font-semibold text-muted shadow-xs transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to food menu
        </Link>
        <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          New Food Item
        </h1>
      </div>

      <FoodForm
        initial={{
          name: "",
          slug: "",
          status: "draft",
          availability: "available",
          featured: false,
          category: "Main Dishes",
          description: "",
          priceAmount: "",
          priceCurrency: settings?.currency || "XAF",
          portionSize: "",
          imageMediaId: "",
          imageUrl: "",
          sortOrder: 10,
        }}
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
