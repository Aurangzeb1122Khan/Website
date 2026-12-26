import { pool } from "@/lib/postgres";
import type { NexusProject } from "@/types/project";

export type ProjectsResult = {
  ok: boolean;
  projects: NexusProject[];
};

const PROJECTS_COLUMNS =
  "id, title, description, status, created_at, category, highlights, screenshot_path, sort_order, featured, is_public, github_url, live_url, tech_stack";

// Exact column set used by the fallback query when new columns are missing.
// Ordered by id so results are stable and deterministic.
const FALLBACK_COLUMNS =
  "id, title, description, status, created_at, category, highlights, github_url, live_url, tech_stack";

/**
 * Normalize each row so tech_stack is always an array (never null) and
 * required fields never read as undefined when a column is missing.
 */
function asString(value: unknown): string | null {
  return value == null ? null : String(value);
}

function asStringArray(value: unknown): string[] | null {
  return Array.isArray(value) ? (value as string[]) : null;
}

function normalizeProject(row: Record<string, unknown>): NexusProject {
  return {
    id: Number(row.id),
    title: asString(row.title) ?? "",
    description: asString(row.description),
    status: asString(row.status),
    created_at: asString(row.created_at) ?? "",
    category: asString(row.category),
    highlights: asString(row.highlights),
    screenshot_path: asString(row.screenshot_path),
    sort_order: row.sort_order != null ? Number(row.sort_order) : null,
    featured: Boolean(row.featured),
    is_public: row.is_public != null ? Boolean(row.is_public) : undefined,
    github_url: asString(row.github_url),
    live_url: asString(row.live_url),
    tech_stack: asStringArray(row.tech_stack),
  };
}

function isMissingColumnError(err: unknown): boolean {
  if (err && typeof err === "object" && "code" in err) {
    const code = String((err as { code?: unknown }).code);
    if (code === "42703") return true;
  }

  const msg = err && typeof err === "object" && "message" in err
    ? String((err as { message?: unknown }).message)
    : String(err ?? "");
  return /does not exist/i.test(msg);
}

export async function getProjects(): Promise<ProjectsResult> {
  try {
    const { rows } = await pool.query<Record<string, unknown>>(
      `SELECT ${PROJECTS_COLUMNS}
       FROM nexus_projects
       WHERE is_public = true
       ORDER BY featured DESC, sort_order ASC NULLS LAST, id ASC`
    );

    return { ok: true, projects: rows.map((row) => normalizeProject(row)) };
  } catch (err) {
    // Log details on the server only. Never show raw database errors to visitors.
    console.error("[getProjects] Postgres error:", err);

    // 42703 = undefined_column: one of the new columns does not exist yet.
    // Also match "does not exist" messages from other providers/drivers.
    if (isMissingColumnError(err)) {
      try {
        const { rows } = await pool.query<Record<string, unknown>>(
          `SELECT ${FALLBACK_COLUMNS}
           FROM nexus_projects
           WHERE is_public = true
           ORDER BY id ASC`
        );

        return {
          ok: true,
          projects: rows.map((row) => normalizeProject(row)),
        };
      } catch (fallbackErr) {
        console.error("[getProjects] Fallback query failed:", fallbackErr);
        return { ok: false, projects: [] };
      }
    }

    return { ok: false, projects: [] };
  }
}
