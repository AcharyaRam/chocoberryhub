"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { AdminUser } from "@/lib/auth";
import { ToastProvider } from "./ToastContext";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: "◈" },
  { href: "/admin/products", label: "Products", icon: "🍓" },
  { href: "/admin/chocolates", label: "Chocolates", icon: "🍫" },
  { href: "/admin/sizes", label: "Sizes", icon: "◔" },
  { href: "/admin/extras", label: "Extras", icon: "✦" },
  { href: "/admin/content", label: "Site Content", icon: "✎" },
  { href: "/admin/settings", label: "Store Settings", icon: "⚙" },
] as const;

export function AdminShell({
  user,
  title,
  subtitle,
  actions,
  children,
}: {
  user: AdminUser;
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const isCurrent = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const signOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-chocolate p-5 text-cream">
      <div>
        <div className="flex items-center justify-between border-b border-cream/15 pb-4">
          <Link href="/admin" className="block" onClick={() => setMenuOpen(false)}>
            <span className="block text-lg font-extrabold tracking-tight text-cream">
              ChocoBerry <span className="text-pink">Hub</span>
            </span>
            <span className="block text-[11px] font-semibold tracking-widest text-cream/65 uppercase">
              Admin Studio
            </span>
          </Link>
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
            className="rounded-lg p-1.5 text-cream/70 hover:bg-cream/10 lg:hidden"
          >
            ✕
          </button>
        </div>

        <nav aria-label="Admin sections" className="mt-5 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isCurrent(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "bg-berry text-cream shadow-sm"
                    : "text-cream/80 hover:bg-cream/10 hover:text-cream"
                }`}
              >
                <span aria-hidden="true" className="w-5 text-center text-base">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-cream/15 pt-4">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between rounded-xl border border-cream/20 px-3.5 py-2.5 text-xs font-semibold text-cream transition hover:bg-cream/10"
        >
          <span>View Live Storefront</span>
          <span aria-hidden="true">↗</span>
        </a>
        <div className="rounded-xl bg-cream/8 px-3.5 py-2.5">
          <p className="truncate text-xs font-bold text-cream">{user.name}</p>
          <p className="truncate text-[11px] text-cream/65">{user.email}</p>
          <button
            type="button"
            disabled={signingOut}
            onClick={() => void signOut()}
            className="mt-2 text-xs font-bold text-pink hover:underline disabled:opacity-50"
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#f6ead7] text-chocolate">
        {/* Mobile sidebar drawer */}
        {menuOpen && (
          <div
            className="fixed inset-0 z-40 flex bg-chocolate/50 lg:hidden"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMenuOpen(false);
            }}
          >
            <aside className="h-full w-68 max-w-[85vw] shrink-0 shadow-2xl">{sidebarContent}</aside>
          </div>
        )}

        <div className="mx-auto flex min-h-screen max-w-[1600px]">
          <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">{sidebarContent}</aside>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="sticky top-0 z-30 border-b border-chocolate/12 bg-cream/95 px-4 py-4 backdrop-blur-sm sm:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Open navigation"
                    onClick={() => setMenuOpen(true)}
                    className="inline-flex size-10 items-center justify-center rounded-xl border border-chocolate/20 bg-[#fffaf2] text-lg font-bold text-chocolate lg:hidden"
                  >
                    ☰
                  </button>
                  <div>
                    <h1 className="text-xl font-extrabold tracking-tight text-chocolate sm:text-2xl">
                      {title}
                    </h1>
                    {subtitle && <p className="text-xs font-medium text-chocolate/70 sm:text-sm">{subtitle}</p>}
                  </div>
                </div>
                {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
              </div>
            </header>

            <main className="flex-1 px-4 py-6 sm:px-8 sm:py-8">{children}</main>
          </div>
        </div>
      </div>
    </ToastProvider>
  );
}
