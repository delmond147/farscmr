import { prisma } from "@/lib/db";
import { TestimonialsManager } from "@/components/admin/TestimonialsManager";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const [items, settings] = await Promise.all([
    prisma.testimonial.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.siteSettings.findUnique({
      where: { id: "default" },
      select: { testimonialsEnabled: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
          Social Proof
        </p>
        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Testimonials
        </h1>
        <p className="mt-1 text-sm text-muted">
          Optional CMS-managed customer quotes. Disabled on the public homepage
          until enabled in Site Settings and individually approved.
        </p>
      </div>
      <TestimonialsManager
        items={items}
        testimonialsEnabled={Boolean(settings?.testimonialsEnabled)}
      />
    </div>
  );
}
