import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import {
  FolderKanban,
  Mail,
  Plus,
  Sparkles,
  Link2,
  Inbox,
} from "lucide-react";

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
  const [totalProjects, publishedProjects, draftProjects, totalMessages, unreadMessages] =
    await Promise.all([
      countTable("nexus_projects"),
      countTable("nexus_projects", "is_public = true"),
      countTable("nexus_projects", "is_public = false"),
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
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Overview of your portfolio content and inbox.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/projects"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500/60"
          >
            <Plus className="h-3.5 w-3.5" /> New Project
          </Link>
          <Link
            href="/admin/sections"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500/60"
          >
            <Plus className="h-3.5 w-3.5" /> Add CV Section
          </Link>
          <Link
            href="/admin/skills"
            className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-xs font-medium text-zinc-200 transition-colors hover:border-emerald-500/40 hover:text-emerald-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500/60"
          >
            <Sparkles className="h-3.5 w-3.5" /> Manage Skills
          </Link>
          <Link
            href="/admin/links"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-500/60"
          >
            <Link2 className="h-3.5 w-3.5" /> Create Private Link
          </Link>
        </div>
      </header>

      {anyError && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-400"
        >
          Some counts could not be loaded. Please refresh the page.
        </div>
      )}

      <section aria-label="Dashboard statistics" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { label: "Total Projects", value: counts.totalProjects, icon: FolderKanban, accent: "text-zinc-300" },
          { label: "Published", value: counts.publishedProjects, icon: FolderKanban, accent: "text-emerald-400" },
          { label: "Drafts", value: counts.draftProjects, icon: FolderKanban, accent: "text-amber-400" },
          { label: "Total Messages", value: counts.totalMessages, icon: Mail, accent: "text-zinc-300" },
          { label: "Unread Messages", value: counts.unreadMessages, icon: Inbox, accent: "text-emerald-400" },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="group rounded-xl border border-white/10 bg-zinc-900/50 p-5 backdrop-blur-sm transition-colors hover:border-emerald-500/30"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                  {card.label}
                </span>
                <Icon className={`h-4 w-4 ${card.accent}`} />
              </div>
              <div className="mt-3 text-3xl font-semibold tabular-nums text-zinc-100">
                {card.value === null ? "—" : card.value}
              </div>
            </div>
          );
        })}
      </section>

      <section aria-label="Recent activity" className="mt-12 grid gap-6 lg:grid-cols-2">
        <article className="rounded-xl border border-white/10 bg-zinc-900/50 p-5">
          <header className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-100">Recent Messages</h2>
            <Link href="/admin/messages" className="text-xs font-medium text-emerald-400 hover:text-emerald-300">
              View all
            </Link>
          </header>

          {recentMessages === null ? (
            <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              Could not load recent messages.
            </p>
          ) : recentMessages.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <Inbox className="h-8 w-8 text-zinc-600" />
              <p className="text-sm text-zinc-400">No messages yet.</p>
              <p className="text-xs text-zinc-500">Contact form submissions will appear here.</p>
            </div>
          ) : (
            <ul className="space-y-3" role="list">
              {recentMessages.map((msg) => (
                <li key={msg.id} className="flex flex-col gap-1.5 rounded-lg bg-zinc-950/50 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-zinc-100">
                        {msg.name || "Anonymous"}
                      </p>
                      <p className="truncate text-sm text-zinc-400">{msg.subject || "No subject"}</p>
                    </div>
                    <time className="whitespace-nowrap text-xs text-zinc-400" dateTime={msg.created_at ?? ""}>
                      {formatRelativeTime(msg.created_at)}
                    </time>
                  </div>
                  {!msg.is_read && (
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Unread
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </article>

        <article className="rounded-xl border border-white/10 bg-zinc-900/50 p-5">
          <header className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-100">Recent Projects</h2>
            <Link href="/admin/projects" className="text-xs font-medium text-emerald-400 hover:text-emerald-300">
              View all
            </Link>
          </header>

          {recentProjects === null ? (
            <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              Could not load recent projects.
            </p>
          ) : recentProjects.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <FolderKanban className="h-8 w-8 text-zinc-600" />
              <p className="text-sm text-zinc-400">No projects yet.</p>
              <Link
                href="/admin/projects"
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
              >
                <Plus className="h-3.5 w-3.5" /> Create first project
              </Link>
            </div>
          ) : (
            <ul className="space-y-3" role="list">
              {recentProjects.map((proj) => (
                <li key={proj.id} className="flex flex-col gap-1.5 rounded-lg bg-zinc-950/50 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-zinc-100">{proj.title}</p>
                      <p className="truncate text-sm text-zinc-400">{proj.status}</p>
                    </div>
                    <time className="whitespace-nowrap text-xs text-zinc-400" dateTime={proj.created_at ?? ""}>
                      {formatRelativeTime(proj.created_at)}
                    </time>
                  </div>
                  <span
                    className={`inline-flex w-fit items-center rounded-full px-2 py-0.5 text-xs font-medium ${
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
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="h-8 w-48 animate-pulse rounded bg-zinc-800" />
      <div className="mt-4 h-4 w-64 animate-pulse rounded bg-zinc-900" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-24 animate-pulse rounded-xl bg-zinc-900" />
        <div className="h-24 animate-pulse rounded-xl bg-zinc-900" />
        <div className="h-24 animate-pulse rounded-xl bg-zinc-900" />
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