// Single source of public CV data. Page, PDF, export and AI chat must call
// getPublicCv() and never fetch public data any other way. Drafts and hidden
// items are filtered here so they cannot leak through a forgotten query.

import { cacheLife, cacheTag } from "next/cache";
import { pool } from "./postgres";
import type { PublicCv, PublicProfile, PublicProject, PublicSkill } from "./cv-types";

type CvRow = {
  id: number;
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
    `SELECT id, section, status, position, title, body
     FROM cv_items
     WHERE status = 'published'
     ORDER BY section ASC, position ASC, id ASC`
  );

  const { rows: skillRows } = await pool.query<{
    id: string;
    name: string;
    level: string | null;
    category_id: string | null;
    category_name: string | null;
  }>(
    `SELECT s.id, s.name, s.level, s.category_id, c.name AS category_name
     FROM cv_skills s
     LEFT JOIN cv_skill_categories c ON c.id = s.category_id
     ORDER BY s.position ASC, s.id ASC`
  );

  const { rows: evidenceRows } = await pool.query<{ item_id: string; skill_id: string }>(
    `SELECT item_id, skill_id FROM cv_item_skills`
  );
  const evidenceBySkill = new Map<string, number[]>();
  const publishedItemIds = new Set(rows.map((r) => String(r.id)));
  for (const e of evidenceRows) {
    if (!publishedItemIds.has(e.item_id)) continue;
    const arr = evidenceBySkill.get(e.skill_id) ?? [];
    arr.push(Number(e.item_id));
    evidenceBySkill.set(e.skill_id, arr);
  }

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

  const skills: PublicSkill[] = skillRows.map((s) => ({
    id: Number(s.id),
    name: s.name,
    level: s.level ?? undefined,
    categoryId: s.category_id ? Number(s.category_id) : undefined,
    categoryName: s.category_name ?? undefined,
    evidenceItemIds: evidenceBySkill.get(s.id) ?? [],
  }));

  return { profile, projects, skills, sections };
}
