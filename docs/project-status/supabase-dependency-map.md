# Supabase Dependency Map — P0 Audit Output

**Status:** Complete (read-only audit).  
**Date:** 2026-12-23  
**Purpose:** Single-source target list for Phase 1→6 migration. Every `@supabase/supabase-js` / `@supabase/ssr` import, every RPC, every env var, and every Supabase table is listed below with its replacement in Prisma Postgres + custom cookie auth.

---

## 1. Supabase client wrappers (6 files — direct `@supabase/*` imports)

| # | File | Import(s) | Usage | Replacement |
|---|------|-----------|-------|-------------|
| 1 | `src/lib/supabase-service.ts` | `createClient` from `@supabase/supabase-js`; `env.supabaseServiceRoleKey` | Service-role client, bypasses RLS, used by `submitContact` RPC path | `src/lib/postgres-admin.ts` — `createPostgresAdminClient()` (pg pool, privileged queries) |
| 2 | `src/lib/supabase-server.ts` | `createClient` from `@supabase/supabase-js`; `env.supabaseUrl`, `env.supabasePublishableKey` | Server client for public reads (RLS applies) | `src/lib/postgres-user.ts` — `createPostgresUserClient()` (pg pool, app-level enforced queries) |
| 3 | `src/lib/supabase-auth.ts` | `createServerClient` from `@supabase/ssr`; `env.supabaseUrl`, `env.supabasePublishableKey`; `secureCookieOptions` | Session-aware client reading the session cookie | `src/lib/postgres-session.ts` — `createPostgresSessionClient()` (cookie validation vs `sessions` table) |
| 4 | `src/lib/auth-cookies.ts` | `CookieOptions` type from `@supabase/ssr` (type-only) | `secureCookieOptions()` helper | Keep file; change the import source for `CookieOptions` type |
| 5 | `src/lib/roles.ts` | `type { User }` from `@supabase/supabase-js` | `isAdmin()` checks `user.app_metadata.role === "admin"` | Query `admin_users` table instead (app-level access control) |
| 6 | `src/proxy.ts` | `createServerClient` from `@supabase/ssr`; `env.supabaseUrl`, `env.supabasePublishableKey`; `secureCookieOptions` | Middleware for `/admin` and `/login`; session refresh; first-check admin redirect | Rewrite to validate signed cookie vs PostgreSQL `sessions` table |

Zero remaining `@supabase/supabase-js` / `@supabase/ssr` imports allowed in `src/` after Phase 6.

---

## 2. Files importing the supabase wrapper libs (10 files)

| # | File | Imports from supabase wrappers | Functions/actions | Replacement |
|---|------|-------------------------------|-------------------|-------------|
| 7 | `src/lib/auth.ts` | `createSupabaseAuthClient` from `supabase-auth`; `isAdmin` from `roles` | `requireAdmin()` gatekeeper (cache + redirect to /login) | Read session cookie, validate vs `sessions`, check `admin_users.role` |
| 8 | `src/app/actions/auth.ts` | `createSupabaseAuthClient`, `createSupabaseServerClient` | `login()` — `signInWithPassword`, RPC `login_throttle_blocked`, RPC `login_throttle_record_failure`; `logout()` — `signOut` | `login`: verify vs `admin_users`, set signed cookie; `logout`: clear cookie, delete session row |
| 9 | `src/app/actions/contact.ts` | `createSupabaseServiceClient` | `submitContact()` — RPC `submit_contact_message_v2` | Insert `contact_messages` directly; TypeScript rate-limit + duplicate service layer |
| 10 | `src/app/actions/projects.ts` | `createSupabaseAuthClient` | `createProject`, `updateProject`, `deleteProject`, `toggleProjectVisibility` — all `supabase.from("nexus_projects")` | pg insert/update/delete on `nexus_projects`; all requireAdmin |
| 11 | `src/app/actions/messages.ts` | `createSupabaseAuthClient` | `markMessageAsRead()` — `supabase.from("contact_messages").update(is_read=true)` | pg update on `contact_messages`; requireAdmin |
| 12 | `src/services/projects.ts` | `createSupabaseServerClient` | `getProjects()` — public read of `nexus_projects` with 42703 fallback | pg SELECT on `nexus_projects`; fallback logic kept for missing columns |
| 13 | `src/lib/contact-action.test.ts` | mocks `createSupabaseServiceClient` | Vitest: 7 tests asserting RPC `submit_contact_message_v2` calls | Adapt to pg insert + TypeScript rate-limit service layer |
| 14 | `src/lib/env.test.ts` | tests env getters | Vitest: `supabaseUrl`, `supabasePublishableKey`, `rateLimitSecret` getters + missing-var throws | Adapt to `DATABASE_URL`, `SESSION_SECRET`, `rateLimitSecret` |
| 15 | `src/lib/roles.test.ts` | tests `isAdmin` | Vitest: 7 tests on `app_metadata.role === "admin"` | Adapt to query `admin_users` table |

---

## 3. Frontend pages / components (repoint actions only — no direct Supabase imports)

| File | Action(s) used | Change |
|------|---------------|--------|
| `src/app/admin/page.tsx` | `requireAdmin`, `createSupabaseAuthClient` (dashboard counts: `nexus_projects`, `contact_messages`) | Repoint to pg clients |
| `src/app/admin/messages/page.tsx` | `requireAdmin`, `createSupabaseAuthClient`, `markMessageAsRead` | Repoint to pg clients |
| `src/app/admin/projects/page.tsx` | `requireAdmin`, `createSupabaseAuthClient` | Repoint to pg clients |
| `src/components/admin/LoginForm.tsx` | `useActionState(login, INITIAL_STATE)` | Action repointed only |
| `src/components/admin/AdminSidebar.tsx` | `action={logout}` | Action repointed only |
| `src/components/admin/AddProjectForm.tsx` | `useActionState(createProject, initialState)` | Action repointed only |
| `src/components/admin/ProjectItemCard.tsx` | `updateProject`, `deleteProject`, `toggleProjectVisibility` | Actions repointed only |
| `src/app/login/page.tsx` | renders `LoginForm` | No code change |
| `src/app/admin/layout.tsx` | `AdminSidebar` only | No code change |
| `src/app/layout.tsx` | no Supabase imports | No code change |
| `src/app/page.tsx` | homepage shell | No code change |

---

## 4. Supabase RPCs (3 — all removed, replaced by TypeScript service layer)

| RPC | File | Purpose | Replacement |
|-----|------|---------|-------------|
| `submit_contact_message_v2` | `src/app/actions/contact.ts` | Insert contact + rate-limit + duplicate detection in one call | TypeScript service layer (`src/lib/rate-limit.ts`) + direct pg INSERT into `contact_messages` |
| `login_throttle_blocked` | `src/app/actions/auth.ts` | Pre-login throttle check | TypeScript rate-limit check on `admin_users` login key |
| `login_throttle_record_failure` | `src/app/actions/auth.ts` | Record failed login attempt | TypeScript rate-limit failure recording |

Migration `migrations/005_contact_rpc_v2.sql` (defines these RPCs in Supabase) is superseded by `migrations/006_initial_postgres_schema.sql`.

---

## 5. Env vars to replace

| Var | Current role | After migration |
|-----|-------------|-----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Removed → replaced by `DATABASE_URL` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable (anon) key | Removed (signed cookie replaces session tokens) |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Removed (pg pool auth via `DATABASE_URL`) |
| `RATE_LIMIT_SECRET` | HMAC secret for rate-limit keys | **Keep** — reused by `request-fingerprint.ts` |
| `NEXT_PUBLIC_SITE_URL` | Sitemap / OpenGraph canonical URL | **Keep** (Phase 7) |
| `DATABASE_URL` | — | **Add** (required) — Prisma Postgres connection string (pooled endpoint) |
| `SESSION_SECRET` | — | **Add** (required) — signs the session cookie |

Never read `.env.local`. Document values with `TODO(me):` comments; user supplies real values.

---

## 6. Supabase tables → Prisma Postgres schema (`migrations/006_initial_postgres_schema.sql`)

| Supabase table | New table (migrations/006) | Notes |
|----------------|---------------------------|-------|
| `contact_messages` | `contact_messages` | Same columns: id BIGSERIAL PK, name, email, subject, message, ip_hash CHAR(64), is_read BOOLEAN, created_at TIMESTAMPTZ. Indexes for IP-hour, email-hour, email+message duplicate lookup. |
| `nexus_projects` | `nexus_projects` | Same columns plus tech_stack TEXT[], is_public, featured, sort_order, etc. |
| Supabase Auth (`auth.users`) | `admin_users` | New: id BIGSERIAL PK, email TEXT UNIQUE, password_hash TEXT, role TEXT DEFAULT 'admin', created_at |
| Supabase Auth sessions | `sessions` | New: id TEXT PK (= signed cookie value), user_id BIGINT → admin_users(id), expires_at TIMESTAMPTZ, created_at |

Grants at the bottom of `migrations/006` are commented out — apply as superuser, then restrict to app user (Phase 1).

---

## 7. Checklist: what "zero Supabase" means

- [ ] `src/lib/supabase-service.ts` deleted (replaced by `postgres-admin.ts`)
- [ ] `src/lib/supabase-server.ts` deleted (replaced by `postgres-user.ts`)
- [ ] `src/lib/supabase-auth.ts` deleted (replaced by `postgres-session.ts`)
- [ ] `src/lib/auth-cookies.ts` `CookieOptions` import source updated
- [ ] `src/lib/roles.ts` `@supabase/supabase-js` import removed; `isAdmin` queries `admin_users`
- [ ] `src/proxy.ts` `@supabase/ssr` import removed; cookie validated vs `sessions`
- [ ] `src/lib/auth.ts` uses pg session validation
- [ ] `src/app/actions/{auth,contact,projects,messages}.ts` use pg clients
- [ ] `src/services/projects.ts` uses pg client
- [ ] `src/lib/env.ts` exports `DATABASE_URL`, `SESSION_SECRET`, `rateLimitSecret`; no Supabase getters
- [ ] `grep @supabase/supabase-js` and `grep @supabase/ssr` over `src/` → zero matches
- [ ] `grep supabase` (case-insensitive) over `src/` → zero matches (except comments/docs referencing the migration away)

---

## 8. Next step (P0 complete)

The dependency map is the Phase 1 target list. Awaiting user direction before Phase 1, which requires:

1. User provisions Prisma Postgres Free database in Prisma Console.
2. User applies `migrations/006_initial_postgres_schema.sql`.
3. User supplies `DATABASE_URL` and `SESSION_SECRET` (never read `.env.local`).
4. At least one `admin_users` row (password hash) created for manual login testing.

Do not start Phase 1 or make code changes until the user confirms readiness.