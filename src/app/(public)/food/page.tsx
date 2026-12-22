import type { Metadata } from "next";
import { getPublicFoodItems, getPublicSiteSettings } from "@/lib/data/public";
import { buildGeneralInquiryMessage } from "@/lib/whatsapp";
import { FoodMenuGrid } from "@/components/food/FoodMenuGrid";
import { WhatsAppAction } from "@/components/whatsapp/WhatsAppAction";
import { Reveal } from "@/components/motion/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Food & Menu",
  description:
    "Explore freshly prepared meals and food options, then place an order or ask about daily specials on WhatsApp.",
  alternates: { canonical: "/food" },
};

export default async function FoodPage() {
  const [settings, { items, categories }] = await Promise.all([
    getPublicSiteSettings(),
    getPublicFoodItems(),
  ]);

  const fulfillmentSummary =
    settings.foodFulfillmentOptions.pickup &&
    settings.foodFulfillmentOptions.delivery
      ? "Pickup and delivery options are confirmed directly in WhatsApp."
      : settings.foodFulfillmentOptions.pickup
        ? "Pickup timing is confirmed directly in WhatsApp."
        : settings.foodFulfillmentOptions.delivery
          ? "Delivery area and timing are confirmed directly in WhatsApp."
          : "Fulfillment arrangements are confirmed directly in WhatsApp.";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <Reveal
        trigger="mount"
        className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between"
      >
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-violet">
            Kitchen &amp; Menu
          </p>
          <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
            Food &amp; Menu
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Browse available dishes and portions below. Order acceptance, final
            cost, and fulfillment are confirmed directly in WhatsApp.{" "}
            {fulfillmentSummary}
          </p>
        </div>

        <div className="shrink-0">
          <WhatsAppAction
            whatsappNumber={settings.whatsappNumber}
            message={buildGeneralInquiryMessage("today's food menu and availability")}
            label="Ask About Today's Menu"
            inquiryType="food"
            analyticsEnabled={settings.analyticsEnabled}
            phone={settings.phone}
            email={settings.email}
            showDisclosure={false}
          />
        </div>
      </Reveal>

      <div className="mt-10">
        <FoodMenuGrid
          items={items}
          categories={categories}
          settings={settings}
        />
      </div>
    </div>
  );
}
