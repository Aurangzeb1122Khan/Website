import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAuthClient } from "@/lib/supabase-auth";
import AddProjectForm from "@/components/admin/AddProjectForm";
import ProjectItemCard, { type AdminProjectItem } from "@/components/admin/ProjectItemCard";

export const metadata: Metadata = {
  title: "Projects Manager | NEXUS Admin",
  robots: { index: false, follow: false },
};

async function ProjectsContent() {
  await requireAdmin();

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase
    .from("nexus_projects")
    .select("id, title, description, status, is_public")
    .order("id", { ascending: true });

  if (error) {
    console.error("[admin projects] load failed:", error.message);
    return (
      <p
        role="alert"
        className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
      >
        Could not load projects. Please try again.
      </p>
    );
  }

  const projects: AdminProjectItem[] = (data ?? []).map((row) => ({
    id: row.id as string | number,
    title: String(row.title ?? ""),
    description: String(row.description ?? ""),
    status: String(row.status ?? "In Development"),
    is_public: Boolean(row.is_public),
  }));

  const publicCount = projects.filter((p) => p.is_public).length;

  return (
    <div className="mt-8 space-y-8">
      <AddProjectForm />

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
      <div className="flex items-center justify-between border-b border-neutral-800 pb-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
            NEXUS Admin
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-neutral-100">
            Projects Manager
          </h1>
        </div>

        <Link
          href="/admin"
          className="rounded-lg border border-neutral-800 px-3 py-1.5 text-sm text-neutral-300 hover:bg-neutral-900"
        >
          Back to Dashboard
        </Link>
      </div>

      <Suspense fallback={<ProjectsFallback />}>
        <ProjectsContent />
      </Suspense>
    </main>
  );
}