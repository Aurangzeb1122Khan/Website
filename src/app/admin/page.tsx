import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";

export const metadata: Metadata = {
  title: "Admin | NEXUS",
  robots: { index: false, follow: false },
};

interface DashboardCounts {
  totalProjects: number | null;
  publishedProjects: number | null;
  draftProjects: number | null;
  totalMessages: number | null;
  unreadMessages: number | null;
}

interface RecentMessage {
  id: string;
  name: string | null;
  subject: string | null;
  is_read: boolean | null;
  created_at: string | null;
}

interface RecentProject {
  id: string;
  title: string;
  status: string;
  is_public: boolean;
  created_at: string | null;
}

async function countTable(table: string, where = "true"): Promise<number | null> {
  try {
    const { rows } = await pool.query<{ count: string }>(
      `SELECT count(*)::int AS count FROM ${table} WHERE ${where}`
    );
    return Number(rows[0]?.count ?? 0);
  } catch (err) {
    console.error(`[admin dashboard] count query for ${table} failed:`, err);
    return null;
  }
}

async function getDashboardCounts(): Promise<DashboardCounts> {
  const [
    totalProjects,
    publishedProjects,
    draftProjects,
    totalMessages,
    unreadMessages,
  ] = await Promise.all([
    countTable("cv_items", "section = 'projects'"),
    countTable("cv_items", "section = 'projects' AND status = 'published'"),
    countTable("cv_items", "section = 'projects' AND status = 'draft'"),
    countTable("contact_messages"),
    countTable("contact_messages", "is_read = false"),
  ]);

  return {
    totalProjects: totalProjects ?? 0,
    publishedProjects: publishedProjects ?? 0,
    draftProjects: draftProjects ?? 0,
    totalMessages: totalMessages ?? 0,
    unreadMessages: unreadMessages ?? 0,
  };
}

async function getRecentMessages(): Promise<RecentMessage[] | null> {
  try {
    const { rows } = await pool.query<RecentMessage>(
      `SELECT id, name, subject, is_read, created_at
       FROM contact_messages
       ORDER BY created_at DESC
       LIMIT 5`
    );
    return rows;
  } catch (err) {
    console.error("[admin dashboard] recent messages query failed:", err);
    return null;
  }
}

async function getRecentProjects(): Promise<RecentProject[] | null> {
  try {
    const { rows } = await pool.query<RecentProject>(
      `SELECT id, title, status, is_public, created_at
       FROM nexus_projects
       ORDER BY created_at DESC
       LIMIT 5`
    );
    return rows;
  } catch (err) {
    console.error("[admin dashboard] recent projects query failed:", err);
    return null;
  }
}

function formatRelativeTime(dateString: string | null): string {
  if (!dateString) return "Unknown time";

  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();

  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSeconds < 60) return rtf.format(-diffSeconds, "second");
  if (diffMinutes < 60) return rtf.format(-diffMinutes, "minute");
  if (diffHours < 24) return rtf.format(-diffHours, "hour");
  if (diffDays < 30) return rtf.format(-diffDays, "day");

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return rtf.format(-diffMonths, "month");

  const diffYears = Math.floor(diffMonths / 12);
  return rtf.format(-diffYears, "year");
}

async function AdminContent() {
  await requireAdmin();
  const [counts, recentMessages, recentProjects] = await Promise.all([
    getDashboardCounts(),
    getRecentMessages(),
    getRecentProjects(),
  ]);

  const anyError =
    counts.totalProjects === null ||
    counts.publishedProjects === null ||
    counts.draftProjects === null ||
    counts.totalMessages === null ||
    counts.unreadMessages === null;

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-neutral-100">Dashboard</h1>

      {anyError && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-400"
        >
          Some counts could not be loaded. Please refresh the page.
        </div>
      )}

      <section aria-label="Dashboard statistics" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/admin/projects"
          className="group rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 transition hover:border-emerald-500/40"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-neutral-100 group-hover:text-emerald-400">
              Total Projects
            </h2>
            <span className="rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs font-medium text-neutral-300">
              {counts.totalProjects === null ? "—" : counts.totalProjects}
            </span>
          </div>
          <p className="mt-2 text-sm text-neutral-400">
            All projects in the portfolio.
          </p>
        </Link>

        <Link
          href="/admin/projects"
          className="group rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 transition hover:border-emerald-500/40"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-neutral-100 group-hover:text-emerald-400">
              Published Projects
            </h2>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
              {counts.publishedProjects === null ? "—" : counts.publishedProjects}
            </span>
          </div>
          <p className="mt-2 text-sm text-neutral-400">
            Projects visible on the public site.
          </p>
        </Link>

        <Link
          href="/admin/projects"
          className="group rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 transition hover:border-emerald-500/40"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-neutral-100 group-hover:text-emerald-400">
              Draft Projects
            </h2>
            <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-medium text-amber-400">
              {counts.draftProjects === null ? "—" : counts.draftProjects}
            </span>
          </div>
          <p className="mt-2 text-sm text-neutral-400">
            Projects not yet published.
          </p>
        </Link>

        <Link
          href="/admin/messages"
          className="group rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 transition hover:border-emerald-500/40"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-neutral-100 group-hover:text-emerald-400">
              Total Messages
            </h2>
            <span className="rounded-full bg-neutral-800 px-2.5 py-0.5 text-xs font-medium text-neutral-300">
              {counts.totalMessages === null ? "—" : counts.totalMessages}
            </span>
          </div>
          <p className="mt-2 text-sm text-neutral-400">
            All contact form submissions.
          </p>
        </Link>

        <Link
          href="/admin/messages"
          className="group rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 transition hover:border-emerald-500/40"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-neutral-100 group-hover:text-emerald-400">
              Unread Messages
            </h2>
            <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-400">
              {counts.unreadMessages === null ? "—" : counts.unreadMessages}
            </span>
          </div>
          <p className="mt-2 text-sm text-neutral-400">
            Messages needing attention.
          </p>
        </Link>
      </section>

      <section aria-label="Recent activity" className="mt-12 grid gap-6 lg:grid-cols-2">
        {/* Recent Messages */}
        <article className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
          <header className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-neutral-100">Recent Messages</h2>
            <Link
              href="/admin/messages"
              className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
            >
              View all
            </Link>
          </header>

          {recentMessages === null ? (
            <p
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
            >
              Could not load recent messages.
            </p>
          ) : recentMessages.length === 0 ? (
            <p className="text-sm text-neutral-400">No messages yet.</p>
          ) : (
            <ul className="space-y-3" role="list">
              {recentMessages.map((msg) => (
                <li key={msg.id} className="flex flex-col gap-1.5 p-3 rounded-lg bg-neutral-950/50">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-neutral-100 truncate">
                        {msg.name || "Anonymous"}
                      </p>
                      <p className="text-sm text-neutral-400 truncate">
                        {msg.subject || "No subject"}
                      </p>
                    </div>
                    <time
                      className="whitespace-nowrap text-xs text-neutral-400"
                      dateTime={msg.created_at ?? ""}
                    >
                      {formatRelativeTime(msg.created_at)}
                    </time>
                  </div>
                  {!msg.is_read && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-400 w-fit">
                      Unread
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </article>

        {/* Recent Projects */}
        <article className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5">
          <header className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-neutral-100">Recent Projects</h2>
            <Link
              href="/admin/projects"
              className="text-xs font-medium text-emerald-400 hover:text-emerald-300"
            >
              View all
            </Link>
          </header>

          {recentProjects === null ? (
            <p
              role="alert"
              className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
            >
              Could not load recent projects.
            </p>
          ) : recentProjects.length === 0 ? (
            <p className="text-sm text-neutral-400">No projects yet.</p>
          ) : (
            <ul className="space-y-3" role="list">
              {recentProjects.map((proj) => (
                <li key={proj.id} className="flex flex-col gap-1.5 p-3 rounded-lg bg-neutral-950/50">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-neutral-100 truncate">{proj.title}</p>
                      <p className="text-sm text-neutral-400 truncate">{proj.status}</p>
                    </div>
                    <time
                      className="whitespace-nowrap text-xs text-neutral-400"
                      dateTime={proj.created_at ?? ""}
                    >
                      {formatRelativeTime(proj.created_at)}
                    </time>
                  </div>
                  <span
                    className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium w-fit ${
                      proj.is_public
                        ? "bg-emerald-500/15 text-emerald-400"
                        : "bg-amber-500/15 text-amber-400"
                    }`}
                  >
                    {proj.is_public ? "Published" : "Draft"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </main>
  );
}

function AdminFallback() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="h-8 w-48 animate-pulse rounded bg-neutral-800" />
      <div className="mt-4 h-4 w-64 animate-pulse rounded bg-neutral-900" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-28 animate-pulse rounded-xl bg-neutral-900" />
        <div className="h-28 animate-pulse rounded-xl bg-neutral-900" />
        <div className="h-28 animate-pulse rounded-xl bg-neutral-900" />
        <div className="h-28 animate-pulse rounded-xl bg-neutral-900" />
        <div className="h-28 animate-pulse rounded-xl bg-neutral-900" />
      </div>
      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="h-64 animate-pulse rounded-xl bg-neutral-900" />
        <div className="h-64 animate-pulse rounded-xl bg-neutral-900" />
      </div>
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
