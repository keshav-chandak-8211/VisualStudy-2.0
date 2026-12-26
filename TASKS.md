# TASKS.md
# VisualStudy 2.0 — Development Task Tracker

**Project status:** M12 release preparation in progress; M13 real-provider validation blocked  
**Current milestone:** M13 — Real AI Validation (provider-independent checks verified; live evaluation blocked)  
**Primary development agent:** Antigravity

---

## 1. Task Status Legend

Use these statuses consistently:

- `[ ]` Not started
- `[~]` In progress
- `[x]` Completed and verified
- `[!]` Blocked
- `[?]` Awaiting user approval

**Important:** A task can only be marked `[x]` after its acceptance criteria have been verified.

Do not mark tasks complete based solely on implementation or an agent's claim.

---

## 2. Current Project Status

| Item | Status |
|---|---|
| Product context | Documented |
| Product requirements | Documented |
| Feature specifications | Documented |
| Design guidelines | Documented |
| Architecture proposal | Documented |
| Development roadmap | Documented |
| Agent instructions | Documented |
| Decision register | Documented |
| Actual application implementation | M0–M12 implemented; production release tasks remain incomplete |
| M13 real-provider educational accuracy | Blocked by provider billing; no accuracy claim |
| Initial repository inspection | Completed |

The documentation being complete does not mean the corresponding application features have been implemented.

---

## 3. M0 — Project Foundation

**Objective:** Establish a clean and maintainable development environment.

### Tasks

- [x] Inspect the repository and available project files.
- [x] Read all project documentation.
- [x] Review the proposed technology stack.
- [x] Identify architectural conflicts or missing decisions.
- [x] Present recommended architecture changes.
- [x] Obtain approval for major architectural decisions.
- [x] Initialize the application.
- [x] Configure TypeScript.
- [x] Configure linting and formatting.
- [x] Configure the package manager.
- [x] Establish the source folder structure.
- [x] Configure environment variable handling.
- [x] Configure Git and `.gitignore`.
- [x] Establish automated testing infrastructure.
- [x] Verify development server.
- [x] Verify production build.
- [x] Create initial Git checkpoint.

**Acceptance criteria:**
- [x] Project installs successfully.
- [x] Development server runs.
- [x] Production build succeeds.
- [x] Type checking works.
- [x] Linting works.
- [x] No secrets are committed.
- [x] Documentation reflects the actual project structure.

---

## 4. M1 — Application Shell and Design System

**Objective:** Establish the new VisualStudy interface.

### Tasks

- [x] Explore distinct visual design directions.
- [x] Present design concepts for user approval.
- [x] Establish design tokens.
- [x] Implement typography and spacing.
- [x] Build reusable UI components.
- [x] Build application navigation.
- [x] Build dashboard layout.
- [x] Implement light mode.
- [x] Implement dark mode.
- [x] Implement loading states.
- [x] Implement empty states.
- [x] Implement error states.
- [x] Test responsive behavior.
- [x] Verify UI performance.

**Acceptance criteria:**
- [x] Approved design is implemented.
- [x] Both themes work consistently.
- [x] No major visual inconsistencies.
- [x] Navigation works.
- [x] Components are reusable.
- [x] No unnecessary performance problems.

---

## 5. M2 — Authentication and Cloud Infrastructure

**Objective:** Establish secure cloud persistence.

### Tasks

- [x] Configure Supabase.
- [x] Configure authentication.
- [x] Design the initial database schema.
- [x] Establish the migration strategy.
- [x] Configure Drizzle if approved.
- [x] Configure Row Level Security.
- [x] Configure private storage.
- [x] Implement authenticated database access.
- [x] Implement server-side authorization.
- [x] Test user-data isolation.

**Acceptance criteria:**
- [x] Registration works.
- [x] Login and logout work.
- [x] Database operations persist.
- [x] Storage access is secure.
- [x] User data is isolated.
- [x] Database migrations are reproducible.

---

## 6. M3 — Authentication Flows & Storage

### Tasks

- [x] Implement server-side auth helpers (getCurrentUser, requireAuth).
- [x] Implement registration Server Action with validation.
- [x] Implement login Server Action with validation.
- [x] Implement logout Server Action.
- [x] Implement session persistence via Supabase SSR + middleware cookie refresh.
- [x] Implement protected routes with redirects in Next.js middleware.
- [x] Implement auth pages (login, register) following Spatial Studio design system.
- [x] Implement loading, error, and success states on auth pages.
- [x] Implement private Supabase Storage bucket migration with RLS policies.
- [x] Implement user ownership enforcement for storage access.
- [x] Implement secure upload and signed URL access patterns.
- [x] Implement authenticated database access functions (profiles, workspaces, documents).
- [x] Implement ownership checks in database access functions.
- [x] Add tests for registration, login, logout, auth state, protected routes.
- [x] Add tests for storage ownership and database authorization.
- [x] Run pnpm typecheck, pnpm test, pnpm lint, pnpm build — all must pass.
- [x] Update TASKS.md and SESSION_LOG.md for M3 completion.

**Acceptance criteria:**
- [x] Registration works with validation messages.
- [x] Login and logout work with session persistence.
- [x] Protected routes redirect unauthenticated users to /auth/login.
- [x] Auth pages redirect authenticated users to /workspace.
- [x] Storage RLS policies prevent cross-user access.
- [x] Database access functions enforce ownership.
- [x] Unauthorized operations fail safely.
- [x] Loading, empty, and error states work.
- [x] Database migrations are reproducible.
- [x] No service-role credentials exposed.

---

## 7. M4 — PDF Ingestion and Processing

### Tasks

- [x] Implement PDF upload.
- [x] Validate uploaded files.
- [x] Store original PDFs.
- [x] Implement text extraction.
- [x] Preserve page references.
- [x] Preserve document structure.
- [x] Implement processing jobs.
- [x] Implement processing status tracking.
- [x] Implement failure handling.
- [x] Implement retry behavior.
- [x] Test large PDFs.

**Acceptance criteria:**
- [x] Supported PDFs process successfully.
- [x] Extracted content retains source references.
- [x] Original files remain accessible.
- [x] Retries do not duplicate results.
- [x] Processing failures are understandable.

---

## 8. M5 — Chapter and Educational Intelligence

### Tasks

- [x] Implement chapter detection.
- [x] Implement section detection.
- [x] Implement topic extraction.
- [x] Extract concepts.
- [x] Extract definitions.
- [x] Identify processes.
- [x] Identify classifications.
- [x] Identify comparisons.
- [x] Identify relationships.
- [x] Preserve supporting explanations and examples.
- [x] Associate content with source spans.
- [x] Implement extraction uncertainty reporting.

**Acceptance criteria:**
- [x] Chapter structure is usable.
- [x] Important educational details are preserved.
- [x] CBSE terminology remains accurate.
- [x] Source references are available.
- [x] Uncertain extraction is identified.

---

## 9. M6 — Visual Learning Engine

**Highest-priority product milestone.**

### Tasks

- [x] Define the educational content model.
- [x] Define diagram schemas.
- [x] Implement AI visual planning.
- [x] Implement schema validation.
- [x] Implement visual-type selection.
- [x] Implement deterministic layout engines.
- [x] Implement reusable renderers.
- [x] Implement process diagrams.
- [x] Implement classification diagrams.
- [x] Implement comparison layouts.
- [x] Implement concept maps.
- [x] Implement timelines.
- [x] Implement scientific structures.
- [x] Implement labelled diagrams.
- [x] Implement spatial learning scenes.
- [x] Implement diagram generation.
- [x] Implement regeneration.
- [x] Preserve source references.
- [x] Test complex educational topics.

**Acceptance criteria:**
- [x] Visuals represent correct educational relationships.
- [x] Important information is not silently omitted.
- [x] Appropriate visual representations are selected.
- [x] Layouts are readable.
- [x] Elements do not overlap or clip important content.
- [x] Generated material is editable.
- [x] Source traceability works.

---

## 10. M7 — Diagram Editor

### Tasks

- [x] Implement element selection.
- [x] Implement label editing.
- [x] Implement element movement.
- [x] Implement resizing.
- [x] Implement element creation.
- [x] Implement element deletion.
- [x] Implement connections.
- [x] Implement style editing.
- [x] Implement undo and redo.
- [x] Implement saving.
- [x] Implement version recovery.

**Acceptance criteria:**
- [x] Editing works reliably.
- [x] Changes persist after reload.
- [x] Undo and redo work.
- [x] Educational relationships remain intact.
- [x] Previous versions can be recovered where supported.

---

## 11. M8 — Coverage Verification

### Tasks

- [x] Implement source-content comparison.
- [x] Implement semantic coverage evaluation.
- [x] Implement covered status.
- [x] Implement partially covered status.
- [x] Implement missing status.
- [x] Explain coverage decisions.
- [x] Link findings to source pages.
- [x] Implement rechecking after edits.

**Acceptance criteria:**
- [x] Coverage is not based on keyword matching alone.
- [x] Missing details are identified meaningfully.
- [x] Coverage decisions have supporting evidence.
- [x] Rechecking works after content changes.

---

## 12. M9 — Active Recall

### Tasks

- [x] Implement definition questions.
- [x] Implement concept questions.
- [x] Implement process questions.
- [x] Implement relationship questions.
- [x] Implement diagram reconstruction exercises.
- [x] Implement semantic answer evaluation.
- [x] Identify missing marking points.
- [x] Provide corrective feedback.
- [x] Implement answer retries.
- [x] Store recall attempts.

**Acceptance criteria:**
- [x] Questions reflect source material.
- [x] Valid paraphrasing is accepted.
- [x] Important terminology is preserved.
- [x] Incorrect concepts are identified.
- [x] Feedback is useful.
- [x] Progress persists.

**Pending validation:** Real-provider semantic answer evaluation and real-provider coverage accuracy remain unverified; mock/deterministic evaluation is not production AI validation.

---

## 13. M10 — Progress and Learning Experience

### Tasks

- [x] Implement chapter progress.
- [x] Implement coverage summaries.
- [x] Implement recall progress.
- [x] Implement learning activity tracking.
- [x] Improve navigation between learning features.
- [x] Implement useful revision indicators.
- [x] Evaluate spaced repetition.

**Acceptance criteria:**
- [x] Progress reflects actual activity.
- [x] Information persists.
- [x] Revision indicators are meaningful.
- [x] No misleading progress calculations.

**Note:** Spaced repetition is deferred until recall behavior has real-provider validation and sufficient attempt history.

---

## 14. M11 — Reliability, Security and Performance

### Tasks

- [x] Review authentication security.
- [x] Test Row Level Security.
- [x] Review storage permissions.
- [x] Test processing recovery.
- [x] Test AI provider failures.
- [x] Optimize large diagrams.
- [x] Review bundle size.
- [x] Test dark mode.
- [x] Test light mode.
- [x] Test responsive layouts.
- [x] Review database performance.
- [x] Run end-to-end tests.
- [x] Fix critical accessibility issues.
- [x] Perform regression testing.

**Acceptance criteria:**
- [x] Critical workflows pass.
- [x] No known critical security issues.
- [x] No major data-loss bugs.
- [x] Error recovery works.
- [x] Performance is acceptable.
- [x] Critical automated tests pass.

**Pending validation:** Real-provider coverage accuracy and real-provider semantic answer evaluation remain unverified.

---

## 15. M12 — Release Preparation

### Tasks

- [x] Complete regression testing.
- [x] Review project documentation.
- [ ] Configure production environment.
- [ ] Verify deployment.
- [ ] Test production authentication.
- [x] Test database permissions.
- [x] Test storage permissions.
- [x] Document known limitations.
- [~] Complete final release review.
- [x] Create release Git checkpoint.

**Acceptance criteria:**
- [ ] Production deployment works.
- [x] Core learning workflow works end-to-end in development verification.
- [ ] No unresolved critical bugs.
- [ ] Documentation is current.
- [ ] Known limitations are documented.

---

## 16. Current Agent Instructions

The first agent must:

1. Begin with M0.
2. Inspect the repository and documentation.
3. Review the proposed architecture.
4. Present recommendations before major implementation decisions.
5. Obtain approval where required.
6. Implement incrementally.
7. Update this file continuously.
8. Never mark unverified tasks complete.

Do not begin M1 while M0 has unresolved critical acceptance criteria.

Do not jump to M6 simply because visual generation is the most exciting feature.

---

## 17. Progress Reporting Format

After each meaningful development session, update this file and report:

**Current milestone:**  
**Completed tasks:**  
**Tasks in progress:**  
**Blocked tasks:**  
**Tests executed:**  
**Test results:**  
**Git checkpoint:**  
**Next task:**

Keep progress reports factual and concise.

---

## 18. Final Rule

This file is the live status tracker.

The roadmap defines what should be built. This file records what has actually been built and verified.

Never confuse planned functionality with completed functionality.

---

## 19. M13 — Real AI Validation

**Objective:** Measure real-provider educational accuracy on representative CBSE/NCERT content. Provider-independent tests are engineering evidence only and do not satisfy this milestone.

### Provider-independent verification

- [x] Honor explicit `[page N]` markers in mock extraction references.
- [x] Verify local `jesc106.pdf` extraction and mock concept evidence against the exact source page.
- [x] Verify extracted relationship endpoints, source pages, and persistence mapping to concept UUIDs.
- [x] Verify mock diagram generation retains document, page, and concept references.
- [x] Verify recall questions retain source-page references and deterministic evaluation works.
- [x] Run focused provider-independent M13 tests against the local NCERT chapter.

### Real-provider validation

- [!] Complete real-provider CBSE/NCERT extraction and measure concept/terminology coverage.
- [!] Validate semantic answer evaluation and diagram relationships against reviewed source answers.
- [!] Record measurable real-provider results and failures in `AI_QUALITY_REPORT.md`.

**Blocker:** The approved OpenCode Zen DeepSeek V4 Pro request returned HTTP 402. No further live requests are authorized; no real-provider quality results were obtained.

**Verification:** Focused provider-independent suite passed 36/36 tests, including the actual local NCERT PDF. The complete `pnpm check` result is recorded in the latest `SESSION_LOG.md` entry.

**Next step:** Resume M13 only after provider billing/access is available and the user authorizes another live evaluation. Do not advance to a subsequent milestone before the M13 acceptance criteria are met.