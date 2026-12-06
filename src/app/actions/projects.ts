"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAuthClient } from "@/lib/supabase-auth";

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

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const status = readStatus(formData.get("status"));
  const isPublic = formData.get("is_public") === "on";

  if (!title || title.length > 160) {
    return { error: "Please enter a project title (max 160 characters).", success: null };
  }
  if (!description || description.length > 1000) {
    return { error: "Please enter a short project description (max 1000 characters).", success: null };
  }
  if (!status) {
    return { error: "Please choose a valid status.", success: null };
  }

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase
    .from("nexus_projects")
    .insert({ title, description, status, is_public: isPublic })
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
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const status = readStatus(formData.get("status"));
  const isPublic = formData.get("is_public") === "on";

  if (!id) return { error: "Missing project ID.", success: null };
  if (!title || title.length > 160) {
    return { error: "Please enter a valid title (max 160 characters).", success: null };
  }
  if (!description || description.length > 1000) {
    return { error: "Please enter a valid description (max 1000 characters).", success: null };
  }
  if (!status) return { error: "Please choose a valid status.", success: null };

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase
    .from("nexus_projects")
    .update({ title, description, status, is_public: isPublic })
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