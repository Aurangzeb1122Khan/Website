# Phase 2 Plan — Move app code from Supabase to Prisma Postgres + cookie auth

**Status:** Complete in code (2026-12-24) — lint, tsc, build, Vitest 68/68, Playwright 12/12 pass; see STATUS.md open items  
**Branch:** `phase-2-postgres-migration`  
**Date:** 2026-12-23  
**Supersedes:** N/A (extends STATUS.md plan)

---

## Key decisions (approved)

1. **One shared pg Pool** (not two separate clients) — `src/lib/postgres.ts` exporting a single `Pool`.
2. **Sessions store only a hash**: cookie holds a random token; DB stores `token_hash`. On each request, hash the cookie value and look it up in `sessions`.
3. **Rate limits + insert run in one transaction on one connection** (BEGIN/COMMIT, advisory locks inside).
4. **`sslmode=verify-full`** in `DATABASE_URL` (and `DIRECT_URL`).
5. **Keep Supabase env getters and code until nothing imports them** and the new version is tested — each step must still build.
6. **New migration `007_security_constraints.sql`** holds CHECK constraints + `login_attempts` table. Tables already exist (Phase 1), so 006 is not re-run; 007 is additive.
7. **Do not delete** `migrations/006_initial_postgres_schema.sq` — it is NOT byte-identical to `.sql` (see diff below). Show difference, ask before deleting.
8. **Screenshots use local `/images/projects/` paths** — no Supabase Storage dependency. Confirmed.
9. **Update STATUS.md** when phases complete.

---

## Pre-work summary

### 006 `.sql` vs `.sq` diff

The two files differ: `.sql` (4964 bytes) has all indexes and comments; `.sq` (4856 bytes) is a truncated version missing the `idx_contact_messages_email_message` index and `idx_nexus_projects_id` index, and has slightly different comment formatting. **Neither is deleted yet — awaiting user decision.**

### Security protections preserved (from migrations 001–005)

| Protection | Source | New home |
|---|---|---|
| Project field constraints (screenshot_path regex, github_url/live_url URL shape, sort_order 0–9999, highlights ≤400, category ≤60, title ≤160) | 001 | Migration 007 CHECK constraints (NOT VALID) + `validateProject` (app-level) |
| Admin DELETE policy | 001b | App-level `requireAdmin()` gate + pg DELETE |
| Contact rate limits (IP 5/hr+15/24h, email 3/hr, global 100/hr, duplicate 24h) | 002, 005 | TypeScript service layer with `pg_advisory_xact_lock` in one transaction |
| Contact CHECK constraints (name ≤100, email ≤254+shape, subject ≤150, message 10–5000, ip_hash 64-hex) | 002 | Migration 007 CHECK constraints (NOT VALID) + `validateContact` |
| Contact lockdown (anon cannot INSERT) | 003 | All inserts via server actions using shared pool — no anon access |
| Login throttle (5 attempts/15 min) | 004 | TypeScript service layer + `login_attempts` table (migration 007) |
| Advisory locks for concurrency | 005 | `pg_advisory_xact_lock` in TypeScript transaction |

### Migration 007 — `007_security_constraints.sql`

Adds to existing tables (already created in Phase 1):
- CHECK constraints on `contact_messages` (name, email, subject, message, ip_hash) — NOT VALID
- CHECK constraints on `nexus_projects` (screenshot_path, github_url, live_url, sort_order, highlights, category, title) — NOT VALID
- `login_attempts` table (key_hash, created_at) + index
- Grants for `nexus_app` user

**How to apply:** Run `migrations/007_security_constraints.sql` in Prisma Console SQL editor or via `psql $DATABASE_URL -f migrations/007_security_constraints.sql`. It is idempotent (uses `IF NOT EXISTS` / `DO $$ ... END $$` guards).

---

## Execution steps (small steps, verify after each)

| Step | What | Files |
|---|---|---|
| 2.0 | Add `pg` + `@types/pg` to package.json; lint/tsc/build | `package.json` |
| 2.1 | Create `src/lib/postgres.ts` — shared Pool from `DATABASE_URL`, sslmode=verify-full | new file |
| 2.2 | Rewrite `src/lib/env.ts` — add `databaseUrl`, `directUrl`, `sessionSecret`; keep Supabase getters | `src/lib/env.ts`, `src/lib/env.test.ts` |
| 2.3 | Create `src/lib/postgres-admin.ts` → `createPostgresClient()` using shared pool | new file |
| 2.4 | Create `src/lib/postgres-user.ts` → same pool (app-level enforced) | new file |
| 2.5 | Create `src/lib/postgres-session.ts` → cookie validation vs `sessions` (hash lookup) | new file |
| 2.6 | Rewrite `src/lib/auth.ts` — `requireAdmin()` reads cookie, validates hash vs `sessions` + `admin_users` | `src/lib/auth.ts` |
| 2.7 | Rewrite `src/lib/roles.ts` — `isAdmin()` queries `admin_users`. Adapt `roles.test.ts` | `src/lib/roles.ts`, `src/lib/roles.test.ts` |
| 2.8 | Rewrite `src/proxy.ts` — validate signed cookie vs `sessions`; protect `/admin` + `/login` | `src/proxy.ts` |
| 2.9 | Rewrite `src/app/actions/auth.ts` — `login` (verify vs `admin_users`, set signed cookie), `logout` (clear cookie, delete session row) | `src/app/actions/auth.ts` |
| 2.10 | Create `src/lib/rate-limit.ts` — TypeScript service layer with `pg_advisory_xact_lock`, one transaction | new file |
| 2.11 | Rewrite `src/app/actions/contact.ts` — honeypot → validateContact → rate-limit tx → INSERT. Adapt `contact-action.test.ts` | `src/app/actions/contact.ts`, `src/lib/contact-action.test.ts` |
| 2.12 | Rewrite `src/app/actions/messages.ts` — pg UPDATE `contact_messages`, requireAdmin | `src/app/actions/messages.ts` |
| 2.13 | Rewrite `src/app/actions/projects.ts` — pg CRUD on `nexus_projects`, all requireAdmin | `src/app/actions/projects.ts` |
| 2.14 | Rewrite `src/services/projects.ts` — pg SELECT public projects | `src/services/projects.ts` |
| 2.15 | Repoint admin pages (`admin/page.tsx`, `admin/messages/page.tsx`, `admin/projects/page.tsx`) | 3 files |
| 2.16 | Remove all `@supabase/*` imports from `src/` — grep → zero | various |
| 2.17 | Update `STATUS.md` — mark Phase 1 and Phase 2 done | `STATUS.md` |

Each step: `npm run lint`, `npx tsc --noEmit`, `npm run build` (and Vitest where tests touched).

### .env.local changes (values not printed)

- Change `sslmode=require` → `sslmode=verify-full` in both `DATABASE_URL` and `DIRECT_URL` (if present).
- No other changes needed; `SESSION_SECRET` already set.

---

## Open items

- [ ] Delete `006_initial_postgres_schema.sq`? (diff shown above — awaiting decision)
- [ ] Apply `007_security_constraints.sql` to live DB (user action)

---

## Verification (after EVERY step)

1. `npm run lint`
2. `npx tsc --noEmit`
3. `npm run build`
4. `npm run test` (Vitest) where tests touched
5. `npm run test:e2e` (Playwright) at end of phase
