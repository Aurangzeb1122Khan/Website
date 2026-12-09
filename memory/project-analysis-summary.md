---
name: project-analysis-summary
description: Comprehensive analysis of the nexus-web portfolio project
metadata:
  type: project
---

# Project Analysis: nexus-web Portfolio

## Overview

The **nexus-web** is a personal portfolio website for Aurang Zeb, a BS Artificial Intelligence student at Sir Syed CASE Institute of Technology, Islamabad. The project showcases their academic background, skills, achievements, projects, and provides a contact mechanism. It's built with **Next.js 16.4.6** (Turbopack), **React 18/19**, **TypeScript**, and **Tailwind CSS 4**.

The site consists of a public-facing portfolio section and an admin/dashboard section for managing content.

## Architecture

### Public Site (Portfolio)
- **Entry point**: `src/app/page.tsx` — composes all sections
- **Layout**: `src/app/layout.tsx` — root with metadata, theme provider, motion provider
- **Sections**: Navbar, Hero, About, Expertise, Achievements, AcademicRecord, Coursework, Education, Projects, Contact, Footer
- **Animations**: Framer Motion 15 throughout (stagger, reveal, hover-lift patterns)
- **Styling**: Tailwind CSS 4 with design tokens in `src/lib/globals.css`
- **Data**: `src/data/academic.ts` — semesters, courses, education history

### Admin Dashboard
- **Entry**: `src/app/admin/page.tsx` — requires admin authentication
- **Pages**: Messages inbox, Projects manager
- **Auth**: Supabase with role-based access (`isAdmin` checks `app_metadata.role === "admin"`)
- **Actions**: Server actions in `src/app/actions/` (all requireAdmin guarded)

### Key Data Flow
- **Two-client Supabase pattern**:
  - `createSupabaseAuthClient` — reads session cookie, for auth operations
  - `createSupabaseServerClient` — no cookies, RLS through publishable key, for data operations
- **Contact form**: Server action `src/app/actions/contact.ts` → Supabase `contact_messages` table
- **Messages**: Admin-only via `src/app/actions/messages.ts` → `nexus_projects` table with RLS
- **Projects CRUD**: `src/app/actions/projects.ts` → Supabase `nexus_projects` table, all require admin

## Recent Changes (dd5e843 "change the files")

This commit represents significant security/privacy hardening and refactoring:

### Modified Files (12):
- **`src/app/layout.tsx`**: Moved `metadataBase` to env var `NEXT_PUBLIC_SITE_URL`, removed hardcoded author URL, simplified metadata, removed Supabase preconnect links
- **`src/app/page.tsx`**: Minor changes (2 lines)
- **`src/app/actions/messages.ts`**: Added admin requirement (`requireAdmin`) and row-affected checking
- **`src/app/actions/projects.ts`**: Added 94 lines of CRUD operations (create, update, toggle visibility), all require admin
- **`src/app/admin/layout.tsx`**: Minor changes (11 lines)
- **`src/app/admin/messages/page.tsx`**: Added 26 lines
- **`src/app/admin/page.tsx`**: 364 lines changed — major dashboard restructuring
- **`src/app/admin/projects/page.tsx`**: 21 lines changed
- **Public components**: About, AcademicRecord, Achievements, Contact, Coursework, Education, Expertise, Hero, Navbar, Projects — all modified
- **Admin UI**: AddProjectForm, ProjectItemCard — 45 lines changed
- **`src/app/globals.css`**: 9 lines changed

### Purpose
- Moving to environment-based configuration (no hardcoded URLs)
- Removing Supabase preconnect links for privacy
- Streamlining metadata and admin features
- Preparing for environment-based deployment

## Technical Patterns

### Motion/Animation
- **Framer Motion 15** with consistent transition patterns:
  - `spring` type with stiffness 420, damping 34, mass 0.7
  - `AnimatePresence` for enter/exit transitions
  - `Stagger` context from `src/components/motion/Stagger.tsx`
  - `Reveal` on-scroll fade/slide from `src/components/motion/Reveal.tsx`
  - `HoverLift` elevation animation from `src/components/motion/HoverLift.tsx`
- **MotionConfig** with `reducedMotion="user"` preference respect

### Supabase Integration
- **Role-based access**: `isAdmin` checks `app_metadata.role === "admin"` via Supabase
- Users can edit `user_metadata` but NOT `app_metadata`
- All admin actions guarded by `requireAdmin` hook from `src/lib/auth.ts`
- Two-client pattern: auth client (with cookies) vs server client (without cookies)

### Tailwind CSS 4
- Design tokens in `src/lib/globals.css` with light/dark color schemes
- `data-theme="light"` / `data-theme="dark"` class toggle via `ThemeToggle`
- `theme-primary` and `theme-secondary` CSS custom properties
- Responsive design with mobile-first breakpoints

### Progressive Enhancement
- Public site works without JavaScript for basic content
- Suspense fallbacks for data fetching (Projects section)
- Server Actions for form submissions

## Component Summary

| Component | Key Features |
|-----------|-------------|
| **Navbar** | Navigation, theme toggle, external links (LinkedIn, GitHub), mobile menu, Resume download |
| **Hero** | Animated name, current role, currently studying courses, profile photo with depth effect, CTA buttons |
| **Expertise** | Skills tags: Programming, AI & ML, Web Development, Database, Development Tools |
| **Achievements** | Key metrics: CGPA 3.34, degree program, core subjects completed, currently seeking internships |
| **About** | TODO: write first-person AI focus statement |
| **Education** | SSC → ICS → BS AI from `src/data/academic.ts` |
| **Coursework** | Filterable by category with grades, category buttons |
| **Projects** | Supabase-fetched with status tags, Suspense fallback |
| **Contact** | Form with honeypot, validation, success/error states |
| **AdminSidebar** | Admin navigation, logout, mobile/desktop modes, usePathname active state |

## Build Status

✅ **`npm run lint`**: 1 warning (unused 'Mail' import in Navbar.tsx, line 6)
✅ **`npx tsc --noEmit`**: No type errors
✅ **`npm run build`**: Successfully built with Turbopack in 6.2s

## Pending Areas / TODO Items

1. **Unused import**: `Mail` imported in Navbar.tsx line 6 but never used — should remove
2. **About.tsx**: TODO comment to write first-person AI focus statement
3. **Package management**: `package-lock.json` and `package.json` modified in working tree — need to verify if intentional
4. **Build verification**: Build succeeds, but CLAUDE.md requires running lint/tsc/build after every step — all pass

## Security / Privacy Hardening (dd5e843)

The recent commit streamlined the project by:
- Moving `metadataBase` to environment variable
- Removing hardcoded author URLs from metadata
- Removing Supabase preconnect links (privacy concern)
- Adding admin guards to all admin server actions
- Preparing for env-based deployment

## Files Modified Since Initial State

**20 files modified** (1209 insertions, 769 deletions):
- `package-lock.json`, `package.json`
- All public component files
- All admin files
- `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`

**New untracked**:
- `CLAUDE.md` (project instructions)
- `public/documents/` (resume PDF, likely)
- `src/components/admin/AdminSidebar.tsx`
- `src/components/motion/` (Stagger, Reveal, HoverLift)
- `src/config/` (site.ts, etc.)

## Analysis Completed

This analysis documents the complete project architecture, recent changes, technical patterns, build status, and areas needing attention. The user can now decide on next steps.
