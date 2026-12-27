// TODO(me): Configure S3/R2-compatible object storage. Set STORAGE_ENDPOINT,
// STORAGE_REGION, STORAGE_BUCKET, STORAGE_ACCESS_KEY_ID, STORAGE_SECRET_ACCESS_KEY
// (and STORAGE_PUBLIC_BASE_URL) in .env.local. Add @aws-sdk/client-s3 as a dependency
// only after confirming the bucket, endpoint, and CORS policy.

export interface StorageConfig {
  endpoint: string;
  region: string;
  bucket: string;
  accessKeyId: string;
  secretAccessKey: string;
  publicBaseUrl: string;
}

export function getStorageConfig(): StorageConfig | null {
  const endpoint = process.env.STORAGE_ENDPOINT;
  const region = process.env.STORAGE_REGION;
  const bucket = process.env.STORAGE_BUCKET;
  const accessKeyId = process.env.STORAGE_ACCESS_KEY_ID;
  const secretAccessKey = process.env.STORAGE_SECRET_ACCESS_KEY;
  if (!endpoint || !region || !bucket || !accessKeyId || !secretAccessKey) return null;
  return {
    endpoint,
    region,
    bucket,
    accessKeyId,
    secretAccessKey,
    publicBaseUrl: process.env.STORAGE_PUBLIC_BASE_URL ?? "",
  };
}

// Server-generated key: never trust client-supplied paths. Shape: <prefix>/<uuid>.<ext>
export function generateStorageKey(contentType: string): string {
  const ext =
    contentType === "image/jpeg" ? "jpg" :
    contentType === "image/png" ? "png" :
    contentType === "image/webp" ? "webp" :
    contentType === "application/pdf" ? "pdf" : "bin";
  const uuid = (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2)) + "-" + Date.now().toString(36);
  return `uploads/${uuid}.${ext}`;
}

// Cleanup hook for unfinalized uploads: call from a scheduled job or admin action.
// TODO(me): Implement actual object deletion once @aws-sdk/client-s3 is installed.
export async function cleanupUnfinalizedUploads(olderThanMs: number): Promise<number> {
  const { pool } = await import("./postgres");
  const cutoff = new Date(Date.now() - olderThanMs);
  const { rows } = await pool.query<{ id: number; storage_key: string }>(
    `DELETE FROM cv_media WHERE is_ready = FALSE AND created_at < $1 RETURNING id, storage_key`,
    [cutoff]
  );
  // TODO(me): delete each returned storage_key from object storage.
  return rows.length;
}