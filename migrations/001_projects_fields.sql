-- migrations/001_projects_fields.sql
-- Add project management fields to nexus_projects
-- Additive and idempotent: columns are added only if missing.
-- Do NOT run this migration manually; it is applied by the deployment pipeline.

-- screenshot_path: local path to the project screenshot (e.g. /images/projects/foo.png)
ALTER TABLE public.nexus_projects ADD COLUMN IF NOT EXISTS screenshot_path text;

-- sort_order: manual ordering within the public project list (lower sorts first)
ALTER TABLE public.nexus_projects ADD COLUMN IF NOT EXISTS sort_order integer NOT NULL DEFAULT 0;

-- featured: pin a project to the top of the public list
ALTER TABLE public.nexus_projects ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false;

-- screenshot_path: local image path under /images/projects, max 200 chars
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
      )) NOT VALID;
  END IF;
END $$;

-- github_url: must point at github.com or www.github.com, max 300 chars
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
      )) NOT VALID;
  END IF;
END $$;

-- live_url: must be https, max 300 chars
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
      )) NOT VALID;
  END IF;
END $$;

-- sort_order: 0 to 9999
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.nexus_projects'::regclass
      AND conname = 'nexus_projects_sort_order_check'
  ) THEN
    ALTER TABLE public.nexus_projects
      ADD CONSTRAINT nexus_projects_sort_order_check
      CHECK (sort_order >= 0 AND sort_order <= 9999) NOT VALID;
  END IF;
END $$;

-- highlights: single sentence, max 400 chars
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.nexus_projects'::regclass
      AND conname = 'nexus_projects_highlights_check'
  ) THEN
    ALTER TABLE public.nexus_projects
      ADD CONSTRAINT nexus_projects_highlights_check
      CHECK (highlights IS NULL OR length(highlights) <= 400) NOT VALID;
  END IF;
END $$;

-- category: max 60 chars (only if category is a text column)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'nexus_projects'
      AND column_name = 'category'
      AND data_type = 'text'
  ) THEN
    RETURN;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conrelid = 'public.nexus_projects'::regclass
      AND conname = 'nexus_projects_category_check'
  ) THEN
    ALTER TABLE public.nexus_projects
      ADD CONSTRAINT nexus_projects_category_check
      CHECK (category IS NULL OR length(category) <= 60) NOT VALID;
  END IF;
END $$;

NOTIFY pgrst, 'reload schema';
