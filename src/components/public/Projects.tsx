import { Suspense } from "react";
import { connection } from "next/server";
import { getProjects } from "@/services/projects";
import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import HoverLift from "@/components/motion/HoverLift";
import Tilt3D from "@/components/motion/Tilt3D";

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
    <Stagger className="mt-8 grid gap-6 md:grid-cols-2">
      {result.projects.map((project) => (
        <StaggerItem key={project.id} className="h-full">
          <HoverLift className="h-full">
            <Tilt3D className="h-full">
              <article className="site-card h-full rounded-xl p-6 hover:transition-colors hover:border-blue-500">
              {/* TODO(me): add a real screenshot, GitHub link and demo link for each project */}
              {project.status && (
                <span className="site-tag rounded-full px-3 py-1 text-xs font-semibold">
                  {project.status}
                </span>
              )}

              <h3 className="mt-5 text-2xl font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500">{project.title}</h3>

              {project.description && (
                <p className="site-muted mt-4 leading-7 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500">{project.description}</p>
              )}
              </article>
            </Tilt3D>
          </HoverLift>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

export default function Projects() {
  return (
    <section id="projects" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className="site-accent mb-3 text-sm font-semibold">
            BUILDING IN PUBLIC
          </p>

          <h2 className="text-3xl font-bold">Projects &amp; Practical Work</h2>
        </Reveal>

        <Suspense fallback={<ProjectsFallback />}>
          <ProjectList />
        </Suspense>
      </div>
    </section>
  );
}