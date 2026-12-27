"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { logout } from "@/app/actions/auth";
import {
  LayoutDashboard,
  FolderKanban,
  Inbox,
  Layers,
  Sparkles,
  Image as ImageIcon,
  Link2,
  ArrowUpRight,
  LogOut,
} from "lucide-react";

const contentNav = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
  { href: "/admin/sections", label: "Sections", icon: Layers },
  { href: "/admin/skills", label: "Skills", icon: Sparkles },
  { href: "/admin/media", label: "Media", icon: ImageIcon },
  { href: "/admin/links", label: "Private Links", icon: Link2 },
];

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === href : pathname.startsWith(href);
}

function NavLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
          Content
        </p>
        <ul className="mt-2 flex flex-col gap-1">
          {contentNav.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-lg border-l-2 px-3 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500/60 ${
                    active
                      ? "border-emerald-400 bg-emerald-500/10 text-emerald-200"
                      : "border-transparent text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-100"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div>
        <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
          System
        </p>
        <ul className="mt-2 flex flex-col gap-1">
          <li>
            <Link
              href="/"
              onClick={onNavigate}
              className="group flex items-center gap-3 rounded-lg border-l-2 border-transparent px-3 py-2 text-sm text-zinc-400 transition-colors hover:bg-zinc-900/60 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500/60"
            >
              <ArrowUpRight className="h-4 w-4 shrink-0" />
              <span className="font-medium">View site</span>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
}

function SignOut() {
  return (
    <form action={logout}>
      <button
        type="submit"
        className="flex w-full items-center gap-3 rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500/60"
      >
        <LogOut className="h-4 w-4 shrink-0" />
        <span className="font-medium">Sign out</span>
      </button>
    </form>
  );
}

/**
 * Reads the current pathname, so it must never be evaluated during prerender of
 * routes with dynamic params. Keep it behind a Suspense boundary so the rest of
 * the sidebar (and the layout shell) stays prerendered.
 */
function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} onNavigate={onNavigate} />;
}

/** Prerender fallback: same links, none marked active. */
function AdminNavFallback() {
  return <NavLinks pathname="" />;
}

export default function AdminSidebar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-40 border-b border-zinc-800 bg-zinc-950 md:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <span className="font-semibold text-zinc-100">NEXUS Admin</span>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="admin-mobile-menu"
            aria-label={mobileOpen ? "Close admin menu" : "Open admin menu"}
            onClick={() => setMobileOpen((open) => !open)}
            className="rounded-lg border border-zinc-800 px-3 py-1.5 text-sm text-zinc-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500/60"
          >
            {mobileOpen ? "Close" : "Menu"}
          </button>
        </div>

        {mobileOpen && (
          <nav id="admin-mobile-menu" aria-label="Admin" className="space-y-3 border-t border-zinc-800 p-3">
            <Suspense fallback={null}>
              <AdminNav onNavigate={() => setMobileOpen(false)} />
            </Suspense>
            <SignOut />
          </nav>
        )}
      </div>

      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col justify-between border-r border-zinc-800 bg-zinc-950 p-4 md:flex">
        <nav aria-label="Admin" className="space-y-6">
          <p className="px-3 text-xs font-medium uppercase tracking-wider text-emerald-400">
            NEXUS Admin
          </p>
          <Suspense fallback={<AdminNavFallback />}>
            <AdminNav />
          </Suspense>
        </nav>
        <SignOut />
      </aside>
    </>
  );
}