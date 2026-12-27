"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { pool } from "@/lib/postgres";
import {
  parseFeatured,
  parseIsPublic,
  parseSortOrder,
  readProjectFields,
  validateProject,
  type ProjectFields,
} from "@/lib/project-validation";

export type ProjectActionState = {
  error: string | null;
  success: string | null;
};

const STATUS_OPTIONS = ["In Development", "Completed"];
const SAVE_FAILED = "The change could not be saved. Please try again.";

function revalidateProjectPaths() {
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  revalidatePath("/");
}

function parseId(value: unknown): number | null {
  const id = Number(String(value ?? "").trim());
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function readStatus(value: FormDataEntryValue | null): string | null {
  const status = String(value ?? "").trim();
  return STATUS_OPTIONS.includes(status) ? status : null;
}

export async function createProject(
  _prevState: ProjectActionState,
  formData: FormData
): Promise<ProjectActionState> {
  await requireAdmin();

  const values: ProjectFields = readProjectFields(formData);
  const errors = validateProject(values);

  if (Object.keys(errors).length > 0) {
    return { error: "Please fix the highlighted fields.", success: null };
  }

  const status = readStatus(formData.get("status"));
  if (!status) {
    return { error: "Please choose a valid status.", success: null };
  }

  const sortOrder = parseSortOrder(values.sort_order);
  if (sortOrder === null) {
    return { error: "Please enter a valid sort order (0 to 9999).", success: null };
  }

  const featured = parseFeatured(values.featured);
  if (featured === null) {
    return { error: "Please choose whether this project is featured.", success: null };
  }

  const isPublic = parseIsPublic(values.is_public);
  if (isPublic === null) {
    return { error: "Please choose whether this project is public.", success: null };
  }

  try {
    const { rows } = await pool.query<{ id: number }>(
      `INSERT INTO nexus_projects
       (title, description, status, category, highlights, screenshot_path, sort_order, featured, is_public, github_url, live_url, tech_stack)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id`,
      [
        values.title.trim(),
        values.description.trim() || null,
        status,
        values.category.trim() || null,
        values.highlights.trim() || null,
        values.screenshot_path.trim() || null,
        sortOrder,
        featured,
        isPublic,
        values.github_url.trim() || null,
        values.live_url.trim() || null,
        values.tech_stack.trim().split(",").map((t) => t.trim()).filter(Boolean),
      ]
    );

    if (rows.length !== 1) {
      console.error("[createProject] no row returned");
      return { error: SAVE_FAILED, success: null };
    }
  } catch (err) {
    console.error("[createProject] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }

  revalidateProjectPaths();
  return { error: null, success: "Project added." };
}

export async function updateProject(
  _prevState: ProjectActionState,
  formData: FormData
): Promise<ProjectActionState> {
  await requireAdmin();

  const id = parseId(formData.get("id"));
  const values: ProjectFields = readProjectFields(formData);
  const errors = validateProject(values);

  if (!id) return { error: "Missing project ID.", success: null };
  if (Object.keys(errors).length > 0) {
    return { error: "Please fix the highlighted fields.", success: null };
  }

  const status = readStatus(formData.get("status"));
  if (!status) return { error: "Please choose a valid status.", success: null };

  const sortOrder = parseSortOrder(values.sort_order);
  if (sortOrder === null) {
    return { error: "Please enter a valid sort order (0 to 9999).", success: null };
  }

  const featured = parseFeatured(values.featured);
  if (featured === null) {
    return { error: "Please choose whether this project is featured.", success: null };
  }

  const isPublic = parseIsPublic(values.is_public);
  if (isPublic === null) {
    return { error: "Please choose whether this project is public.", success: null };
  }

  try {
    const updateCols: string[] = [];
    const updateParams: unknown[] = [];
    let param = 1;

    const add = (col: string, value: unknown) => {
      updateCols.push(`${col} = $${param++}`);
      updateParams.push(value);
    };

    add("title", values.title.trim());
    add("description", values.description.trim() || null);
    add("status", status);
    add("category", values.category.trim() || null);
    add("sort_order", sortOrder);
    add("featured", featured);
    add("is_public", isPublic);

    if (formData.has("highlights")) add("highlights", values.highlights.trim() || null);
    if (formData.has("screenshot_path")) add("screenshot_path", values.screenshot_path.trim() || null);
    if (formData.has("github_url")) add("github_url", values.github_url.trim() || null);
    if (formData.has("live_url")) add("live_url", values.live_url.trim() || null);
    if (formData.has("tech_stack")) {
      add("tech_stack", values.tech_stack.trim().split(",").map((t) => t.trim()).filter(Boolean));
    }

    updateParams.push(id);

    const { rows } = await pool.query<{ id: number }>(
      `UPDATE nexus_projects SET ${updateCols.join(", ")} WHERE id = $${param} RETURNING id`,
      updateParams
    );

    if (rows.length !== 1) {
      console.error("[updateProject] 0 rows changed for id", id);
      return { error: SAVE_FAILED, success: null };
    }
  } catch (err) {
    console.error("[updateProject] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }

  revalidateProjectPaths();
  return { error: null, success: "Project updated." };
}

export async function deleteProject(
  projectId: string | number
): Promise<ProjectActionState> {
  await requireAdmin();

  const id = parseId(projectId);
  if (!id) {
    return { error: "Invalid project ID.", success: null };
  }

  try {
    const { rows } = await pool.query<{ id: number }>(
      `DELETE FROM nexus_projects WHERE id = $1 RETURNING id`,
      [id]
    );

    if (rows.length !== 1) {
      console.error("[deleteProject] 0 rows deleted for id", id);
      return { error: SAVE_FAILED, success: null };
    }
  } catch (err) {
    console.error("[deleteProject] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }

  revalidateProjectPaths();
  return { error: null, success: "Project deleted." };
}

export async function toggleProjectVisibility(
  projectId: string | number,
  nextPublic: boolean
): Promise<ProjectActionState> {
  await requireAdmin();

  const id = parseId(projectId);
  if (!id || typeof nextPublic !== "boolean") {
    return { error: "Invalid request.", success: null };
  }

  try {
    const { rows } = await pool.query<{ id: number }>(
      `UPDATE nexus_projects SET is_public = $1 WHERE id = $2 RETURNING id`,
      [nextPublic, id]
    );

    if (rows.length !== 1) {
      console.error("[toggleProjectVisibility] 0 rows changed for id", id);
      return { error: SAVE_FAILED, success: null };
    }
  } catch (err) {
    console.error("[toggleProjectVisibility] failed:", err);
    return { error: SAVE_FAILED, success: null };
  }

  revalidateProjectPaths();
  return {
    error: null,
    success: nextPublic ? "Project published to public site." : "Project hidden from public site.",
  };
}
