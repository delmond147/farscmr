import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { AdminFoodTable } from "@/components/admin/AdminFoodTable";
import type { FoodAvailability, PublishStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminFoodPage() {
  const [items, settings] = await Promise.all([
    prisma.foodItem.findMany({
      include: { imageMedia: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { locale: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
            Culinary Menu
          </p>
          <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Food &amp; Menu
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage menu items, categories, portions, pricing, and daily
            availability.
          </p>
        </div>
        <Link
          href="/admin/food/new"
          className="btn-indigo-luxury inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-all hover:-translate-y-0.5"
        >
          <Plus className="h-4 w-4" />
          New food item
        </Link>
      </div>

      <AdminFoodTable
        items={items.map((i) => ({
          id: i.id,
          name: i.name,
          category: i.category,
          status: i.status as PublishStatus,
          availability: i.availability as FoodAvailability,
          featured: i.featured,
          priceAmount: i.priceAmount,
          priceCurrency: i.priceCurrency,
          portionSize: i.portionSize,
          imageUrl: i.imageMedia?.url ?? null,
        }))}
        locale={settings?.locale || "en-CM"}
      />
    </div>
  );
}
