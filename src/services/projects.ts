import { createSupabaseServerClient } from "@/lib/supabase-server";
import type { NexusProject } from "@/types/project";

export type ProjectsResult = {
  ok: boolean;
  projects: NexusProject[];
};

export async function getProjects(): Promise<ProjectsResult> {
  try {
    const supabase = createSupabaseServerClient();

    const { data, error } = await supabase
      .from("nexus_projects")
      .select("id, title, description, status, created_at")
      .order("id", { ascending: true });

    if (error) {
      // Log details on the server only. Never show raw database errors to visitors.
      console.error("[getProjects] Supabase error:", error.message);
      return { ok: false, projects: [] };
    }

    return { ok: true, projects: (data ?? []) as NexusProject[] };
  } catch (err) {
    console.error("[getProjects] Unexpected error:", err);
    return { ok: false, projects: [] };
  }
}