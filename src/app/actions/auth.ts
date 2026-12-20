"use server";

import { redirect } from "next/navigation";
import { createSupabaseAuthClient } from "@/lib/supabase-auth";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import { env } from "@/lib/env";
import { isAdmin } from "@/lib/roles";
import { getIpHash, hmacHex, lower } from "@/lib/request-fingerprint";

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

  const supabaseAuth = await createSupabaseAuthClient();
  const supabase = await createSupabaseServerClient();
  const ipHash = await getIpHash();
  const emailLower = lower(email);
  const keyHash = hmacHex(env.rateLimitSecret, `${emailLower}:${ipHash}`);

  // Fail open on RPC errors, but log server-side so DB issues are visible.
  let throttled = false;
  try {
    const { data: blocked, error: rpcError } = await supabase.rpc(
      "login_throttle_blocked",
      { p_key: keyHash }
    );
    if (rpcError) {
      console.error("Login throttle check failed");
    } else {
      throttled = Boolean(blocked);
    }
  } catch {
    console.error("Login throttle check threw");
  }

  if (throttled) {
    return { error: "Too many attempts. Please wait 15 minutes and try again." };
  }

  const { data, error } = await supabaseAuth.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    try {
      await supabase.rpc("login_throttle_record_failure", { p_key: keyHash });
    } catch {
      console.error("Login throttle record failed");
    }
    return { error: LOGIN_FAILED };
  }

  // Authenticated is NOT the same as admin: check permission too.
  if (!isAdmin(data.user)) {
    try {
      await supabase.rpc("login_throttle_record_failure", { p_key: keyHash });
    } catch {
      console.error("Login throttle record failed");
    }
    await supabaseAuth.auth.signOut();
    return { error: LOGIN_FAILED };
  }

  redirect("/admin");
}

export async function logout() {
  const supabase = await createSupabaseAuthClient();
  await supabase.auth.signOut();
  redirect("/login");
}