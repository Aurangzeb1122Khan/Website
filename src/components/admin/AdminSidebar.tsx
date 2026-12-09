"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logout } from "@/app/actions/auth";

const navigation = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/messages", label: "Messages" },
];

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === href : pathname.startsWith(href);
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <ul className="flex flex-col gap-1">
      {navigation.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                active
                  ? "bg-neutral-800 font-semibold text-neutral-100"
                  : "text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100"
              }`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
      <li>
        <Link
          href="/"
          onClick={onNavigate}
          className="block rounded-lg px-3 py-2 text-sm text-neutral-500 transition-colors hover:bg-neutral-900 hover:text-neutral-100"
        >
          View site
        </Link>
      </li>
    </ul>
  );
}

function SignOut() {
  return (
    <form action={logout}>
      <button
        type="submit"
        className="w-full rounded-lg border border-neutral-800 px-3 py-2 text-left text-sm text-neutral-300 hover:border-neutral-700 hover:bg-neutral-900"
      >
        Sign out
      </button>
    </form>
  );
}

export default function AdminSidebar() {
  const pathname = usePathname();

  // The menu counts as "open" only on the page where it was opened, so
  // navigating to another page closes it automatically (no effect needed).
  const [openOn, setOpenOn] = useState<string | null>(null);
  const isOpen = openOn === pathname;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenOn(null);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <>
      {/* Phone: top bar with a menu button */}
      <div className="fixed inset-x-0 top-0 z-40 border-b border-neutral-800 bg-neutral-950 md:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <span className="font-semibold text-neutral-100">NEXUS Admin</span>
          <button
            type="button"
            aria-expanded={isOpen}
            aria-controls="admin-mobile-menu"
            aria-label={isOpen ? "Close admin menu" : "Open admin menu"}
            onClick={() => setOpenOn(isOpen ? null : pathname)}
            className="rounded-lg border border-neutral-800 px-3 py-1.5 text-sm text-neutral-200"
          >
            {isOpen ? "Close" : "Menu"}
          </button>
        </div>

        {isOpen && (
          <nav id="admin-mobile-menu" aria-label="Admin" className="space-y-3 border-t border-neutral-800 p-3">
            <NavLinks pathname={pathname} onNavigate={() => setOpenOn(null)} />
            <SignOut />
          </nav>
        )}
      </div>

      {/* Tablet and desktop: fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col justify-between border-r border-neutral-800 bg-neutral-950 p-4 md:flex">
        <nav aria-label="Admin" className="space-y-6">
          <p className="px-3 text-xs font-medium uppercase tracking-wider text-emerald-400">NEXUS Admin</p>
          <NavLinks pathname={pathname} />
        </nav>
        <SignOut />
      </aside>
    </>
  );
}