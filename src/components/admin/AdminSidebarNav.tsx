"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  ImageIcon,
  LayoutDashboard,
  MessageSquareQuote,
  Settings,
  UtensilsCrossed,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/listings", label: "Stays & Listings", icon: Building2 },
  { href: "/admin/food", label: "Food & Menu", icon: UtensilsCrossed },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { href: "/admin/testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { href: "/admin/settings", label: "Site Settings", icon: Settings },
];

export function AdminSidebarNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin navigation"
      className="flex gap-1.5 overflow-x-auto px-3 py-3 lg:flex-1 lg:flex-col lg:overflow-visible lg:px-4 lg:py-4"
    >
      {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex shrink-0 items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm transition-all ${
              active
                ? "bg-white/12 font-semibold text-white ring-1 ring-champagne/40 shadow-xs"
                : "font-medium text-indigo-100/75 hover:bg-white/8 hover:text-white"
            }`}
          >
            <span className="inline-flex items-center gap-2.5">
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  active ? "text-champagne" : "text-indigo-200/65"
                }`}
                aria-hidden="true"
              />
              <span>{label}</span>
            </span>
            {active && (
              <span
                aria-hidden="true"
                className="hidden h-1.5 w-1.5 rounded-full bg-champagne lg:inline-block"
              />
            )}
          </Link>
        );
      })}
    </nav>
  );
}
