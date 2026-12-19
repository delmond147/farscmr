import Link from "next/link";
import { Compass, ExternalLink, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "../actions";
import { AdminSidebarNav } from "@/components/admin/AdminSidebarNav";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdmin();

  return (
    <div className="min-h-screen bg-canvas lg:flex">
      <aside className="bg-noir-indigo-mesh border-b border-white/10 text-white lg:flex lg:w-72 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div
          aria-hidden="true"
          className="h-[2px] w-full bg-gradient-to-r from-violet via-champagne/70 to-transparent"
        />

        <div className="flex items-center justify-between gap-2.5 border-b border-white/10 px-4 py-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-champagne/40 bg-white/10 text-champagne">
              <Compass className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <Link
                href="/admin"
                className="block whitespace-nowrap font-serif text-lg font-semibold tracking-tight text-white"
              >
                FARScmr Studio
              </Link>
              <p className="truncate text-[11px] font-medium text-indigo-200/70">
                {admin.email}
              </p>
            </div>
          </div>

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-white/8 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:border-champagne/50 hover:bg-white/15"
          >
            Site
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>

        <AdminSidebarNav />

        <div className="border-t border-white/10 p-4">
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/8 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/15"
            >
              <LogOut className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      <main
        id="main-content"
        className="flex-1 px-4 py-7 sm:px-7 lg:px-10 lg:py-9"
      >
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
