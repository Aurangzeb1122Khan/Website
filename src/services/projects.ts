import { createSupabaseServerClient } from "@/lib/supabase-server";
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
  const msg = err && typeof err === "object" && "message" in err
    ? String((err as { message?: unknown }).message)
    : String(err ?? "");
  return /42703/.test(msg) || /does not exist/i.test(msg);
}

export async function getProjects(): Promise<ProjectsResult> {
  try {
    const supabase = createSupabaseServerClient();

    const { data, error } = await supabase
      .from("nexus_projects")
      .select(PROJECTS_COLUMNS)
      .eq("is_public", true)
      .order("featured", { ascending: false })
      .order("sort_order", { ascending: true })
      .order("id", { ascending: true });

    if (error) {
      // Log details on the server only. Never show raw database errors to visitors.
      console.error("[getProjects] Supabase error:", error.message);

      // 42703 = undefined_column: one of the new columns does not exist yet.
      // Also match "does not exist" messages from other providers/drivers.
      // Fall back to the original column set so the public page keeps working
      // until the migration is applied.
      if (isMissingColumnError(error)) {
        const { data: fallbackData, error: fallbackError } = await supabase
          .from("nexus_projects")
          .select(FALLBACK_COLUMNS)
          .eq("is_public", true)
          .order("id", { ascending: true });

        if (fallbackError) {
          console.error("[getProjects] Fallback query failed:", fallbackError.message);
          return { ok: false, projects: [] };
        }

        return {
          ok: true,
          projects: (fallbackData ?? []).map((row) => normalizeProject(row)),
        };
      }

      return { ok: false, projects: [] };
    }

    return { ok: true, projects: (data ?? []).map((row) => normalizeProject(row)) };
  } catch (err) {
    console.error("[getProjects] Unexpected error:", err);
    return { ok: false, projects: [] };
  }
}
