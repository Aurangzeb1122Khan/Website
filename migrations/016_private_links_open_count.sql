-- migrations/016_private_links_open_count.sql
-- Track valid views on private links. Idempotent.
ALTER TABLE public.private_links
  ADD COLUMN IF NOT EXISTS open_count INTEGER NOT NULL DEFAULT 0;

ALTER TABLE public.private_links
  ADD COLUMN IF NOT EXISTS last_viewed_at TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_private_links_open_count
  ON public.private_links (open_count);