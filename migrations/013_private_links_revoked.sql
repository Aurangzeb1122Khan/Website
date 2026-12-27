-- migrations/013_private_links_revoked.sql
-- Add revoked flag for link revocation. Idempotent.
ALTER TABLE public.private_links
  ADD COLUMN IF NOT EXISTS revoked BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_private_links_revoked ON public.private_links (revoked);