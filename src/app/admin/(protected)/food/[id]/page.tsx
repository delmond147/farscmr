import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/db";
import { FoodForm } from "@/components/admin/FoodForm";
import type { FoodAvailability, PublishStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function EditFoodPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [item, media] = await Promise.all([
    prisma.foodItem.findUnique({
      where: { id },
      include: { imageMedia: true },
    }),
    prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" }, take: 60 }),
  ]);

  if (!item) notFound();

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
          Edit Food Item
        </h1>
      </div>

      <FoodForm
        initial={{
          id: item.id,
          name: item.name,
          slug: item.slug,
          status: item.status as PublishStatus,
          availability: item.availability as FoodAvailability,
          featured: item.featured,
          category: item.category,
          description: item.description,
          priceAmount: item.priceAmount !== null ? String(item.priceAmount) : "",
          priceCurrency: item.priceCurrency,
          portionSize: item.portionSize ?? "",
          imageMediaId: item.imageMediaId ?? "",
          imageUrl: item.imageMedia?.url ?? "",
          sortOrder: item.sortOrder,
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
