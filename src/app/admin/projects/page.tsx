import { Suspense } from "react";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import AddProjectForm from "@/components/admin/AddProjectForm";
import ProjectItemCard, { type AdminProjectItem } from "@/components/admin/ProjectItemCard";

export const metadata: Metadata = {
  title: "Projects Manager | NEXUS Admin",
  robots: { index: false, follow: false },
};

async function ProjectsContent() {
  await requireAdmin();

  let projects: AdminProjectItem[] = [];
  let missingColumns = false;

  try {
    const { rows } = await pool.query<AdminProjectItem>(
      `SELECT id, title, description, status, category, highlights, github_url, live_url,
              tech_stack, screenshot_path, sort_order, featured, is_public
       FROM nexus_projects
       ORDER BY featured DESC, sort_order ASC NULLS LAST, id ASC`
    );
    projects = rows;
  } catch (err) {
    console.error("[admin projects] load failed:", err);

    if (
      err &&
      typeof err === "object" &&
      ("code" in err && String((err as { code?: unknown }).code) === "42703")
    ) {
      missingColumns = true;
      console.error("[admin projects] New columns not found, falling back to legacy query");

      try {
        const { rows } = await pool.query<AdminProjectItem>(
          `SELECT id, title, description, status, category, highlights
           FROM nexus_projects
           ORDER BY id ASC`
        );

        projects = rows.map((row) => ({
          id: row.id,
          title: row.title,
          description: row.description,
          status: row.status ?? "In Development",
          category: row.category ?? "",
          highlights: row.highlights ?? null,
          screenshot_path: null,
          sort_order: row.sort_order != null ? Number(row.sort_order) : 0,
          featured: Boolean(row.featured),
          is_public: Boolean(row.is_public ?? false),
          github_url: null,
          live_url: null,
          tech_stack: null,
        }));
      } catch (fallbackErr) {
        console.error("[admin projects] Fallback query also failed:", fallbackErr);
        return (
          <p
            role="alert"
            className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
          >
            Could not load projects. Please try again.
          </p>
        );
      }
    } else {
      return (
        <p
          role="alert"
          className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
        >
          Could not load projects. Please try again.
        </p>
      );
    }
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
          New columns are missing. Apply migrations/006_initial_postgres_schema.sql to the
          Postgres database, then reload this page. Showing legacy data.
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
