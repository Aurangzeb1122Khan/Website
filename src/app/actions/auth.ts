"use server";

import { redirect } from "next/navigation";
import { createSupabaseAuthClient } from "@/lib/supabase-auth";
import { isAdmin } from "@/lib/roles";

export type LoginState = { error: string | null };

// One message for every failure, so attackers cannot learn which emails exist.
const LOGIN_FAILED = "Invalid email or password.";

export async function login(
  _previousState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password || email.length > 254 || password.length > 200) {
    return { error: "Please enter your email and password." };
  }

  const supabase = await createSupabaseAuthClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.user) {
    return { error: LOGIN_FAILED };
  }

  // Authenticated is NOT the same as admin: check permission too.
  if (!isAdmin(data.user)) {
    await supabase.auth.signOut();
    return { error: LOGIN_FAILED };
  }

  redirect("/admin");
}

export async function logout() {
  const supabase = await createSupabaseAuthClient();
  await supabase.auth.signOut();
  redirect("/login");
}