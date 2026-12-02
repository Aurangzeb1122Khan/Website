"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type NexusProject = {
  id: number;
  title: string;
  description: string | null;
  status: string | null;
  created_at: string;
};

export default function Projects() {
  const [projects, setProjects] = useState<NexusProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function loadProjects() {
      const { data, error } = await supabase
        .from("nexus_projects")
        .select("*")
        .order("id", { ascending: true });

      if (error) {
        setErrorMsg(error.message);
      } else {
        setProjects(data ?? []);
      }
      setLoading(false);
    }

    loadProjects();
  }, []);

  return (
    <section id="projects" className="px-6 py-20">
      <div className="mx-auto max-w-6xl">
        <p className="site-accent mb-3 text-sm font-semibold">
          BUILDING IN PUBLIC
        </p>

        <h2 className="text-3xl font-bold">
          Projects &amp; Practical Work
        </h2>

        {loading && (
          <p className="site-muted mt-8 text-sm">
            Loading projects from database...
          </p>
        )}

        {errorMsg && (
          <p className="mt-8 text-sm text-red-500">
            Error loading projects: {errorMsg}
          </p>
        )}

        {!loading && !errorMsg && projects.length === 0 && (
          <p className="site-muted mt-8 text-sm">
            No projects found. Check that your RLS SELECT policy is enabled on
            nexus_projects.
          </p>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {projects.map((project) => (
            <article
              key={project.id}
              className="site-card rounded-xl p-6"
            >
              <span className="site-tag rounded-full px-3 py-1 text-xs font-semibold">
                {project.status ?? "In Development"}
              </span>

              <h3 className="mt-5 text-2xl font-bold">
                {project.title}
              </h3>

              {project.description && (
                <p className="site-muted mt-4 leading-7">
                  {project.description}
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
