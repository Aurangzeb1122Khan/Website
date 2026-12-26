-- migrations/006_initial_postgres_schema.sql
-- Initial schema for Prisma Postgres Free (managed PostgreSQL).
-- Replaces Supabase tables: contact_messages, nexus_projects.
-- New tables: admin_users (cookie auth, replaces Supabase Auth app_metadata),
-- sessions (cookie-based session storage).
--
-- Apply this AFTER provisioning the Prisma Postgres Free database
-- (Phase 1.1 in docs/project-status/STATUS.md).
-- Run as a superuser or the nexus app user with CREATE privileges.

-- ---------------------------------------------------------------------------
-- 1. contact_messages — contact form submissions
--    Used by: src/app/actions/contact.ts (submitContact),
--             src/app/actions/messages.ts (markMessageAsRead)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contact_messages (
  id          BIGSERIAL PRIMARY KEY,
  name        TEXT       NOT NULL,
  email       TEXT       NOT NULL,
  subject     TEXT       NOT NULL,
  message     TEXT       NOT NULL,
  ip_hash     CHAR(64)   NOT NULL,
  is_read     BOOLEAN    NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for rate limiting + duplicate detection (Phase 4)
CREATE INDEX IF NOT EXISTS idx_contact_messages_ip_hour
  ON contact_messages (ip_hash, created_at);

CREATE INDEX IF NOT EXISTS idx_contact_messages_email_hour
  ON contact_messages (email, created_at);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at
  ON contact_messages (created_at DESC);

-- Duplicate detection lookup (same email + message within 24h)


-- ---------------------------------------------------------------------------
-- 2. nexus_projects — portfolio projects
--    Used by: src/app/actions/projects.ts (CRUD + visibility toggle),
--             src/services/projects.ts (getProjects public read)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS nexus_projects (
  id            BIGSERIAL PRIMARY KEY,
  title         VARCHAR(160)   NOT NULL,
  description   TEXT           NOT NULL,
  status        VARCHAR(20)    NOT NULL DEFAULT 'In Development',
  category      VARCHAR(60)    NOT NULL DEFAULT '',
  highlights    TEXT,
  screenshot_path TEXT,
  sort_order    INTEGER        NOT NULL DEFAULT 0,
  featured      BOOLEAN        NOT NULL DEFAULT FALSE,
  is_public     BOOLEAN        NOT NULL DEFAULT TRUE,
  github_url    TEXT,
  live_url      TEXT,
  tech_stack    TEXT[]         NOT NULL DEFAULT '{}',
  created_at    TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

-- Indexes for public project listing
CREATE INDEX IF NOT EXISTS idx_nexus_projects_public
  ON nexus_projects (is_public, featured DESC, sort_order ASC, id ASC)
  WHERE is_public = TRUE;



-- ---------------------------------------------------------------------------
-- 3. admin_users — admin accounts (replaces Supabase Auth app_metadata.role)
--    Used by: src/lib/roles.ts (isAdmin), src/app/actions/auth.ts (login)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admin_users (
  id            BIGSERIAL PRIMARY KEY,
  email         TEXT       NOT NULL UNIQUE,
  password_hash TEXT       NOT NULL,
  role          TEXT       NOT NULL DEFAULT 'admin',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ---------------------------------------------------------------------------
-- 4. sessions — cookie-based sessions (replaces Supabase Auth session cookies)
--    Used by: src/lib/auth.ts (requireAdmin), src/proxy.ts (session refresh)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sessions (
  id          TEXT      PRIMARY KEY,  -- signed cookie value
  user_id     BIGINT    NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  expires_at  TIMESTAMPTZ NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id
  ON sessions (user_id);

CREATE INDEX IF NOT EXISTS idx_sessions_expires_at
  ON sessions (expires_at);

-- ---------------------------------------------------------------------------
-- Grants (apply as superuser, then restrict to app user)
-- ---------------------------------------------------------------------------
-- REVOKE ALL ON ALL TABLES IN SCHEMA public FROM PUBLIC;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON contact_messages, nexus_projects,
--   admin_users, sessions TO nexus_app;
-- GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO nexus_app;
