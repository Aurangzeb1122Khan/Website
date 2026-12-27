import type { Metadata } from "next";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import { createPrivateLink, revokePrivateLink } from "@/app/actions/private-links";
import {
  Link2,
  Copy,
  Clock,
  ShieldOff,
  Plus,
  Layers,
  Hash,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Private Links | NEXUS Admin",
  robots: { index: false, follow: false },
};

interface LinkRow {
  token: string;
  data: Record<string, unknown> | null;
  expires_at: string | null;
  created_at: string | null;
  revoked: boolean;
}

async function fetchLinks(): Promise<LinkRow[]> {
  try {
    const { rows } = await pool.query<LinkRow>(
      `SELECT token, data, expires_at, created_at, revoked FROM private_links ORDER BY created_at DESC`
    );
    return rows;
  } catch (err) {
    console.error("[admin links] fetch failed:", err);
    return [];
  }
}

function statusOf(row: LinkRow): "active" | "expired" | "revoked" {
  if (row.revoked) return "revoked";
  if (!row.expires_at) return "active";
  return new Date(row.expires_at) > new Date() ? "active" : "expired";
}

function formatCountdown(expiresAt: string | null): string {
  if (!expiresAt) return "Never";
  const ms = new Date(expiresAt).getTime() - Date.now();
  if (ms <= 0) return "Expired";
  const h = Math.floor(ms / 3600000);
  if (h < 24) return `${h}h left`;
  const d = Math.floor(h / 24);
  return `${d}d left`;
}

async function LinksContent() {
  await requireAdmin();
  const links = await fetchLinks();

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Private Links
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Generate scoped, expiring links for tailored CV views.
          </p>
        </div>
      </header>

      {/* Action / options bar */}
      <section className="mt-8 rounded-xl border border-white/10 bg-zinc-900/50 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2 text-sm text-zinc-300">
            <Link2 className="h-4 w-4 text-emerald-400" />
            <span className="font-medium">Create a new link</span>
          </div>
          <form
            action={async (fd: FormData) => {
              "use server";
              const expiry = Number(fd.get("expiry") ?? 72);
              const label = String(fd.get("label") ?? "").trim();
              await createPrivateLink({
                data: { cvSnapshot: {}, label: label || null },
                expiresInHours: expiry,
                label: label || undefined,
              });
            }}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              name="label"
              placeholder="Label (optional)"
              className="rounded border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs"
            />
            <select
              name="expiry"
              defaultValue="72"
              className="rounded border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs"
            >
              <option value="24">24h</option>
              <option value="72">72h</option>
              <option value="168">7d</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
            >
              <Plus className="h-3.5 w-3.5" /> Create link
            </button>
          </form>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-400">
            <Layers className="h-3 w-3" /> Scope: all sections
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-400">
            <Clock className="h-3 w-3" /> 24h / 72h / 7d
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-400">
            <Hash className="h-3 w-3" /> Open count tracked
          </span>
        </div>
      </section>

      {/* Links list */}
      <section className="mt-8 space-y-3">
        <h2 className="text-base font-semibold text-zinc-100">
          Active links ({links.length})
        </h2>

        {links.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 py-12 text-center">
            <Link2 className="h-8 w-8 text-zinc-600" />
            <p className="text-sm text-zinc-400">No private links yet.</p>
            <p className="text-xs text-zinc-500">
              Create a 72-hour link to share a tailored CV view.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {links.map((row) => {
              const status = statusOf(row);
              const data = row.data && typeof row.data === "object" ? row.data as Record<string, unknown> : null;
              const label = (data && typeof data.label === "string" ? data.label : null) || "Untitled link";
              return (
                <li
                  key={row.token}
                  className="rounded-xl border border-white/10 bg-zinc-900/50 p-4"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-medium text-zinc-100">{String(label)}</p>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${
                            status === "active"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : status === "expired"
                              ? "bg-amber-500/15 text-amber-400"
                              : "bg-red-500/15 text-red-400"
                          }`}
                        >
                          {status}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <code className="truncate rounded bg-zinc-950 px-2 py-1 text-xs text-zinc-300">
                          /l/{row.token}
                        </code>
                        <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded border border-zinc-800 px-2 py-1 text-xs text-zinc-300 transition-colors hover:border-zinc-700 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60"
                          onClick={() => {
                            if (typeof navigator !== "undefined") {
                              navigator.clipboard?.writeText(`/l/${row.token}`);
                            }
                          }}
                        >
                          <Copy className="h-3 w-3" /> Copy
                        </button>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-zinc-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" /> {formatCountdown(row.expires_at)}
                        </span>
                        <span>Created {row.created_at ? new Date(row.created_at).toLocaleDateString() : "—"}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-400">
                        <Hash className="h-3 w-3" /> 0 opens
                      </span>
<form action={async () => { "use server"; await revokePrivateLink(row.token); }}>
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/60"
                        >
                          <ShieldOff className="h-3.5 w-3.5" /> Revoke
                        </button>
                      </form>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}

function LinksFallback() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="h-8 w-48 animate-pulse rounded bg-zinc-800" />
      <div className="mt-8 h-40 animate-pulse rounded-xl bg-zinc-900" />
    </main>
  );
}

export default function AdminLinksPage() {
  return (
    <Suspense fallback={<LinksFallback />}>
      <LinksContent />
    </Suspense>
  );
}