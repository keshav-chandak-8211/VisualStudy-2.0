# DECISIONS.md
# VisualStudy 2.0 — Decision Register

**Status:** Active  
**Purpose:** Maintain a single source of truth for important product, architecture, and development decisions.

---

## 1. How to Use This File

Every significant decision should be recorded here.

Each decision must have one of these statuses:

- **Approved:** Explicitly accepted by the user.
- **Proposed:** Suggested but not yet approved.
- **Rejected:** Considered and deliberately not selected.
- **Superseded:** Previously approved but replaced by a newer decision.

Agents must not treat proposed decisions as approved.

When a decision changes:
1. Preserve the previous decision.
2. Mark it as superseded or rejected.
3. Record the replacement.
4. Explain why it changed.

Do not record trivial implementation details.

## 2. Product Decisions

### D-001 — Clean-slate VisualStudy 2.0

**Status:** Approved

VisualStudy 2.0 will be developed as a fresh implementation.

The old VisualStudy 1.0 implementation and its UI are not to be reused.

Product knowledge, lessons, and requirements from VisualStudy 1.0 should be retained.

### D-002 — Core Product Identity

**Status:** Approved

VisualStudy is an AI-powered visual learning platform, not a generic PDF summarizer or chatbot.

Its defining feature is transforming educational material into memorable, visually structured learning experiences.

### D-003 — Educational Accuracy

**Status:** Approved

Generated learning material must preserve important explanations, CBSE terminology, examinable details, facts, and relationships.

Visual simplification must never silently remove important educational information.

### D-004 — Visual Learning Comes First

**Status:** Approved

Visual learning is a central product capability, not an optional decorative feature.

The system must support multiple meaningful visual representations rather than forcing everything into generic flowcharts.

### D-005 — Initial Audience

**Status:** Approved

The initial target audience is students studying CBSE material.

Science is the initial subject focus.

The architecture should allow expansion to other subjects and educational boards.

### D-006 — New Visual Identity

**Status:** Approved

The entire VisualStudy 2.0 interface and visual identity must be created from scratch.

No old UI layouts or styling should be carried over automatically.

### D-007 — Editing Is Essential

**Status:** Approved

Generated visual learning materials must be editable.

The product must not treat generated diagrams as permanently fixed images.

### D-008 — Coverage Verification

**Status:** Approved

VisualStudy must provide a way to identify whether important source content is covered, partially covered, or missing.

Coverage should be based on educational meaning, not simple keyword matching.

### D-009 — Active Recall

**Status:** Approved

The platform should include active recall with meaningful answer evaluation and educational feedback.

---

## 3. Infrastructure and Architecture Decisions

### D-010 — Cloud-First Architecture

**Status:** Approved

Cloud infrastructure is the primary persistence layer.

Supabase PostgreSQL is the proposed primary database, and Supabase Storage is the proposed document and asset storage system.

Local IndexedDB/Dexie storage is intended for caching and supported offline functionality.

### D-011 — Modular Monolith First

**Status:** Approved

Begin with a modular monolith.

Do not introduce microservices without a demonstrated technical requirement.

### D-012 — Replaceable AI Providers

**Status:** Approved

The application must not depend permanently on a single AI provider or model.

AI provider integrations must be isolated behind a common service layer.

### D-013 — NVIDIA Nemotron Experimentation

**Status:** Approved

The user has an NVIDIA Build API key and intends to experiment with Nemotron models.

Nemotron is an experimentation target, not a permanent architectural dependency.

Compatibility and API capabilities must be verified.

### D-014 — Sequential Coding Agents

**Status:** Approved

Coding agents should work sequentially by default.

The planned development arrangement is:

- Antigravity for initial development.
- Codex when available again.
- Cline for optional targeted tasks and experiments.

Do not allow multiple agents to modify the same working tree simultaneously.

### D-015 — Supervised Development

**Status:** Approved

Agents should independently handle routine development, testing, debugging, and documentation.

User approval is required for major architectural changes, significant dependencies, destructive operations, important database changes, and production deployment.

### D-016 — Git Checkpoints

**Status:** Approved

Create Git checkpoints after meaningful milestones and stable features.

The repository and Git history are the source of truth for development progress.

---

## 4. Technology Decisions

| Decision | Choice | Status |
|---|---|---|
| Frontend | Next.js App Router (16.x) | Approved |
| Language | TypeScript (strict) | Approved |
| Styling | Tailwind CSS (v4) | Approved |
| UI components | shadcn/ui | Approved (M1) |
| Database | Supabase PostgreSQL | Approved |
| Authentication | Supabase Auth | Approved |
| File storage | Supabase Storage | Approved |
| DB Client & Migrations | Supabase JS/SSR + Supabase SQL migrations + RLS | Approved |
| ORM | Drizzle ORM | Deferred (reevaluate only if justified) |
| AI integration | Provider-agnostic `AIProvider` + Zod + Mock | Approved |
| PDF extraction | Resumable, idempotent server pipeline | Approved (M4 implementation) |
| Diagram editing | React Flow where appropriate | Deferred (M6/M7) |
| Local storage | Dexie / IndexedDB | Deferred (M7+) |
| Validation | Zod | Approved |
| Unit & component testing | Vitest + React Testing Library | Approved |
| E2E testing | Playwright | Deferred (M1/M2+) |
| Package manager | pnpm (`12.30.x`) | Approved |
| Deployment | Vercel | Proposed (subject to validation) |

---

## 5. Historical Context

### D-017 — VisualStudy 1.0 Lessons

**Status:** Approved

VisualStudy 1.0 provided useful product-learning experience.

Known lessons include:

- UI consistency requires deliberate design-system planning.
- Dark mode must be tested as a first-class experience.
- Performance must be considered throughout development.
- AI provider integration must be verified rather than assumed.
- Generated educational slides must preserve important explanations.
- Visuals should be memorable and meaningful, not merely decorative.
- Feature completion must be verified through actual workflows.

VisualStudy 1.0 milestones M5 and M6 were confirmed complete on December 15, 2026.

This historical milestone status does not determine the implementation status of VisualStudy 2.0.

---

### D-018 — M0 Core Stack & Package Manager

**Status:** Approved  
**Date:** 2026-12-18

**Context:**  
M0 requires establishing a verified, maintainable foundation compatible with Node.js v26.15.0 without premature dependencies.

**Decision:**  
Use Next.js App Router (16.x), TypeScript (strict), Tailwind CSS v4, Zod, Vitest, React Testing Library, ESLint, Prettier, and `pnpm` as the package manager. Defer `React Flow`, `Dexie`, and `Playwright` until their respective milestones.

**Alternatives:**  
Using `npm` instead of `pnpm`, or installing all proposed M6–M11 libraries upfront.

**Reasoning:**  
Keeps the initial bundle and dependency surface minimal while establishing strict typing, linting, formatting, and automated testing from M0.

**Consequences:**  
`shadcn/ui` will be added in M1, and `Playwright`, `React Flow`, and `Dexie` will be added only when their milestones begin.

---

### D-019 — Defer Drizzle ORM in Favor of Supabase SSR + SQL Migrations + RLS

**Status:** Approved  
**Date:** 2026-12-18

**Context:**  
Using Drizzle ORM alongside Supabase Auth and Supabase RLS introduces a risk of bypassing RLS via direct `DATABASE_URL` connections and maintaining two competing migration systems.

**Decision:**  
Defer Drizzle ORM. Use Supabase PostgreSQL, Supabase Auth, Supabase Storage, the Supabase JavaScript/SSR client, Supabase SQL migrations, and proper Row Level Security policies behind a clean server-side data-access layer. Reevaluate Drizzle only if a concrete requirement justifies it.

**Alternatives:**  
Adopting Drizzle ORM immediately alongside Supabase.

**Reasoning:**  
Single migration source of truth and native RLS enforcement without duplicating authorization logic or risking RLS bypasses.

**Consequences:**  
All database schema changes and RLS policies will be managed through Supabase SQL migrations starting in M2.

---

### D-020 — Provider-Agnostic AI & Resumable PDF Pipeline

**Status:** Approved  
**Date:** 2026-12-18

**Context:**  
NVIDIA Build / Nemotron models must be supported alongside replaceable providers, and full CBSE textbooks cannot be processed inside a single synchronous serverless request.

**Decision:**  
Build a provider-agnostic AI layer with Zod-validated structured outputs, controlled retries, NVIDIA Build/Nemotron support, and a mock AI provider. Design M4 PDF processing as a resumable, idempotent pipeline rather than one long-running API request.

**Alternatives:**  
Coupling directly to Vercel AI SDK `generateObject` or running full-book PDF+AI processing in a single endpoint.

**Reasoning:**  
Prevents runtime failures on models with varying structured-output support and avoids serverless timeouts and duplicate job side effects.

**Consequences:**  
M4 and M5 will implement stage-based job tracking and schema-validated AI adapters.

---

### D-021 — Official Visual Direction: Spatial Studio (Direction B)

**Status:** Approved  
**Date:** 2026-12-18

**Context:**  
M1 requires selecting a cohesive, completely new visual identity from the explored prototypes before building the application shell and design system.

**Decision:**  
Adopt **Direction B — Spatial Studio** as the official visual direction for VisualStudy 2.0:
- Precision canvas-first layout with dot-grid diagram canvas.
- Compact left command rail (`56px` on desktop, responsive on narrow viewports).
- Collapsible right-hand inspector drawer for Source Trace, textbook explanations, and Coverage.
- Crisp neutral surfaces with cobalt accent and accessible light/dark semantic tokens.
- Minimal animations and zero decorative gradients or glassmorphism.

**Alternatives:**  
Direction A (Editorial Notebook) and Direction C (Modular Study Deck).

**Reasoning:**  
Maximizes canvas space for visual learning and future diagram editing while keeping textbook explanations, source references, and coverage one click away.

**Consequences:**  
M1 design tokens, reusable UI components, and the application shell will implement Spatial Studio across both light and dark themes.

### D-022 — Cloud-backed M7 Diagram Persistence

**Status:** Approved
**Date:** 2026-12-25

**Context:**  
M7 requires edited diagrams and previous versions to persist after reload.

**Decision:**  
Use Supabase tables for the current diagram and immutable diagram versions, with RLS scoped to `auth.uid()`. Store editable diagram JSON as validated Zod-compatible JSON and expose save/version routes through server-side authenticated handlers.

**Alternatives:**  
Browser-only localStorage persistence or no persistence.

**Reasoning:**  
Cloud persistence preserves the same user-specific data model as the rest of VisualStudy and allows version recovery without competing local state.

**Consequences:**  
Migration `000005_diagram_editor.sql` must be applied to the target Supabase environment before live save/recovery is available. Automated tests cover the editor and migration structure, while live persistence remains environment-dependent.

### D-023 — Persistent Auditable Coverage Reports

**Status:** Approved
**Date:** 2026-12-25

**Context:**  
M8 coverage decisions must survive reload, include source evidence, and become invalid after diagram edits.

**Decision:**  
Store coverage reports and findings in Supabase with RLS, report and diagram version references, timestamps, stale flags, source page references, missing details, and element evidence. Mark reports stale when their diagram receives a saved version, and create a new report version on recheck.

**Alternatives:**  
Browser-only coverage state or keyword-only concept matching.

**Reasoning:**  
Supabase persistence matches the M7 cloud-backed editor architecture. Auditable semantic scoring preserves evidence and avoids presenting a coverage result as current after edits.

**Consequences:**  
Migration `000006_coverage_verification.sql` must be applied to the target Supabase environment. Live coverage persistence requires a saved diagram associated with a source document.

---

## 6. Decision-Making Rules

When considering a new decision:

1. Identify the actual problem.
2. Check whether an existing approved decision already addresses it.
3. Compare reasonable alternatives.
4. Evaluate complexity, maintenance, performance, and cost.
5. Recommend the simplest suitable option.
6. Request approval when required.
7. Record the final decision here.

Do not reopen approved decisions without a concrete reason.

Do not silently change the product's core identity.

---

## 7. Decision Log Template

Use this format for future entries:

### D-XXX — Decision Title

**Status:** Proposed / Approved / Rejected / Superseded  
**Date:** YYYY-MM-DD

**Context:**  
What problem or requirement led to this decision?

**Decision:**  
What was selected?

**Alternatives:**  
What other approaches were considered?

**Reasoning:**  
Why was this approach selected?

**Consequences:**  
What does this decision mean for the product and implementation?

---

## 8. Final Rule

Approved decisions represent the current direction of VisualStudy 2.0.

Proposals remain open for review.

Agents must preserve the distinction and must never fabricate user approval.

**The purpose of this file is consistency, not bureaucracy.**