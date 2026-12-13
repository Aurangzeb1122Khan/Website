import { connection } from "next/server";
import { getProjects } from "@/services/projects";

export interface ProjectSatellite {
  id: string;
  title: string;
}

export async function getProjectSatellites(): Promise<ProjectSatellite[]> {
  // Fetch at request time only (not while Next builds the static shell).
  await connection();

  try {
    const result = await getProjects();

    if (!result.ok || result.projects.length === 0) {
      return [];
    }

    // Filter out archived projects and get only id and title
    return result.projects
      .filter((p) => p.status !== "archived")
      .slice(0, 6)
      .map((p) => ({
        id: String(p.id),
        title: p.title,
      }));
  } catch (e) {
    console.warn("Project satellites fetch failed:", e);
    return [];
  }
}