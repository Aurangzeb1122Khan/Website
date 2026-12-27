import { Suspense } from "react";
import Image from "next/image";
import { connection } from "next/server";
import { getProjects } from "@/services/projects";
import type { NexusProject } from "@/types/project";
import Reveal from "@/components/motion/Reveal";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import HoverLift from "@/components/motion/HoverLift";
import Tilt3D from "@/components/motion/Tilt3D";

type ProjectWithProof = NexusProject & {
  is_public?: boolean;
  screenshot_path?: string | null;
  github_url?: string | null;
  live_url?: string | null;
  tech_stack?: string[] | null;
  highlights?: string | null;
};

function isSafeExternalUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function ProjectsFallback() {
  return (
    <p className="site-muted mt-8 text-sm" role="status">
      Loading projects...
    </p>
  );
}

async function ProjectList({ cv }: { cv?: PublicCv }) {
  if (cv) {
    const visibleProjects = cv.projects;
    if (visibleProjects.length === 0) {
      return (
        <p className="site-muted mt-8 text-sm">
          No projects have been published yet.
        </p>
      );
    }
    // Fall through to render below by mapping cv projects; reuse existing markup via a shared path is complex,
    // so render a minimal list here and keep legacy fetch path for the no-cv case.
    return (
      <Stagger className="mt-8 grid gap-6 md:grid-cols-2">
        {visibleProjects.map((project) => (
          <StaggerItem key={project.id} className="h-full">
            <HoverLift className="h-full">
              <Tilt3D className="h-full">
                <article className="site-card flex h-full flex-col justify-between overflow-hidden rounded-xl p-6 transition-colors hover:border-blue-500">
                  <div>
                    <h3 className="mt-4 text-2xl font-bold">{project.title}</h3>
                    {project.description && (
                      <p className="site-muted mt-3 leading-7">{project.description}</p>
                    )}
                    {project.tech.length > 0 && (
                      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies used">
                        {project.tech.map((tech) => (
                          <li key={tech} className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                            {tech}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </article>
              </Tilt3D>
            </HoverLift>
          </StaggerItem>
        ))}
      </Stagger>
    );
  }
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

  const visibleProjects = (result.projects as ProjectWithProof[]).filter((project) =>
    typeof project.is_public === "boolean" ? project.is_public : true
  );

  if (visibleProjects.length === 0) {
    return (
      <p className="site-muted mt-8 text-sm">
        No projects have been published yet.
      </p>
    );
  }

  return (
    <Stagger className="mt-8 grid gap-6 md:grid-cols-2">
      {visibleProjects.map((project) => {
        const screenshotPath = project.screenshot_path ?? null;
        const githubHref = isSafeExternalUrl(project.github_url) ? project.github_url : null;
        const liveHref = isSafeExternalUrl(project.live_url) ? project.live_url : null;
        const stack = (project.tech_stack ?? []).filter(Boolean);
        const highlights = project.highlights ?? "";

        return (
          <StaggerItem key={project.id} className="h-full">
            <HoverLift className="h-full">
              <Tilt3D className="h-full">
                <article className="site-card flex h-full flex-col justify-between overflow-hidden rounded-xl p-6 transition-colors hover:border-blue-500">
                  <div>
                    {screenshotPath && (
                      <div className="mb-5 relative overflow-hidden rounded-lg border border-gray-200/80 dark:border-gray-800" style={{ height: 240 }}>
                        <Image
                          src={screenshotPath}
                          alt={`${project.title} preview`}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover"
                          loading="lazy"
                        />
                      </div>
                    )}

                    {project.category && (
                      <span className="mb-3 inline-block rounded-full bg-neutral-800 px-3 py-1 text-xs font-semibold text-neutral-200">
                        {project.category}
                      </span>
                    )}

                    {project.status && (
                      <span className="mb-3 inline-block rounded-full border border-gray-700 px-3 py-1 text-xs font-semibold text-gray-300">
                        {project.status}
                      </span>
                    )}

                    <h3 className="mt-4 text-2xl font-bold">{project.title}</h3>

                    {project.description && (
                      <p className="site-muted mt-3 leading-7">
                        {project.description}
                      </p>
                    )}

                    {highlights && (
                      <p className="mt-4 leading-7 text-neutral-400">{highlights}</p>
                    )}

                    {stack.length > 0 && (
                      <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies used">
                        {stack.map((tech) => (
                          <li
                            key={tech}
                            className="rounded-md bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                          >
                            {tech}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {(githubHref || liveHref) && (
                    <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-200/70 pt-4 dark:border-gray-800">
                      {githubHref && (
                        <a
                          href={githubHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-3.5 py-1.5 text-xs font-semibold text-gray-900 transition-colors hover:bg-gray-100 dark:border-gray-700 dark:text-white dark:hover:bg-gray-800"
                        >
                          Source
                        </a>
                      )}

                      {liveHref && (
                        <a
                          href={liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
                        >
                          Live demo
                        </a>
                      )}
                    </div>
                  )}
                </article>
              </Tilt3D>
            </HoverLift>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}

import type { PublicCv } from "@/lib/cv-types";

export default function Projects({ cv }: { cv?: PublicCv }) {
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
          <ProjectList cv={cv} />
        </Suspense>
      </div>
    </section>
  );
}
