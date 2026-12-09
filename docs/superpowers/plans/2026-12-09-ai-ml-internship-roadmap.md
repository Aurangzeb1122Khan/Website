# AI/ML Internship Preparation Roadmap

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Prepare a production-ready portfolio and targeted application strategy for AI/ML internships at top-tier tech companies (Google, Meta, NVIDIA, Microsoft, Anthropic, OpenAI, DeepMind, Apple, Tesla, Amazon).

**Architecture:** A phased approach across 4 tracks — Portfolio Content (filling gaps), Technical Depth (projects/papers), Application Mechanics (tailored materials), and Interview Readiness (ML system design, coding, behavioral). Each track produces independently verifiable deliverables.

**Tech Stack:** Next.js portfolio (this repo), Supabase backend, Tailwind CSS, Framer Motion, TypeScript; application materials in LaTeX/Markdown; interview prep via LeetCode, ML system design resources, and mock interviews.

**Spec:** This plan implements the verification findings from `memory/code-review-summary.md` (4 content gaps) and standard AI/ML internship requirements at top-tier companies.

## Global Constraints

- **Never invent personal data** (CLAUDE.md): All metrics, URLs, social handles, achievements, testimonials, documents, images must be user-supplied. Use `TODO(me):` comments as placeholders.
- **Code quality gates:** Every code change must pass `npm run lint`, `npx tsc --noEmit`, `npm run build` before commit.
- **No new dependencies** unless explicitly requested by user.
- **Small, verifiable steps:** Each task ends with an independently testable deliverable.
- **Evidence before claims:** Verification-before-completion skill applies to all completion assertions.

## Review Focus

| Input / Condition | Expected Behavior |
|-------------------|-------------------|
| Portfolio viewed on mobile (375px) | No horizontal overflow, all text readable, navigation accessible |
| Recruiter views portfolio with JS disabled | Core content (About, Projects, Education, Contact) renders via SSR |
| Contact form submitted by bot | Honeypot catches it; generic success message shown; nothing sent to Supabase |
| Theme toggle clicked rapidly | No hydration mismatch; theme persists across reloads |
| Admin routes accessed by non-admin | Redirected to 404; no admin UI leaked in source |

---

### Task 1: Fill Portfolio Content Gaps (Verification Findings)

**Files:**
- Modify: `src/components/public/About.tsx:16` (first-person AI narrative)
- Modify: `src/components/public/About.tsx:31` (photo/screenshot)
- Modify: `src/components/public/Projects.tsx:44` (screenshots, GitHub links, demo URLs per project)
- Modify: `src/components/public/Education.tsx:55` (photo/screenshot)

**Interfaces:**
- Consumes: User-supplied content (narrative, images, links)
- Produces: Complete portfolio sections ready for recruiter review

- [ ] **Step 1: Write first-person AI motivation narrative (2-3 sentences)**
  - Replace `TODO(me): Write 2-3 sentences in first person about why you study AI` at line 16
  - Content: Personal, specific, connects background to AI/ML interest

- [ ] **Step 2: Add About section photo/screenshot**
  - Replace `TODO(me): Add real photo or screenshot` at line 31
  - Format: `/images/about-photo.webp` (WebP, ≤200KB, 400x400 recommended)

- [ ] **Step 3: Add project assets for each project**
  - Replace `TODO(me): Add real screenshots, GitHub source links, and live demo URLs` at line 44
  - Per project: screenshot (`/images/projects/<slug>.webp`), GitHub URL, live demo URL (or `null`)

- [ ] **Step 4: Add Education section photo/screenshot**
  - Replace `TODO(me): Add real photo or screenshot` at line 55
  - Format: `/images/education-photo.webp` (WebP, ≤200KB)

- [ ] **Step 5: Verify all content renders correctly**
  - Run: `npm run dev` → check `/` page visually
  - Run: `npm run lint && npx tsc --noEmit && npm run build`
  - Expected: Clean build, no missing images, all links work

---

### Task 2: Add AI/ML-Specific Project Showcase

**Files:**
- Create: `src/data/ai-projects.ts` (structured project data for AI/ML work)
- Modify: `src/components/public/Projects.tsx` (add AI/ML filter/category)
- Create: `src/components/public/AIProjectCard.tsx` (specialized card with metrics)

**Interfaces:**
- Consumes: `src/data/ai-projects.ts` exports `aiProjects: AIProject[]`
- Produces: AI/ML project section with technical depth signals (datasets, models, metrics, papers)

- [ ] **Step 1: Define AIProject type and sample data structure**
  ```typescript
  // src/data/ai-projects.ts
  export interface AIProject {
    slug: string;
    title: string;
    description: string;
    role: string; // "Lead" | "Contributor" | "Researcher"
    techniques: string[]; // ["Transformer", "LoRA", "RAG", "RLHF"]
    frameworks: string[]; // ["PyTorch", "JAX", "TensorFlow", "HuggingFace"]
    datasets: string[]; // ["ImageNet", "C4", "Custom"]
    metrics: { name: string; value: string }[]; // [{name: "F1", value: "0.92"}, ...]
    paperUrl?: string;
    githubUrl?: string;
    demoUrl?: string;
    screenshot: string;
    featured: boolean;
  }
  ```

- [ ] **Step 2: Create AIProjectCard component with metric badges**
  - Displays: technique tags, framework icons, metric pills, paper/github/demo links
  - Uses existing `nexus-card`, `site-tag` classes
  - Accessible: proper heading hierarchy, link announcements

- [ ] **Step 3: Integrate AI projects into Projects.tsx with category filter**
  - Add "AI/ML" filter tab alongside existing categories
  - Featured AI projects appear first in Stagger grid

- [ ] **Step 4: Verify build and visual rendering**
  - Run: `npm run lint && npx tsc --noEmit && npm run build`
  - Check: AI project cards display metrics, links open correctly

---

### Task 3: Tailored Application Materials (Per Company)

**Files:**
- Create: `docs/applications/<company>/cover-letter.md` (one per target company)
- Create: `docs/applications/<company>/resume-tailored.md` (one per target company)
- Create: `docs/applications/tracker.csv` (application tracker)

**Interfaces:**
- Consumes: Portfolio projects, user's background, company-specific requirements
- Produces: Ready-to-submit application packages for 10+ target companies

- [ ] **Step 1: Research and list 10 target companies with AI/ML internship programs**
  - Google (AI Residency, ML Intern), Meta (AI Research Intern), NVIDIA (DL Intern)
  - Microsoft (AI Intern), Anthropic (Research Intern), OpenAI (Research Intern)
  - DeepMind (Research Intern), Apple (ML Intern), Tesla (AI Intern), Amazon (ML Intern)

- [ ] **Step 2: Create master resume in Markdown with all experience, projects, skills**
  - Sections: Education, Research, Projects, Publications, Skills, Leadership
  - Quantified impact wherever possible (user supplies numbers)

- [ ] **Step 3: For each company, create tailored cover letter (250-350 words)**
  - Hook: Specific paper/project from that company that resonates
  - Bridge: Your project/skill that maps to their work
  - Ask: Express interest in specific team/research area
  - Use `TODO(me):` for company-specific details user must supply

- [ ] **Step 4: For each company, create tailored resume variant**
  - Reorder projects to match company's tech stack/focus
  - Highlight keywords from job description
  - Keep to 1 page

- [ ] **Step 5: Set up application tracker**
  - Columns: Company, Role, Deadline, Status, Referral, Submitted Date, Response Date, Notes

---

### Task 4: Technical Interview Preparation — ML System Design

**Files:**
- Create: `docs/interview-prep/ml-system-design/` (directory of design docs)
- Create: `docs/interview-prep/ml-system-design/README.md` (study plan)

**Interfaces:**
- Consumes: Standard ML system design patterns (feature stores, training pipelines, serving, monitoring)
- Produces: 8 completed design docs + ability to whiteboard any ML system in 45 min

- [ ] **Step 1: Study core ML system design patterns** (1 week)
  - Feature stores, data pipelines, model training, model serving (batch/real-time)
  - Monitoring: drift detection, A/B testing, canary deployments
  - Scaling: distributed training, model parallelism, inference optimization

- [ ] **Step 2: Complete 8 canonical ML system designs** (2 weeks, 1 per 2 days)
  - Recommendation system (YouTube/TikTok style)
  - Search ranking (Google/Amazon style)
  - Ad click prediction (Meta/Google style)
  - LLM serving (ChatGPT/Claude style)
  - Fraud detection (Stripe/PayPal style)
  - Content moderation (Meta/YouTube style)
  - Autonomous driving perception (Tesla/Waymo style)
  - Drug discovery / protein folding (DeepMind style)

- [ ] **Step 3: For each, produce a 1-page design doc with:**
  - Problem statement & constraints
  - Data sources & features
  - Model architecture & training approach
  - Serving architecture (latency/throughput targets)
  - Evaluation & monitoring
  - Scaling considerations
  - Trade-offs & alternatives

- [ ] **Step 4: Practice whiteboarding with timer (45 min) — 3 mock sessions**
  - Record yourself; review for clarity, structure, handling follow-ups

---

### Task 5: Technical Interview Preparation — Coding (LeetCode)

**Files:**
- Create: `docs/interview-prep/leetcode/` (solutions organized by pattern)
- Create: `docs/interview-prep/leetcode/progress.csv` (tracking)

**Interfaces:**
- Consumes: LeetCode patterns relevant to ML infra (arrays, heaps, graphs, DP, design)
- Produces: 150+ solved problems, pattern recognition, clean implementations

- [ ] **Step 1: Complete NeetCode 150 / Blind 75** (baseline)
  - Focus: Arrays/Hashing, Two Pointers, Sliding Window, Stack, Heap, Graphs (BFS/DFS), DP, Binary Search, Trees, Tries

- [ ] **Step 2: Add ML-relevant patterns** (50 problems)
  - Top-K / Heap problems (beam search, priority sampling)
  - Prefix sums / difference arrays (attention masks, positional encoding)
  - Graph algorithms (knowledge graphs, neural architecture search)
  - String algorithms (tokenization, BPE)
  - System design coding (LRU cache, rate limiter, consistent hashing)

- [ ] **Step 3: Implement clean solutions in Python with type hints**
  - File per problem: `problem-name.py` with `Solution` class, docstring, complexity analysis

- [ ] **Step 4: Timed mocks — 3 sessions of 90 min (3 problems each)**
  - Simulate interview: clarify → approach → code → test → optimize

---

### Task 6: Technical Interview Preparation — ML Fundamentals & Research

**Files:**
- Create: `docs/interview-prep/ml-fundamentals/` (cheat sheets, derivations)
- Create: `docs/interview-prep/research-depth/` (paper summaries)

**Interfaces:**
- Consumes: Standard ML theory (optimization, generalization, architectures)
- Produces: Ability to derive key equations, explain papers, discuss research direction

- [ ] **Step 1: Create cheat sheets for core topics** (1 page each)
  - Backprop derivation, gradient descent variants, learning rate schedules
  - Transformer architecture (attention math, RoPE, FlashAttention)
  - Regularization: dropout, weight decay, label smoothing, mixup
  - Normalization: BatchNorm, LayerNorm, RMSNorm, GroupNorm
  - Initialization: Xavier, Kaiming, DeepNorm
  - Optimization: Adam/AdamW, Lion, Shampoo, Muon

- [ ] **Step 2: Summarize 10 key papers with "interview lens"**
  - For each: Problem, Key Insight, Architecture, Results, Limitations, Follow-up ideas
  - Priority: Attention Is All You Need, BERT, GPT-2/3, LoRA, RLHF, FlashAttention, Mixture of Experts, Chinchilla Scaling Laws, Diffusion Models, RAG

- [ ] **Step 3: Prepare 3 "research taste" talking points**
  - Your take on: scaling vs. efficiency, open vs. closed, evaluation gaps, next paradigm

---

### Task 7: Behavioral & Culture Interview Preparation

**Files:**
- Create: `docs/interview-prep/behavioral/` (STAR stories, company values mapping)

**Interfaces:**
- Consumes: User's actual experiences (leadership, conflict, failure, ambiguity, mentorship)
- Produces: 10 polished STAR stories mapped to each target company's values

- [ ] **Step 1: Write 10 STAR stories covering:** Lead, Conflict, Failure, Ambiguity, Mentorship, Initiative, Technical Disagreement, Prioritization, Learning, Impact
  - Use `TODO(me):` for user to fill in specific situations

- [ ] **Step 2: Map stories to each company's stated values/principles**
  - Google: "Focus on the user", "Think big", "Be bold"
  - Meta: "Move fast", "Build together", "Focus on impact"
  - NVIDIA: "Innovate", "One team", "Intellectual honesty"
  - etc.

- [ ] **Step 3: Practice with mock behavioral interviews (3 sessions)**
  - Record, review for: specificity, ownership language, reflection depth

---

### Task 8: Referral Network & Outreach Strategy

**Files:**
- Create: `docs/applications/referral-tracker.csv`
- Create: `docs/applications/outreach-templates/` (LinkedIn, email, cold)

**Interfaces:**
- Consumes: LinkedIn network, alumni database, conference contacts
- Produces: 20+ warm connections, 5+ referral submissions

- [ ] **Step 1: Identify 50 target contacts** (alumni, researchers, engineers at target companies)
  - Filter: Same university, same research area, mutual connections

- [ ] **Step 2: Create outreach templates** (3 variants: alumni, researcher, engineer)
  - Short (50 words), specific ask (15-min chat), value acknowledgment

- [ ] **Step 3: Execute outreach campaign** (2 weeks, 5-10/day)
  - Track in referral-tracker: Contact, Company, Connection, Sent Date, Response, Call Scheduled, Referral Submitted

- [ ] **Step 4: Conduct informational interviews** (aim for 10)
  - Prepare 5 questions per person about team, culture, interview process, advice

---

### Task 9: Application Submission & Tracking

**Files:**
- Modify: `docs/applications/tracker.csv` (live tracker)

**Interfaces:**
- Consumes: Tailored materials from Task 3, referral submissions from Task 8
- Produces: Submitted applications with confirmation, interview invitations

- [ ] **Step 1: Submit applications in waves** (by deadline clusters)
  - Wave 1: Early deadline (Oct-Nov) — Google, Meta, NVIDIA
  - Wave 2: Standard deadline (Dec-Jan) — Microsoft, Anthropic, OpenAI, DeepMind
  - Wave 3: Rolling/late (Feb-Mar) — Apple, Tesla, Amazon, startups

- [ ] **Step 2: Track every submission** with confirmation email/screenshot
  - Update tracker: Status → "Submitted", add confirmation ID

- [ ] **Step 3: Follow up on referrals** (1 week after submission)
  - Confirm referral was processed; ask referrer for internal status if possible

---

### Task 10: Interview Execution & Offer Management

**Files:**
- Modify: `docs/applications/tracker.csv` (interview stages)

**Interfaces:**
- Consumes: Interview invitations, preparation from Tasks 4-7
- Produces: Interview performance, offer letters, negotiated terms

- [ ] **Step 1: Schedule interviews with 2-day buffer for prep**
  - Block 4 hours before each: review company-specific materials, mock

- [ ] **Step 2: Execute interviews** (technical + behavioral)
  - Post-interview: Write 5-minute retrospective (what went well, what to improve)

- [ ] **Step 3: Manage offer timeline**
  - Communicate deadlines; request extensions if needed
  - Compare: team fit, research freedom, mentorship, compensation, location, visa

- [ ] **Step 4: Negotiate and accept** (if multiple offers)
  - Leverage competing offers professionally; clarify start date, team placement

---

## Execution Handoff

**Plan complete and saved to `docs/superpowers/plans/2026-12-09-ai-ml-internship-roadmap.md`. Please review the plan. Which execution approach would you prefer?**

- **Subagent-driven** - A fresh subagent implements each task and a fresh reviewer checks it before the next one starts, then a whole-branch review at the end. Most thorough; costs a fresh context per task and per review.
- **Native** - I implement every task myself in this session, the way this harness runs work, then one fresh reviewer on the most capable model checks the whole branch. Cheapest and fastest; no independent review until the end. Runs well with a mid-tier session model, since the plan carries the design.

**For this plan I recommend Subagent-driven, because the 10 tasks have independent deliverables (portfolio content, application materials, interview prep tracks) that can be verified separately, and a mistake in application materials sent to recruiters cannot be easily rolled back. Does the plan capture what you want, and which approach should we use?**