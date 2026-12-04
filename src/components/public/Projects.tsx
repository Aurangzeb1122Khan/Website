import { Suspense } from "react";
import { connection } from "next/server";
import { getProjects } from "@/services/projects";

function ProjectsFallback() {
  return (
    <p className="site-muted mt-8 text-sm" role="status">
      Loading projects...
    </p>
  );
}

async function ProjectList() {
  // Fetch at request time only (not while Next builds the static shell).
  await connection();

  const result = await getProjects();

  if (!result.ok) {
    return (
      <p className="mt-8 text-sm text-red-500" role="alert">
        Projects could not be loaded right now. Please try again later.
      </p>
    );
  }

  if (result.projects.length === 0) {
    return (
      <p className="site-muted mt-8 text-sm">
        No projects have been published yet.
      </p>
    );
  }

  return (
    <div className="mt-8 grid gap-6 md:grid-cols-2">
      {result.projects.map((project) => (
        <article key={project.id} className="site-card rounded-xl p-6">
          {project.status && (
            <span className="site-tag rounded-full px-3 py-1 text-xs font-semibold">
              {project.status}
            </span>
          )}

          <h3 className="mt-5 text-2xl font-bold">{project.title}</h3>

          {project.description && (
            <p className="site-muted mt-4 leading-7">{project.description}</p>
          )}
        </article>
      ))}
    </div>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <p className="site-accent mb-3 text-sm font-semibold">
          BUILDING IN PUBLIC
        </p>

        <h2 className="text-3xl font-bold">Projects &amp; Practical Work</h2>

        <Suspense fallback={<ProjectsFallback />}>
          <ProjectList />
        </Suspense>
      </div>
    </section>
  );
}