-- migrations/007_security_constraints.sql
-- Security constraints for Prisma Postgres Free (Phase 2, Step 10).
--
-- Purpose:
--   1. Add the CHECK constraints that Supabase migrations 001/002/005 defined
--      on the Supabase side, onto the Prisma Postgres tables (idempotent).
--   2. Reconcile the login_attempts table so the app's TypeScript rate-limit
--      service (src/lib/rate-limit.ts) can use it: it needs key_hash,
--      failed_count, blocked and created_at.
--   3. Ensure the app role can actually reach login_attempts (RLS + grants).
--
-- This migration is idempotent: every statement is guarded so re-running it
-- is safe. Apply as a role that owns or can ALTER the tables (e.g. the
-- database owner / superuser), then optionally re-grant to the app user.
--
-- NOTE: Do NOT run the old Supabase RPC functions (submit_contact_message,
-- login_throttle_*) from 002/004/005 — the app no longer calls them. They
-- are simply left in place on the Supabase side for reference.

-- ---------------------------------------------------------------------------
-- 0. Helpers: idempotency for ADD CONSTRAINT
-- ---------------------------------------------------------------------------
-- PostgreSQL has no ADD CONSTRAINT IF NOT EXISTS, so use DO blocks that check
-- pg_constraint before adding.

-- ---------------------------------------------------------------------------
-- 1. contact_messages — content length + format CHECK constraints
-- ---------------------------------------------------------------------------
-- These mirror the guards the app enforces in src/lib/contact-validation.ts
-- and the SQL function in migrations/002/005, so a direct INSERT that bypasses
-- the app still cannot violate them.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.contact_messages'::regclass
      AND conname = 'chk_contact_messages_name_length'
  ) THEN
    ALTER TABLE public.contact_messages
      ADD CONSTRAINT chk_contact_messages_name_length
      CHECK (name IS NULL OR length(name) <= 100);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.contact_messages'::regclass
      AND conname = 'chk_contact_messages_email_length'
  ) THEN
    ALTER TABLE public.contact_messages
      ADD CONSTRAINT chk_contact_messages_email_length
      CHECK (email IS NULL OR length(email) <= 254);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.contact_messages'::regclass
      AND conname = 'chk_contact_messages_subject_length'
  ) THEN
    ALTER TABLE public.contact_messages
      ADD CONSTRAINT chk_contact_messages_subject_length
      CHECK (subject IS NULL OR length(subject) <= 150);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.contact_messages'::regclass
      AND conname = 'chk_contact_messages_message_length'
  ) THEN
    ALTER TABLE public.contact_messages
      ADD CONSTRAINT chk_contact_messages_message_length
      CHECK (message IS NULL OR length(message) <= 5000);
  END IF;
END $$;

-- ip_hash: when present it must be a 64-char lowercase hex string.
-- The 006 schema declares ip_hash CHAR(64) NOT NULL, so this is a backstop
-- for any environment where it is nullable. NULL is allowed only if the
-- column is nullable; the CHECK itself treats NULL as pass (SQL three-valued).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.contact_messages'::regclass
      AND conname = 'chk_contact_messages_ip_hash_format'
  ) THEN
    ALTER TABLE public.contact_messages
      ADD CONSTRAINT chk_contact_messages_ip_hash_format
      CHECK (ip_hash IS NULL OR ip_hash ~ '^[0-9a-f]{64}$');
  END IF;
END $$;

-- is_read: must be a boolean (redundant with the column type, but keeps the
-- constraint set explicit and symmetric with the Supabase migration).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.contact_messages'::regclass
      AND conname = 'chk_contact_messages_is_read'
  ) THEN
    ALTER TABLE public.contact_messages
      ADD CONSTRAINT chk_contact_messages_is_read
      CHECK (is_read IS NOT NULL);
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- 2. nexus_projects — length/format CHECK constraints
-- ---------------------------------------------------------------------------
-- Mirrors migrations/001_projects_fields.sql, which added these on Supabase.
-- 006 already created the columns; this adds the CHECKs that 001 defined.

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.nexus_projects'::regclass
      AND conname = 'nexus_projects_title_length'
  ) THEN
    ALTER TABLE public.nexus_projects
      ADD CONSTRAINT nexus_projects_title_length
      CHECK (title IS NULL OR length(title) <= 160);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.nexus_projects'::regclass
      AND conname = 'nexus_projects_description_length'
  ) THEN
    ALTER TABLE public.nexus_projects
      ADD CONSTRAINT nexus_projects_description_length
      CHECK (description IS NULL OR length(description) <= 5000);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.nexus_projects'::regclass
      AND conname = 'nexus_projects_screenshot_path_check'
  ) THEN
    ALTER TABLE public.nexus_projects
      ADD CONSTRAINT nexus_projects_screenshot_path_check
      CHECK (screenshot_path IS NULL OR (
        length(screenshot_path) <= 200
        AND screenshot_path ~ '^/images/projects/[A-Za-z0-9._-]+\.(png|jpe?g|webp|avif)$'
      ));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.nexus_projects'::regclass
      AND conname = 'nexus_projects_github_url_check'
  ) THEN
    ALTER TABLE public.nexus_projects
      ADD CONSTRAINT nexus_projects_github_url_check
      CHECK (github_url IS NULL OR (
        length(github_url) <= 300
        AND github_url ~ '^https://(www\.)?github\.com/'
      ));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.nexus_projects'::regclass
      AND conname = 'nexus_projects_live_url_check'
  ) THEN
    ALTER TABLE public.nexus_projects
      ADD CONSTRAINT nexus_projects_live_url_check
      CHECK (live_url IS NULL OR (
        length(live_url) <= 300
        AND live_url ~ '^https://'
      ));
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.nexus_projects'::regclass
      AND conname = 'nexus_projects_sort_order_check'
  ) THEN
    ALTER TABLE public.nexus_projects
      ADD CONSTRAINT nexus_projects_sort_order_check
      CHECK (sort_order >= 0 AND sort_order <= 9999);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.nexus_projects'::regclass
      AND conname = 'nexus_projects_highlights_check'
  ) THEN
    ALTER TABLE public.nexus_projects
      ADD CONSTRAINT nexus_projects_highlights_check
      CHECK (highlights IS NULL OR length(highlights) <= 400);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.nexus_projects'::regclass
      AND conname = 'nexus_projects_category_check'
  ) THEN
    ALTER TABLE public.nexus_projects
      ADD CONSTRAINT nexus_projects_category_check
      CHECK (category IS NULL OR length(category) <= 60);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.nexus_projects'::regclass
      AND conname = 'nexus_projects_status_check'
  ) THEN
    ALTER TABLE public.nexus_projects
      ADD CONSTRAINT nexus_projects_status_check
      CHECK (status IS NULL OR length(status) <= 20);
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- 3. login_attempts — reconcile schema for the TypeScript rate-limit service
-- ---------------------------------------------------------------------------
-- The app (src/lib/rate-limit.ts and src/app/actions/auth.ts) expects one row
-- per key with: key_hash, failed_count, blocked, created_at.
-- Migration 004 created the table with only key_hash + created_at (and RLS
-- with no policies). This DB may not have the table at all, so create it
-- first, then reconcile it in case an older 004-style table already exists.

-- Create the table if missing (id, key_hash, failed_count, blocked, created_at).
CREATE TABLE IF NOT EXISTS public.login_attempts (
  id           BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  key_hash     TEXT        NOT NULL,
  failed_count INTEGER     NOT NULL DEFAULT 0,
  blocked      BOOLEAN     NOT NULL DEFAULT FALSE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add failed_count/blocked if a pre-existing 004-style table lacks them.
-- No-op on the table created above.
ALTER TABLE public.login_attempts
  ADD COLUMN IF NOT EXISTS failed_count integer NOT NULL DEFAULT 0;

ALTER TABLE public.login_attempts
  ADD COLUMN IF NOT EXISTS blocked boolean NOT NULL DEFAULT FALSE;

-- Backfill existing rows so the counters are meaningful (no-op when NOT NULL).
UPDATE public.login_attempts
SET failed_count = 0,
    blocked = FALSE
WHERE failed_count IS NULL OR blocked IS NULL;

-- Make created_at explicit (004 set a default; this is a no-op if already set).
ALTER TABLE public.login_attempts
  ALTER COLUMN created_at SET DEFAULT NOW();

-- One row per bucket: the app upserts with ON CONFLICT (key_hash), which
-- requires a unique constraint/index on that column. If this fails, the table
-- contains duplicate key_hash values — dedupe first (keep the newest row per
-- key), then re-run; this migration does not delete data on its own.
CREATE UNIQUE INDEX IF NOT EXISTS uq_login_attempts_key_hash
  ON public.login_attempts (key_hash);

-- Index supporting the app's per-key lookup + stale cleanup.
CREATE INDEX IF NOT EXISTS idx_login_attempts_key_hash_created_at
  ON public.login_attempts (key_hash, created_at);

-- The app connects as the same restricted role that owns these tables, so it
-- can read/write directly. Prisma Postgres Free's restricted superuser cannot
-- REVOKE/GRANT (it fails with "restricted superuser cannot grant or revoke
-- privileges"), so those statements are intentionally NOT included.
-- (004's RLS-on-login_attempts + revoke pattern assumed a non-restricted owner.)
ALTER TABLE public.login_attempts ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'login_attempts'
      AND policyname = 'app_role_full_access'
  ) THEN
    CREATE POLICY app_role_full_access
      ON public.login_attempts
      FOR ALL
      USING (true)
      WITH CHECK (true);
  END IF;
END $$;

-- ---------------------------------------------------------------------------
-- 4. verify: report current constraint names (safe, no changes)
-- ---------------------------------------------------------------------------
-- Expected after a successful apply:
--   Tables: admin_users, contact_messages, login_attempts, nexus_projects, sessions
--   CHECK constraints on contact_messages: name/email/subject/message/ip_hash_format/is_read
--   CHECK constraints on nexus_projects: title/description/screenshot_path/github_url/
--   live_url/sort_order/highlights/category/status
--   Unique index uq_login_attempts_key_hash + policy app_role_full_access on login_attempts
--
-- SELECT conname, conrelid::regclass AS tbl
-- FROM pg_constraint
-- WHERE conrelid IN ('public.contact_messages'::regclass, 'public.nexus_projects'::regclass)
-- ORDER BY tbl, conname;
