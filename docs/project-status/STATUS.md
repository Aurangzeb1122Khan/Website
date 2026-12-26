# NEXUS — Project Status & Implementation Plan (single source of truth)

**Status:** Phase 2 migration complete & verified — app runs on Prisma Postgres + cookie auth (Supabase removed from code)  
**Date:** 2026-12-26  
**Supersedes:** `docs/project-status/phase-2-completion.md` (Phase 2 checkpoint — kept for history only; its "Phase 3 not started / Supabase unchanged" notes are replaced by this plan)

---

## Where things stand

**Phase 2 (Postgres migration) is complete in code and verified end-to-end.** The app no longer imports `@supabase/*` anywhere in `src/`; the Supabase client files, RPC calls and npm packages are gone. Data access goes through one shared `pg` Pool (`src/lib/postgres.ts`), auth through custom cookie sessions (`sessions` + `admin_users` tables), and rate limiting/duplicate detection through the TypeScript service layer (`src/lib/rate-limit.ts`) using `pg_advisory_xact_lock` inside a single transaction.

Verified on branch `phase-2-postgres-migration` (as of 2026-12-26):
- `npm run lint` — pass (0 errors/warnings)
- `npx tsc --noEmit` — pass
- `npm run build` — pass (`/admin/messages` and other dynamic routes build as Partial Prerender)
- `npx vitest run` — 69/69 pass across 7 files (includes `rate-limit.test.ts` regression coverage)
- `npm run test:e2e` (Playwright) — 13/13 pass across 2 specs (`home.spec.ts`, `contact.spec.ts`, including short-message submission)
- Manual runtime verification — live Postgres persistence confirmed in `contact_messages` (with `ip_hash` populated) and `/admin`; `src/app/actions/auth.ts` advisory locks updated to `pg_advisory_xact_lock(hashtext($1)::bigint)` with commit/rollback cleanup (login/logout verified with zero `pg_advisory_xact_lock` errors); `ContactForm.tsx` honeypot hardened against autofill (`left-[-9999px]`, `autoComplete="new-password"`, `data-lpignore`, `data-1p-ignore`, `data-form-type="other"`) and `clientErrorState` replaces synchronous `setState` in `useEffect`; `/admin/messages` manual refresh flow verified.

Note: the dev server warns that `sslmode=require` is treated as an alias for `verify-full`. Changing to `sslmode=verify-full` in `.env.local` removes the warning and pins the behavior before pg v9.

Details of the migrated steps and decisions: see `docs/project-status/phase-2-plan.md`.

**Still pending user action:**
- Confirm cleanup decision for temporary `scripts/apply-migration-007.mjs` (keep or remove).
- Commit final `phase-2-postgres-migration` changes locally (without pushing).
- Change `sslmode=require` → `sslmode=verify-full` in `DATABASE_URL` and `DIRECT_URL` in `.env.local`.
- Decide whether to delete the accidental duplicate `migrations/006_initial_postgres_schema.sq`.
- Decide whether to drop the now-unused Supabase env getters in `src/lib/env.ts` (nothing imports them) and the unused `secureCookieOptions` in `src/lib/auth-cookies.ts`.

**Decision:** Migrate to **Prisma Postgres Free** managed PostgreSQL, with custom cookie-based auth. No BaaS, no sleep-after-inactivity, no idle reclamation.

**Scope:** Existing features first (contact form, admin dashboard for projects/messages, login, SEO), then new features phase-by-phase on request. Core first; more later if wished.

**Auth:** Keep cookie-based sessions (current model), reimplemented without Supabase Auth. Cookie holds a random token; the DB stores only its SHA-256 hash in `sessions.id`.

**Phase 1 feature:** Contact form + messages (most complete backend flow already in place).

---

## Full plan: P0 → launch

> **Status key:** ✅ done · ⏳ in progress · ⬜ not started
>
> The phases below were executed as one combined Phase 2 migration (see `phase-2-plan.md`). Status as of 2026-12-26:
> P0 ✅ · Phase 1 ✅ · Phase 2 ✅ · Phase 3 ✅ · Phase 4 ✅ · Phase 5 ✅ · Phase 6 ✅ · Phase 7 ✅ · Phase 8+ ⬜ (on request only)

### P0 — Audit current Supabase position (read-only, no code changes) ✅

Goal: inventory everything that touches Supabase so Phase 1 has a complete target list.

**P0.1 — Supabase touchpoints (read-only)**
- `src/lib/supabase-service.ts` — `createSupabaseServiceClient()` (service role, bypasses RLS)
- `src/lib/supabase-server.ts` — `createSupabaseServerClient()` (publishable key, RLS)
- `src/lib/supabase-auth.ts` — `createSupabaseAuthClient()` (session-aware, cookies)
- `src/lib/auth.ts` — `requireAdmin()` gatekeeper
- `src/lib/roles.ts` — `isAdmin()` checks `user.app_metadata.role === "admin"`
- `src/app/actions/contact.ts` — `submitContact` (calls `submit_contact_message_v2` RPC)
- `src/app/actions/projects.ts` — `createProject`, `updateProject`, `deleteProject`, `toggleProjectVisibility`
- `src/app/actions/messages.ts` — `markMessageAsRead`
- `src/app/actions/auth.ts` — `login`, `logout`
- `migrations/005_contact_rpc_v2.sql` — `submit_contact_message_v2` RPC (rate limiting + duplicate detection)
- `src/proxy.ts` — middleware for /admin and /login, session refresh

**P0.2 — Reusable validation + fingerprinting (keep as-is)**
- `src/lib/contact-validation.ts` — `validateContact`, `readContactFields`, limits
- `src/lib/project-validation.ts` — `validateProject`, `readProjectFields`, limits
- `src/lib/request-fingerprint.ts` — `getIpHash()`, `getEmailIpKeyHash()`, HMAC-SHA256
- `src/lib/env.ts` — `env` object with `required()` getter

**P0.3 — Frontend to reuse (repoint actions only)**
- `src/components/portal/ContactForm.tsx`, `src/components/public/Contact.tsx`
- `src/components/admin/LoginForm.tsx`, `AdminSidebar.tsx`, `AddProjectForm.tsx`
- `src/app/admin/layout.tsx`, `login/page.tsx`, `admin/page.tsx`, `admin/messages/page.tsx`
- `src/app/layout.tsx`, `page.tsx`
- `src/app/sitemap.ts`, `src/config/site.ts`

**P0.4 — Test + build baseline (read-only)**
- `vitest.config.ts` — 53 tests passing
- `playwright.config.ts` — 5/5 e2e passing
- `npm run lint`, `npx tsc --noEmit`, `npm run build` — all green

**P0.5 — New env vars (document only, do not read `.env.local`)**
- Remove: `supabaseUrl`, `supabasePublishableKey`, `supabaseServiceRoleKey`
- Add: `DATABASE_URL` (Prisma Postgres connection string with pooled/prisma-accelerate endpoint), `SESSION_SECRET` (cookie signing)
- Keep: `rateLimitSecret`, `NEXT_PUBLIC_SITE_URL`

**P0.6 — Output:** One-page "Supabase dependency map" listing every `@supabase/supabase-js` / `@supabase/ssr` import, every RPC, every env var to replace. This is the Phase 1 target list.

---

### Phase 1 — Infrastructure: Prisma Postgres Free ✅

**1.1 Create Prisma Postgres database ✅**
- ✅ Prisma Postgres Free plan: 2 GB storage, 200k ops/month, no credit card required
- ✅ **No auto-pause:** idle clusters stay active — no sleep-after-inactivity
- ✅ Get connection string from Prisma Console; use the pooled/prisma-accelerate endpoint

**1.2 Initial schema ✅**
- ✅ Tables: `contact_messages`, `nexus_projects`, `admin_users`, `sessions` (cookie auth)
- ✅ Indexes for rate-limiting (ip hash, email+message, timestamps)
- ✅ App-level access control in code (RLS not available; handled in TypeScript)

**1.3 Verify connection** from local Next.js to Prisma Postgres ✅ (temporary test, not committed)

---

### Phase 2 — Backend foundation: replace Supabase clients ✅

**2.1 `src/lib/env.ts` ✅** — remove Supabase vars, add `DATABASE_URL` (required) + `SESSION_SECRET` (required), keep `rateLimitSecret`

**2.2 Replace `src/lib/supabase-service.ts` ✅** → `createPostgresAdminClient()` (pg / node-postgres; admin queries)

**2.3 Replace `src/lib/supabase-server.ts` ✅** → `createPostgresUserClient()` (app-level enforced queries)

**2.4 Replace `src/lib/supabase-auth.ts` ✅** → `createPostgresSessionClient()` (cookie session validation against `sessions` table)

**Verification:** ✅ lint, tsc, build pass; Vitest env tests adapted

---

### Phase 3 — Backend: cookie auth & admin gate ✅

**3.1 `src/app/actions/auth.ts` ✅** — `login` (verify vs `admin_users`, set signed cookie), `logout` (clear cookie, delete session row). Cookie: httpOnly, sameSite=lax, secure in prod, signed with `SESSION_SECRET`; advisory locks updated to `pg_advisory_xact_lock(hashtext($1)::bigint)`

**3.2 `src/lib/auth.ts` ✅** — `requireAdmin()`: read session cookie, validate vs `sessions` table, check `admin_users.role === "admin"`, redirect to /login if not admin

**3.3 `src/lib/roles.ts` ✅** — `isAdmin()`: query `admin_users` table (replaces `app_metadata.role`)

**3.4 `src/proxy.ts` ✅** — middleware session refresh validates cookie vs PostgreSQL `sessions` table; protect /admin and /login

**Verification:** ✅ lint, tsc, build pass; manual login / logout / `/admin` redirect / session persistence

---

### Phase 4 — Backend: contact form + messages (Phase 1 feature) ✅

**4.1 Rate limiting + duplicate detection ✅**
- ✅ IP: 5/hr, 15/24h (reuse `getIpHash()`)
- ✅ Email: 3/hr (reuse `getEmailIpKeyHash()`)
- ✅ Global: 100/hr
- ✅ Duplicate: same email + message within 24h
- ✅ Implement in TypeScript service layer (easier to test/iterate than SQL functions)

**4.2 `src/app/actions/contact.ts` ✅** — `submitContact`: honeypot → `validateContact` → insert `contact_messages` → rate-limit → return ok/rate_limited/duplicate/invalid

**4.3 `src/app/actions/messages.ts` ✅** — `markMessageAsRead`: update `contact_messages`, requireAdmin

**Verification:** ✅ lint, tsc, build pass; Vitest contact-action adapted; e2e submit → stored → rate-limited → duplicate blocked → admin inbox → mark as read

---

### Phase 5 — Backend: projects CRUD ✅

**5.1 `src/app/actions/projects.ts` ✅** — `createProject`, `updateProject`, `deleteProject`, `toggleProjectVisibility`, all requireAdmin, validation via `validateProject` / `readProjectFields`

**Verification:** ✅ lint, tsc, build pass; e2e add/edit/delete/toggle project reflected on homepage

---

### Phase 6 — Frontend integration ✅

**6.1 Repoint forms/actions ✅** to new backend (all already use Server Actions; only the underlying client changes); hardened `ContactForm.tsx` honeypot and `clientErrorState`

**6.2 Remove Supabase imports ✅** — grep `@supabase/supabase-js`, `@supabase/ssr` across `src/` → zero remaining (packages uninstalled; `src/lib/supabase-*.ts` deleted; `src/lib/contact-action.test.ts` rewritten for pg)

**Verification:** ✅ lint, tsc, build pass; Vitest full suite (69/69); Playwright 13/13

---

### Phase 7 — SEO + shared infra ✅

**7.1 `src/app/sitemap.ts` ✅** — `NEXT_PUBLIC_SITE_URL` validation kept

**7.2 Env validation ✅** — missing `DATABASE_URL` or `SESSION_SECRET` throws clear error

**Verification:** ✅ lint, tsc, build pass; sitemap/robots/JSON-LD/OpenGraph render

---

### Phase 8+ — New features (on request only) ⬜

Blog, analytics, user accounts, etc. — one phase at a time, only when asked. Never add unrequested features.

---

## Critical files to modify (by phase)

| Phase | Files |
|-------|-------|
| P0 | None (audit only; produce dependency map) |
| 1 | None (Prisma Postgres Free, infra outside repo; schema SQL in migrations/) |
| 2 | `src/lib/env.ts`, `src/lib/supabase-service.ts`, `src/lib/supabase-server.ts`, `src/lib/supabase-auth.ts` |
| 3 | `src/app/actions/auth.ts`, `src/lib/auth.ts`, `src/lib/roles.ts`, `src/proxy.ts` |
| 4 | `src/app/actions/contact.ts`, `src/app/actions/messages.ts` |
| 5 | `src/app/actions/projects.ts` |
| 6 | `src/components/portal/ContactForm.tsx`, `src/components/admin/LoginForm.tsx`, `AddProjectForm.tsx`, admin pages |
| 7 | `src/lib/env.ts` (final), `src/app/sitemap.ts` |

## Existing functions/utilities to reuse

- `validateContact` / `readContactFields` — `src/lib/contact-validation.ts`
- `validateProject` / `readProjectFields` — `src/lib/project-validation.ts`
- `getIpHash()`, `getEmailIpKeyHash()`, HMAC-SHA256 — `src/lib/request-fingerprint.ts`
- `requireAdmin()` logic — `src/lib/auth.ts` (rewrite call target)
- `isAdmin()` concept — `src/lib/roles.ts` (query PostgreSQL instead of app_metadata)
- `env` object with `required()` — `src/lib/env.ts` (new vars)
- All Server Action functions — rewritten to call PostgreSQL clients

## Verification (run after EVERY step, per CLAUDE.md)

1. `npm run lint` — must pass
2. `npx tsc --noEmit` — must pass
3. `npm run build` — must pass
4. `npm run test` (Vitest) — must pass (existing 53, adapted per phase)
5. `npm run test:e2e` (Playwright) — must pass (existing 5/5, adapted per phase)

Never read `.env.local`. Do not silence lint with eslint-disable or setTimeout. Fix the cause. No new dependencies except the ones named (pg / node-postgres for PostgreSQL).

## Clashing instructions removed

The following from `docs/project-status/phase-2-completion.md` are superseded by this plan and no longer apply:
- "Phase 3 has not started" → replaced by this full P0→Phase 8 plan
- "No Supabase schema, RPC, or RLS changes were made during Phase 2" → this plan explicitly replaces Supabase
- Supabase remains the backend → replaced by Prisma Postgres + PostgreSQL

## Decisions made before Phase 1 (resolved)

- [x] ORM choice: `pg` (node-postgres, raw SQL) — chosen
- [x] Rate-limit layer: TypeScript service layer — chosen (`src/lib/rate-limit.ts`)
- [x] Prisma Postgres Free provisioning — done

## Open items after Phase 2 (user actions / decisions)

- [x] Apply `migrations/007_security_constraints.sql` / verify live DB tables (`contact_messages`, `login_attempts`)
- [ ] Change `sslmode=require` → `sslmode=verify-full` in `DATABASE_URL` (and `DIRECT_URL` if present) in `.env.local`
- [ ] Decide whether to delete `migrations/006_initial_postgres_schema.sq` (accidental duplicate, differs from `.sql`)
- [ ] Decide whether to remove the unused Supabase env getters in `src/lib/env.ts` (+ their tests in `env.test.ts`) and the unused `secureCookieOptions` in `src/lib/auth-cookies.ts`
- [ ] Decide whether to keep or remove temporary `scripts/apply-migration-007.mjs`
- [x] Run Vitest (`npx vitest run`) — 69/69 pass
- [x] Run Playwright e2e (`npm run test:e2e`) — 13/13 pass

Phase 2 migration is complete in code and verified. Phase 3+ above is the original plan retained for reference; its work (auth, contact, projects, cleanup, SEO) was delivered as part of the combined Phase 2 migration.