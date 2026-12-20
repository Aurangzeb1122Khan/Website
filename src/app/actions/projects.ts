"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAuthClient } from "@/lib/supabase-auth";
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

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase
    .from("nexus_projects")
    .insert({
      title: values.title.trim(),
      description: values.description.trim() || null,
      status,
      category: values.category.trim() || null,
      highlights: values.highlights.trim() || null,
      screenshot_path: values.screenshot_path.trim() || null,
      sort_order: sortOrder,
      featured,
      is_public: isPublic,
      github_url: values.github_url.trim() || null,
      live_url: values.live_url.trim() || null,
      tech_stack: values.tech_stack.trim() || null,
    })
    .select("id");

  // The real reason goes to the server log only, never to the screen.
  if (error || !data || data.length !== 1) {
    console.error("[createProject] failed:", error?.message ?? "no row returned");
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

  const supabase = await createSupabaseAuthClient();

  // Build update object: only include fields that were present in the form.
  // This preserves existing values when a field is omitted.
  const updateData: Record<string, unknown> = {
    title: values.title.trim(),
    description: values.description.trim() || null,
    status,
    category: values.category.trim() || null,
    sort_order: sortOrder,
    featured,
    is_public: isPublic,
  };

  // Only update these fields if the form key exists (not undefined/null).
  // This preserves existing values instead of writing null.
  if (formData.has("highlights")) {
    updateData.highlights = values.highlights.trim() || null;
  }
  if (formData.has("screenshot_path")) {
    updateData.screenshot_path = values.screenshot_path.trim() || null;
  }
  if (formData.has("github_url")) {
    updateData.github_url = values.github_url.trim() || null;
  }
  if (formData.has("live_url")) {
    updateData.live_url = values.live_url.trim() || null;
  }
  if (formData.has("tech_stack")) {
    updateData.tech_stack = values.tech_stack.trim() || null;
  }

  const { data, error } = await supabase
    .from("nexus_projects")
    .update(updateData)
    .eq("id", id)
    .select("id");

  // The database blocks silently (0 rows, no error), so we must check a row really changed.
  if (error || !data || data.length !== 1) {
    console.error("[updateProject] failed:", error?.message ?? "0 rows changed");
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

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase
    .from("nexus_projects")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    console.error("[deleteProject] failed:", error.message);
    return { error: SAVE_FAILED, success: null };
  }

  // The database blocks silently (0 rows, no error) when the DELETE policy
  // is missing, so we must check a row really was removed.
  if (!data || data.length !== 1) {
    console.error(
      "[deleteProject] 0 rows deleted for id",
      id,
      "- likely a missing DELETE policy on nexus_projects.",
    );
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

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase
    .from("nexus_projects")
    .update({ is_public: nextPublic })
    .eq("id", id)
    .select("id");

  if (error || !data || data.length !== 1) {
    console.error("[toggleProjectVisibility] failed:", error?.message ?? "0 rows changed");
    return { error: SAVE_FAILED, success: null };
  }

  revalidateProjectPaths();
  return {
    error: null,
    success: nextPublic ? "Project published to public site." : "Project hidden from public site.",
  };
}