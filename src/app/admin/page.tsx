import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAuthClient } from "@/lib/supabase-auth";
import { logout } from "@/app/actions/auth";

export const metadata: Metadata = {
  title: "Admin | NEXUS",
  robots: { index: false, follow: false },
};

async function getUnreadMessageCount(): Promise<number | null> {
  const supabase = await createSupabaseAuthClient();
  const { count, error } = await supabase
    .from("contact_messages")
    .select("*", { count: "exact", head: true })
    .eq("is_read", false);

  if (error) {
    return null;
  }

  return count ?? 0;
}

async function getProjectStats(): Promise<{ total: number; published: number } | null> {
  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase
    .from("nexus_projects")
    .select("is_public");

  if (error) {
    return null;
  }

  const rows = data ?? [];
  const published = rows.filter((row) => Boolean(row.is_public)).length;
  return { total: rows.length, published };
}

async function AdminContent() {
  // Lock #2: verifies session with Supabase and checks app_metadata.role === "admin".
  const admin = await requireAdmin();
  const [unreadCount, projectStats] = await Promise.all([
    getUnreadMessageCount(),
    getProjectStats(),
  ]);

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-800 pb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
            NEXUS Admin
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-neutral-100">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Signed in as {admin.email}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-lg border border-neutral-800 px-3 py-1.5 text-sm text-neutral-300 hover:bg-neutral-900"
          >
            View site
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-sm text-neutral-200 hover:border-neutral-700"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/messages"
          className="group rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 transition hover:border-emerald-500/40"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-neutral-100 group-hover:text-emerald-400">
              Messages Inbox
            </h2>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
              {unreadCount === null ? "—" : `${unreadCount} unread`}
            </span>
          </div>
          <p className="mt-2 text-sm text-neutral-400">
            Review incoming contact form messages and mark inquiries as read.
          </p>
        </Link>

        <Link
          href="/admin/projects"
          className="group rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 transition hover:border-emerald-500/40"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-neutral-100 group-hover:text-emerald-400">
              Projects Manager
            </h2>
            <span className="rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs font-medium text-neutral-300">
              {projectStats === null
                ? "—"
                : `${projectStats.published}/${projectStats.total} public`}
            </span>
          </div>
          <p className="mt-2 text-sm text-neutral-400">
            Add, edit, and toggle public visibility for portfolio projects.
          </p>
        </Link>
      </section>
    </main>
  );
}

function AdminFallback() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="h-8 w-48 animate-pulse rounded bg-neutral-800" />
      <div className="mt-4 h-4 w-64 animate-pulse rounded bg-neutral-900" />
    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminFallback />}>
      <AdminContent />
    </Suspense>
  );
}
