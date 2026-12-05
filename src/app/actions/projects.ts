"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createSupabaseAuthClient } from "@/lib/supabase-auth";

export type ProjectActionState = {
  error: string | null;
  success: string | null;
};

const initialProjectState: ProjectActionState = {
  error: null,
  success: null,
};

function revalidateProjectPaths() {
  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  revalidatePath("/");
}

export async function createProject(
  _prevState: ProjectActionState = initialProjectState,
  formData: FormData
): Promise<ProjectActionState> {
  await requireAdmin();

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const status = String(formData.get("status") ?? "In Development").trim() || "In Development";
  const isPublic = formData.get("is_public") === "on";

  if (!title || title.length > 160) {
    return { error: "Please enter a project title (max 160 characters).", success: null };
  }

  if (!description || description.length > 1000) {
    return { error: "Please enter a short project description (max 1000 characters).", success: null };
  }

  const supabase = await createSupabaseAuthClient();
  const { error } = await supabase.from("nexus_projects").insert({
    title,
    description,
    status,
    is_public: isPublic,
  });

  if (error) {
    return { error: `Failed to add project: ${error.message}`, success: null };
  }

  revalidateProjectPaths();
  return { error: null, success: "Project added." };
}

export async function updateProject(
  _prevState: ProjectActionState = initialProjectState,
  formData: FormData
): Promise<ProjectActionState> {
  await requireAdmin();

  const idRaw = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const status = String(formData.get("status") ?? "In Development").trim() || "In Development";
  const isPublic = formData.get("is_public") === "on";

  const numericId = Number(idRaw);
  const idValue: string | number =
    /^\d+$/.test(idRaw) && Number.isSafeInteger(numericId) ? numericId : idRaw;

  if (!idRaw) {
    return { error: "Missing project ID.", success: null };
  }

  if (!title || title.length > 160) {
    return { error: "Please enter a valid title (max 160 characters).", success: null };
  }

  if (!description || description.length > 1000) {
    return { error: "Please enter a valid description (max 1000 characters).", success: null };
  }

  const supabase = await createSupabaseAuthClient();
  const { error } = await supabase
    .from("nexus_projects")
    .update({
      title,
      description,
      status,
      is_public: isPublic,
    })
    .eq("id", idValue);

  if (error) {
    return { error: `Failed to update project: ${error.message}`, success: null };
  }

  revalidateProjectPaths();
  return { error: null, success: "Project updated." };
}

export async function toggleProjectVisibility(
  projectId: string | number,
  nextPublic: boolean
): Promise<ProjectActionState> {
  await requireAdmin();

  const idRaw = String(projectId ?? "").trim();
  const numericId = Number(idRaw);
  const idValue: string | number =
    /^\d+$/.test(idRaw) && Number.isSafeInteger(numericId) ? numericId : idRaw;

  if (!idRaw) {
    return { error: "Invalid project ID.", success: null };
  }

  const supabase = await createSupabaseAuthClient();
  const { error } = await supabase
    .from("nexus_projects")
    .update({ is_public: nextPublic })
    .eq("id", idValue);

  if (error) {
    return { error: `Failed to update visibility: ${error.message}`, success: null };
  }

  revalidateProjectPaths();
  return {
    error: null,
    success: nextPublic ? "Project published to public site." : "Project hidden from public site.",
  };
}
