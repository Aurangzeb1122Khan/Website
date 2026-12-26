import { pool } from "@/lib/postgres";

export interface RateLimitOptions {
  /** SHA-256 hex hash identifying the rate-limit bucket (e.g. email+ip). */
  keyHash: string;
  /** Maximum attempts allowed within the window. */
  maxAttempts: number;
  /** Window length in milliseconds. */
  windowMs: number;
}

export interface RateLimitResult {
  /** Whether the request is allowed through. */
  allowed: boolean;
  /** Attempts remaining before the bucket is blocked. */
  remaining: number;
  /** Whether the bucket is currently blocked. */
  blocked: boolean;
}

/**
 * Derive a stable int32 advisory-lock key from a hex hash so concurrent
 * checks for the same bucket serialize inside a single transaction.
 *
 * The two-argument advisory lock takes an `int4` (signed, -2147483648 ..
 * 2147483647). `parseInt` yields a signed value for hex input, but a plain
 * `>>> 0` would produce an unsigned value up to 4294967295, which overflows
 * PostgreSQL `integer` and makes every submission for that bucket fail with
 * SQLSTATE 22003. Mask with `| 0` to keep the key signed.
 */
export function hashToLockKey(keyHash: string): number {
  // First 8 hex chars = 32 bits, kept signed so it always fits int4.
  return parseInt(keyHash.slice(0, 8), 16) | 0;
}

/**
 * Check and increment a rate-limit bucket in one transaction guarded by an
 * advisory transaction lock, so concurrent requests for the same key cannot
 * race past the threshold.
 *
 * Returns whether the request is allowed, how many attempts remain, and
 * whether the bucket is now blocked.
 */
export async function checkAndIncrement(
  options: RateLimitOptions
): Promise<RateLimitResult> {
  const { keyHash, maxAttempts, windowMs } = options;
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(1, $1::int)", [
      hashToLockKey(keyHash),
    ]);

    const windowStart = new Date(Date.now() - windowMs);

    // Remove stale rows outside the window so old failures don't accumulate.
    await client.query(
      `DELETE FROM login_attempts WHERE key_hash = $1 AND created_at < $2`,
      [keyHash, windowStart]
    );

    const { rows } = await client.query<{ failed_count: number; blocked: boolean }>(
      `SELECT failed_count, blocked FROM login_attempts WHERE key_hash = $1`,
      [keyHash]
    );

    const record = rows[0];
    const alreadyBlocked = !!record?.blocked;
    const failedCount = record?.failed_count ?? 0;

    if (alreadyBlocked || failedCount >= maxAttempts) {
      await client.query(
        `UPDATE login_attempts SET blocked = true WHERE key_hash = $1`,
        [keyHash]
      );
      await client.query("COMMIT");
      return { allowed: false, remaining: 0, blocked: true };
    }

    // Increment the failure counter for this attempt.
    await client.query(
      `INSERT INTO login_attempts (key_hash, failed_count, created_at)
       VALUES ($1, 1, NOW())
       ON CONFLICT (key_hash) DO UPDATE SET
         failed_count = login_attempts.failed_count + 1,
         created_at = NOW()`,
      [keyHash]
    );

    await client.query("COMMIT");
    return {
      allowed: true,
      remaining: Math.max(0, maxAttempts - (failedCount + 1)),
      blocked: false,
    };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Reset a bucket on success (clear failures and unblock). Used after a
 * successful login so a later mistake doesn't carry over old failures.
 */
export async function resetOnSuccess(keyHash: string): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(1, $1::int)", [
      hashToLockKey(keyHash),
    ]);
    await client.query(
      `UPDATE login_attempts SET blocked = false, failed_count = 0
       WHERE key_hash = $1`,
      [keyHash]
    );
    await client.query("COMMIT");
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}
