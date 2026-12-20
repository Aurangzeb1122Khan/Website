import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAuthClient } from "@/lib/supabase-auth";
import AddProjectForm from "@/components/admin/AddProjectForm";
import ProjectItemCard, { type AdminProjectItem } from "@/components/admin/ProjectItemCard";

export const metadata: Metadata = {
  title: "Projects Manager | NEXUS Admin",
  robots: { index: false, follow: false },
};

// Helper to cast unknown values from Supabase to string | null.
function asNullableString(value: unknown): string | null {
  return value == null ? null : String(value);
}

async function ProjectsContent() {
  await requireAdmin();

  const supabase = await createSupabaseAuthClient();

  // Try to select all columns including new ones. If they don't exist yet,
  // fall back to legacy columns so the admin page still works before migration 001 is applied.
  let projects: AdminProjectItem[] = [];
  let missingColumns = false;

  const { data, error } = await supabase
    .from("nexus_projects")
    .select("id, title, description, status, category, highlights, github_url, live_url, tech_stack, screenshot_path, sort_order, featured, is_public")
    .order("featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error && (/42703/.test(error.message) || /does not exist/i.test(error.message))) {
    missingColumns = true;
    console.error("[admin projects] New columns not found, falling back to legacy query");

    const { data: fallbackData, error: fallbackError } = await supabase
      .from("nexus_projects")
      .select("id, title, description, status, category, highlights")
      .order("id", { ascending: true });

    if (fallbackError) {
      console.error("[admin projects] Fallback query also failed:", fallbackError.message);
      return (
        <p
          role="alert"
          className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
        >
          Could not load projects. Please try again.
        </p>
      );
    }

    projects = (fallbackData ?? []).map((row: Record<string, unknown>) => ({
      id: row.id as string | number,
      title: String(row.title ?? ""),
      description: String(row.description ?? ""),
      status: String(row.status ?? "In Development"),
      category: String(row.category ?? ""),
      highlights: asNullableString(row.highlights),
      screenshot_path: null,
      sort_order: 0,
      featured: false,
      is_public: Boolean(row.is_public ?? false),
      github_url: null,
      live_url: null,
      tech_stack: null,
    }));
  } else if (error) {
    console.error("[admin projects] load failed:", error.message);
    return (
      <p
        role="alert"
        className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
      >
        Could not load projects. Please try again.
      </p>
    );
  } else {
    projects = (data ?? []).map((row: Record<string, unknown>) => ({
      id: row.id as string | number,
      title: String(row.title ?? ""),
      description: String(row.description ?? ""),
      status: String(row.status ?? "In Development"),
      category: String(row.category ?? ""),
      highlights: asNullableString(row.highlights),
      screenshot_path: asNullableString(row.screenshot_path),
      sort_order: row.sort_order != null ? Number(row.sort_order) : 0,
      featured: Boolean(row.featured),
      is_public: Boolean(row.is_public),
      github_url: asNullableString(row.github_url),
      live_url: asNullableString(row.live_url),
      tech_stack: Array.isArray(row.tech_stack) ? row.tech_stack : null,
    }));
  }

  const publicCount = projects.filter((p) => p.is_public).length;

  return (
    <div className="mt-8 space-y-8">
      <AddProjectForm />

      {missingColumns && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-400"
        >
          New columns are missing. Apply migrations/001_projects_fields.sql in Supabase,
          then reload this page. Showing legacy data.
        </p>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-neutral-100">
            All Projects ({projects.length})
          </h2>
          <span className="text-xs text-neutral-400">
            {publicCount} public • {projects.length - publicCount} hidden
          </span>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-6 text-sm text-neutral-400">
            No projects found in `nexus_projects`.
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((project) => (
              <ProjectItemCard key={String(project.id)} project={project} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ProjectsFallback() {
  return (
    <div className="mt-8 space-y-4">
      <div className="h-48 animate-pulse rounded-xl bg-neutral-900" />
      <div className="h-28 animate-pulse rounded-xl bg-neutral-900" />
      <div className="h-28 animate-pulse rounded-xl bg-neutral-900" />
    </div>
  );
}

export default function AdminProjectsPage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-2xl font-semibold text-neutral-100">
        Projects Manager
      </h1>

      <Suspense fallback={<ProjectsFallback />}>
        <ProjectsContent />
      </Suspense>
    </main>
  );
}