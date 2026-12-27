// Server-side validation for cv_media metadata. Files themselves live in
// object storage (R2/S3-compatible); this module only validates the
// metadata we persist.

export const ALLOWED_MEDIA_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export const MAX_MEDIA_BYTES = 5 * 1024 * 1024; // 5 MB

export interface MediaFields {
  storageKey: string;
  originalName: string;
  contentType: string;
  sizeBytes: number;
}

export interface MediaErrors {
  storageKey?: string;
  originalName?: string;
  contentType?: string;
  sizeBytes?: string;
}

export function validateMedia(fields: MediaFields): MediaErrors {
  const errors: MediaErrors = {};
  if (!fields.storageKey.trim()) errors.storageKey = "Storage key is required.";
  if (!fields.originalName.trim()) errors.originalName = "Original name is required.";
  if (!ALLOWED_MEDIA_TYPES.includes(fields.contentType as (typeof ALLOWED_MEDIA_TYPES)[number])) {
    errors.contentType = "Unsupported content type.";
  }
  if (!Number.isFinite(fields.sizeBytes) || fields.sizeBytes <= 0 || fields.sizeBytes > MAX_MEDIA_BYTES) {
    errors.sizeBytes = `Size must be between 1 byte and ${MAX_MEDIA_BYTES} bytes.`;
  }
  return errors;
}

export function readMediaFields(formData: FormData): MediaFields {
  return {
    storageKey: String(formData.get("storage_key") ?? "").trim(),
    originalName: String(formData.get("original_name") ?? "").trim(),
    contentType: String(formData.get("content_type") ?? "").trim(),
    sizeBytes: Number(formData.get("size_bytes") ?? 0),
  };
}
