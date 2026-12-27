// Single source of public CV data. Page, PDF, export and AI chat must call
// getPublicCv() and never fetch public data any other way. Drafts and hidden
// items are filtered here so they cannot leak through a forgotten query.

import { cacheLife, cacheTag } from "next/cache";
import { pool } from "./postgres";
import type { PublicCv, PublicProfile, PublicProject } from "./cv-types";

type CvRow = {
  section: string;
  status: string;
  position: number;
  title: string;
  body: Record<string, unknown> | null;
};

export async function getPublicCv(): Promise<PublicCv> {
  "use cache";
  cacheLife("hours");
  cacheTag("public-cv");
  const { rows } = await pool.query<CvRow>(
    `SELECT section, status, position, title, body
     FROM cv_items
     WHERE status = 'published'
     ORDER BY section ASC, position ASC, id ASC`
  );

  const profileRow = rows.find((r) => r.section === "profile");
  const profile: PublicProfile = profileRow
    ? {
        name: String(profileRow.body?.name ?? profileRow.title ?? ""),
        headline: String(profileRow.body?.headline ?? ""),
        summary: String(profileRow.body?.summary ?? ""),
        location: profileRow.body?.location ? String(profileRow.body.location) : undefined,
        availability: profileRow.body?.availability
          ? String(profileRow.body.availability)
          : undefined,
        photoUrl: profileRow.body?.photoUrl ? String(profileRow.body.photoUrl) : undefined,
        social: Array.isArray(profileRow.body?.social)
          ? (profileRow.body.social as { label: string; href: string }[])
          : [],
      }
    : {
        name: "Aurang Zeb",
        headline: "AI & Software Developer",
        summary: "",
        social: [],
      };

  const projects: PublicProject[] = rows
    .filter((r) => r.section === "projects")
    .map((r) => ({
      id: String(r.position),
      title: r.title,
      description: r.body?.description ? String(r.body.description) : undefined,
      category: r.body?.category ? String(r.body.category) : undefined,
      tech: Array.isArray(r.body?.tech) ? (r.body.tech as string[]) : [],
      highlights: r.body?.highlights ? String(r.body.highlights) : undefined,
      githubUrl: r.body?.githubUrl ? String(r.body.githubUrl) : undefined,
      liveUrl: r.body?.liveUrl ? String(r.body.liveUrl) : undefined,
      screenshotPath: r.body?.screenshotPath ? String(r.body.screenshotPath) : undefined,
    }));

  const sections = Array.from(new Set(rows.map((r) => r.section)));

  return { profile, projects, sections };
}
