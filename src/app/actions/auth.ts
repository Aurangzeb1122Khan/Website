"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { pool } from "@/lib/postgres";
import { SESSION_COOKIE_NAME, createSession, deleteSession } from "@/lib/postgres-session";
import { getIpHash, hmacHex, lower } from "@/lib/request-fingerprint";

const LOGIN_FAILED = "Invalid email or password.";
const TOO_MANY_ATTEMPTS = "Too many attempts. Please wait 15 minutes and try again.";

export type LoginState = { error: string | null };

export async function login(
  _previousState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password || email.length > 254 || password.length > 200) {
    return { error: "Please enter your email and password." };
  }

  const emailLower = lower(email);
  const ipHash = await getIpHash();
  const keyHash = hmacHex(process.env.RATE_LIMIT_SECRET!, `${emailLower}:${ipHash}`);

  // Rate limit check in one transaction with advisory lock
  let throttled = false;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    // Lock: prevent concurrent rate limit checks for this key
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1)::bigint)", [
      `login_rate:${keyHash}`,
    ]);

    // Check if already blocked
    const { rows: blocked } = await client.query<{ blocked: boolean }>(
      `SELECT blocked FROM login_attempts WHERE key_hash = $1 AND created_at >= NOW() - INTERVAL '15 minutes'`,
      [keyHash]
    );

    throttled = blocked.length > 0 && blocked[0].blocked;
    await client.query("COMMIT");
  } catch (err) {
    console.error("Login rate limit check failed:", err);
    try {
      await client.query("ROLLBACK");
    } catch {
      // Ignore rollback errors if transaction never started
    }
  } finally {
    client.release();
  }

  if (throttled) {
    return { error: TOO_MANY_ATTEMPTS };
  }

  // Verify admin user exists and password matches
  const adminResult = await pool.query<{ id: string; password_hash: string }>(
    `SELECT id, password_hash FROM admin_users WHERE email = $1 LIMIT 1`,
    [email]
  );

  if (adminResult.rows.length === 0) {
    // Record failed attempt even if user doesn't exist (fail open)
    await recordLoginFailure(keyHash);
    return { error: LOGIN_FAILED };
  }

  const admin = adminResult.rows[0];
  const bcrypt = await import("bcryptjs");
  const passwordMatch = await bcrypt.compare(password, admin.password_hash);

  if (!passwordMatch) {
    await recordLoginFailure(keyHash);
    return { error: LOGIN_FAILED };
  }

  // Record successful login
  await recordLoginSuccess(keyHash);

  // Create session and set cookie
  const token = await createSession(admin.id);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });

  redirect("/admin");
}

async function recordLoginFailure(keyHash: string) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1)::bigint)", [
      `login_fail:${keyHash}`,
    ]);

    // Increment failed count
    await client.query(
      `INSERT INTO login_attempts (key_hash, failed_count, created_at)
       VALUES ($1, 1, NOW())
       ON CONFLICT (key_hash) DO UPDATE SET
         failed_count = login_attempts.failed_count + 1,
         created_at = NOW()
       WHERE login_attempts.created_at >= NOW() - INTERVAL '15 minutes'`,
      [keyHash]
    );

    // Check if now blocked (5 failures in 15 minutes)
    const { rows: attempts } = await client.query<{ failed_count: number }>(
      `SELECT failed_count FROM login_attempts WHERE key_hash = $1 AND created_at >= NOW() - INTERVAL '15 minutes'`,
      [keyHash]
    );

    if (attempts.length > 0 && attempts[0].failed_count >= 5) {
      await client.query(
        `UPDATE login_attempts SET blocked = true WHERE key_hash = $1`,
        [keyHash]
      );
    }

    await client.query("COMMIT");
  } catch (err) {
    console.error("Login throttle record failed:", err);
    try {
      await client.query("ROLLBACK");
    } catch {
      // Ignore rollback errors if transaction never started
    }
  } finally {
    client.release();
  }
}

async function recordLoginSuccess(keyHash: string) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(hashtext($1)::bigint)", [
      `login_success:${keyHash}`,
    ]);

    // Reset failed count on successful login
    await client.query(
      `UPDATE login_attempts SET blocked = false, failed_count = 0 WHERE key_hash = $1`,
      [keyHash]
    );

    await client.query("COMMIT");
  } catch (err) {
    console.error("Login success record failed:", err);
    try {
      await client.query("ROLLBACK");
    } catch {
      // Ignore rollback errors if transaction never started
    }
  } finally {
    client.release();
  }
}

export async function logout() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    await deleteSession(token);
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
  redirect("/login");
}