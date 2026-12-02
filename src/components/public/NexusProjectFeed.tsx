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

export default function NexusProjectFeed() {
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

  if (loading) {
    return <p className="site-muted text-sm">Loading NEXUS projects...</p>;
  }

  if (errorMsg) {
    return <p className="text-sm text-red-500">Error: {errorMsg}</p>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {projects.map((project) => (
        <article key={project.id} className="nexus-card">
          <span className="nexus-badge nexus-badge-info">
            {project.status ?? "In Development"}
          </span>
          <h3 className="mt-3 text-xl font-bold">{project.title}</h3>
          {project.description && (
            <p className="site-muted mt-2 text-sm leading-6">
              {project.description}
            </p>
          )}
        </article>
      ))}
    </div>
  );
}