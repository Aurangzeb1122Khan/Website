# NEXUS — Project Status & Implementation Plan (single source of truth)

**Status:** Active plan — backend-first migration away from Supabase  
**Date:** 2026-12-23  
**Supersedes:** `docs/project-status/phase-2-completion.md` (Phase 2 checkpoint — kept for history only; its "Phase 3 not started / Supabase unchanged" notes are replaced by this plan)

---

## Where things stand

Phase 2 is complete and verified (53/53 Vitest, lint pass, typecheck pass, build pass, 5/5 Playwright). Phase 3 has not started. The repo currently runs on Supabase, whose free tier goes inactive after inactivity — that is the problem this plan fixes.

**Decision:** Migrate to **Oracle Cloud Always Free** ARM VM running self-managed PostgreSQL, with custom cookie-based auth. No BaaS, no sleep-after-inactivity.

**Scope:** Existing features first (contact form, admin dashboard for projects/messages, login, SEO), then new features phase-by-phase on request. Core first; more later if wished.

**Auth:** Keep cookie-based sessions (current model), reimplemented without Supabase Auth.

**Phase 1 feature:** Contact form + messages (most complete backend flow already in place).

---

## Full plan: P0 → launch

### P0 — Audit current Supabase position (read-only, no code changes)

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
- Add: `DATABASE_URL` (PostgreSQL on Oracle VM), `SESSION_SECRET` (cookie signing)
- Keep: `rateLimitSecret`, `NEXT_PUBLIC_SITE_URL`

**P0.6 — Output:** One-page "Supabase dependency map" listing every `@supabase/supabase-js` / `@supabase/ssr` import, every RPC, every env var to replace. This is the Phase 1 target list.

---

### Phase 1 — Infrastructure: Oracle VM + PostgreSQL

**1.1 Provision Oracle Always Free ARM VM**
- Always Free ARM Ampere A1 Compute (up to 4 OCPUs, 24 GB RAM), Ubuntu LTS
- VCN: allow inbound port 5432 restricted to Next.js server / your IP (or SSH tunnel)
- Boot volume storage (~200 GB always-free block volume)
- Oracle free resources do **not** sleep after inactivity

**1.2 Install & secure PostgreSQL**
- Install PostgreSQL on VM, create `nexus` database + app user
- `pg_hba.conf`: password/scram auth; `postgresql.conf`: listen_addresses
- Firewall: Oracle security lists + OS ufw, restrict 5432

**1.3 Initial schema**
- Tables: `contact_messages`, `projects`, `admin_users`, `sessions` (cookie auth)
- Indexes for rate-limiting (ip hash, email+message, timestamps)
- App-level access control in code (RLS optional later)

**1.4 Verify connection** from local Next.js to Oracle VM PostgreSQL (temporary test, not committed)

---

### Phase 2 — Backend foundation: replace Supabase clients

**2.1 `src/lib/env.ts`** — remove Supabase vars, add `DATABASE_URL` (required) + `SESSION_SECRET` (required), keep `rateLimitSecret`

**2.2 Replace `src/lib/supabase-service.ts`** → `createPostgresAdminClient()` (pg / node-postgres; admin queries)

**2.3 Replace `src/lib/supabase-server.ts`** → `createPostgresUserClient()` (app-level enforced queries)

**2.4 Replace `src/lib/supabase-auth.ts`** → `createPostgresSessionClient()` (cookie session validation against `sessions` table)

**Verification:** lint, tsc, build pass; Vitest env tests adapted

---

### Phase 3 — Backend: cookie auth & admin gate

**3.1 `src/app/actions/auth.ts`** — `login` (verify vs `admin_users`, set signed cookie), `logout` (clear cookie, delete session row). Cookie: httpOnly, sameSite=lax, secure in prod, signed with `SESSION_SECRET`

**3.2 `src/lib/auth.ts`** — `requireAdmin()`: read session cookie, validate vs `sessions` table, check `admin_users.role === "admin"`, redirect to /login if not admin

**3.3 `src/lib/roles.ts`** — `isAdmin()`: query `admin_users` table (replaces `app_metadata.role`)

**3.4 `src/proxy.ts`** — middleware session refresh validates cookie vs PostgreSQL `sessions` table; protect /admin and /login

**Verification:** lint, tsc, build pass; manual login / /admin redirect / session persistence

---

### Phase 4 — Backend: contact form + messages (Phase 1 feature)

**4.1 Rate limiting + duplicate detection**
- IP: 5/hr, 15/24h (reuse `getIpHash()`)
- Email: 3/hr (reuse `getEmailIpKeyHash()`)
- Global: 100/hr
- Duplicate: same email + message within 24h
- Implement in TypeScript service layer (easier to test/iterate than SQL functions)

**4.2 `src/app/actions/contact.ts`** — `submitContact`: honeypot → `validateContact` → insert `contact_messages` → rate-limit → return ok/rate_limited/duplicate/invalid

**4.3 `src/app/actions/messages.ts`** — `markMessageAsRead`: update `contact_messages`, requireAdmin

**Verification:** lint, tsc, build pass; Vitest contact-action adapted; e2e submit → stored → rate-limited → duplicate blocked → admin inbox → mark as read

---

### Phase 5 — Backend: projects CRUD

**5.1 `src/app/actions/projects.ts`** — `createProject`, `updateProject`, `deleteProject`, `toggleProjectVisibility`, all requireAdmin, validation via `validateProject` / `readProjectFields`

**Verification:** lint, tsc, build pass; e2e add/edit/delete/toggle project reflected on homepage

---

### Phase 6 — Frontend integration

**6.1 Repoint forms/actions** to new backend (all already use Server Actions; only the underlying client changes)

**6.2 Remove Supabase imports** — grep `@supabase/supabase-js`, `@supabase/ssr` across `src/` → zero remaining

**Verification:** lint, tsc, build pass; Vitest full suite; Playwright 5/5

---

### Phase 7 — SEO + shared infra

**7.1 `src/app/sitemap.ts`** — `NEXT_PUBLIC_SITE_URL` validation kept

**7.2 Env validation** — missing `DATABASE_URL` or `SESSION_SECRET` throws clear error

**Verification:** lint, tsc, build pass; sitemap/robots/JSON-LD/OpenGraph render

---

### Phase 8+ — New features (on request only)

Blog, analytics, user accounts, etc. — one phase at a time, only when asked. Never add unrequested features.

---

## Critical files to modify (by phase)

| Phase | Files |
|-------|-------|
| P0 | None (audit only; produce dependency map) |
| 1 | None (Oracle VM + PostgreSQL, infra outside repo) |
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
- Supabase remains the backend → replaced by Oracle + PostgreSQL

## Open items before Phase 1 starts

- [ ] ORM choice: `pg` (node-postgres, raw SQL — recommended for simplicity) vs `drizzle-orm`
- [ ] Rate-limit layer: TypeScript service layer (recommended) vs PostgreSQL functions
- [ ] Oracle VM region/account provisioning — user handles; schema/SQL provided by plan

Plan is final. Work begins with P0 audit when ready.