# ROADMAP.md
# VisualStudy 2.0 — Development Roadmap

**Status:** Proposed  
**Development approach:** Sequential, milestone-based  
**Initial development agent:** Antigravity  
**Future development agents:** Codex and Cline, as needed

---

## 1. Roadmap Principles

Development must follow these principles:

1. Build the foundation before advanced features.
2. Complete and verify one milestone before moving to the next.
3. Prioritize educational usefulness over decorative features.
4. Avoid implementing features that depend on unfinished foundations.
5. Keep the application usable throughout development.
6. Document important architectural decisions.
7. Create Git checkpoints after meaningful milestones.
8. Never mark a feature complete just because its UI exists.
9. Keep future development agents able to continue without rediscovering the entire project.

### Development autonomy

The coding agent should independently handle routine implementation, testing, debugging, and documentation.

The user should approve:
- Major architectural changes.
- Significant new dependencies.
- Important database design changes.
- Destructive operations.
- Production deployment and data changes.

Do not request approval for every small implementation decision.

---

## 2. Milestone Overview

| Milestone | Name | Priority |
|---|---|---|
| M0 | Project Foundation | Critical |
| M1 | Application Shell and Design System | Critical |
| M2 | Authentication and Cloud Infrastructure | Critical |
| M3 | Workspace and Document Management | High |
| M4 | PDF Ingestion and Processing | Critical |
| M5 | Chapter and Educational Intelligence | Critical |
| M6 | Visual Learning Engine | Highest |
| M7 | Diagram Editor | High |
| M8 | Coverage Verification | High |
| M9 | Active Recall | High |
| M10 | Progress and Learning Experience | Medium |
| M11 | Reliability, Security and Performance | Critical |
| M12 | Release Preparation | Critical |
| M13 | Real AI Validation | Critical validation gate |

These milestones represent the proposed sequence, not fixed deadlines.

Do not sacrifice quality to meet arbitrary time estimates.

---

## 3. Detailed Milestones

### M0 — Project Foundation

**Objective:** Establish a clean, maintainable development environment.

Tasks:
- Initialize the repository.
- Configure the selected framework.
- Configure TypeScript and linting.
- Establish the project folder structure.
- Configure environment variables.
- Set up Git and `.gitignore`.
- Add basic testing infrastructure.
- Create initial project documentation.
- Verify the development server and production build.

Completion criteria:
- Clean installation works.
- Development server starts successfully.
- Production build succeeds.
- Type checking and linting work.
- No secrets are committed.
- Initial Git checkpoint exists.

### M1 — Application Shell and Design System

**Objective:** Establish the new VisualStudy identity and application structure.

Tasks:
- Explore distinct design directions.
- Present visual prototypes for approval.
- Implement the approved design system.
- Create responsive navigation.
- Build dashboard shell.
- Implement light and dark themes.
- Establish typography, spacing, colors, and reusable components.
- Add loading, empty, and error states.

Completion criteria:
- The new interface is visually consistent.
- Light and dark modes both work.
- Components use centralized design tokens.
- Navigation works.
- No major layout inconsistencies.
- Performance remains acceptable.

Do not recreate VisualStudy 1.0's interface.

### M2 — Authentication and Cloud Infrastructure

**Objective:** Establish secure cloud persistence.

Tasks:
- Configure Supabase.
- Implement authentication.
- Establish the database schema.
- Configure migrations.
- Implement Row Level Security.
- Configure private file storage.
- Establish typed database access.
- Implement authenticated server-side operations.

Completion criteria:
- Users can register, sign in, and sign out.
- Database operations work.
- User data is properly isolated.
- Storage permissions are verified.
- Important data persists after reload.
- Database changes are documented.

### M3 — Workspace and Document Management

**Objective:** Allow users to organize their learning material.

Tasks:
- Create workspaces.
- List and open workspaces.
- Rename and delete workspaces.
- Display documents within workspaces.
- Implement document metadata.
- Implement upload interface.
- Add document status indicators.

Completion criteria:
- Workspace operations persist.
- Documents are associated with the correct workspace.
- Unauthorized access is prevented.
- Empty and error states work.

### M4 — PDF Ingestion and Processing

**Objective:** Reliably transform uploaded PDFs into structured source content.

Tasks:
- Implement PDF upload.
- Validate files.
- Store original documents.
- Extract text and page information.
- Preserve document order.
- Identify headings and paragraphs.
- Implement processing jobs.
- Track processing status.
- Add retry and failure handling.

Completion criteria:
- Supported PDFs process successfully.
- Extracted text retains page references.
- Processing failures are understandable.
- Retries do not create duplicate results.
- Original PDFs remain accessible.
- Large documents do not freeze the application.

OCR is a later enhancement unless testing demonstrates that it is essential for the initial release.

### M5 — Chapter and Educational Intelligence

**Objective:** Convert extracted content into structured educational knowledge.

Tasks:
- Detect chapters.
- Identify sections and subsections.
- Extract topics.
- Identify concepts and definitions.
- Identify processes and classifications.
- Identify comparisons and relationships.
- Preserve examples and supporting explanations.
- Associate extracted information with source spans.
- Allow correction of incorrect chapter boundaries.

Completion criteria:
- Chapter structure is usable.
- Important educational details are preserved.
- Concepts have source references.
- Uncertain extraction is identified.
- The system does not silently discard relevant information.

### M6 — Visual Learning Engine

**Objective:** Build VisualStudy's defining feature.

This is the highest-priority product milestone.

Tasks:
- Design the structured learning-content model.
- Build the visual learning planner.
- Define versioned diagram schemas.
- Implement output validation.
- Implement visual-type selection.
- Build deterministic layout engines.
- Build reusable visual renderers.
- Implement generation and regeneration.
- Preserve source references.
- Handle large and complex concepts.

Initial visual types:
- Processes.
- Classifications.
- Comparisons.
- Concept maps.
- Timelines.
- Scientific structures.
- Labelled diagrams.
- Spatial learning scenes.

Completion criteria:
- Visuals represent actual educational relationships.
- Important details are not silently removed.
- CBSE terminology is preserved.
- Visual types match the educational purpose.
- Layouts do not overlap or clip important content.
- Source references remain accessible.
- Generated materials are understandable without reading a long AI explanation.

A generic flowchart generator does not satisfy this milestone.

### M7 — Diagram Editor

**Objective:** Make generated learning materials editable.

Tasks:
- Select elements.
- Edit labels.
- Move and resize elements.
- Add and delete elements.
- Create and remove connections.
- Modify visual styles.
- Implement undo and redo.
- Save changes.
- Recover previous versions.

Completion criteria:
- Editing works reliably.
- Changes persist after reload.
- Undo and redo work.
- Educational relationships remain intact.
- Previous versions can be recovered where supported.

### M8 — Coverage Verification

**Objective:** Verify that generated learning material covers the source chapter.

Tasks:
- Build source-to-learning-material comparison.
- Implement semantic coverage evaluation.
- Identify missing details.
- Identify partially covered concepts.
- Identify fully covered concepts.
- Provide explanations for coverage decisions.
- Link findings to source pages.
- Recalculate affected reports after edits.

Completion criteria:
- Coverage is not based on keyword matching alone.
- Missing content is identified meaningfully.
- Decisions have supporting evidence.
- Edited material can be rechecked.
- Students can navigate to relevant source content.

### M9 — Active Recall

**Objective:** Help students retrieve and apply what they learned.

Tasks:
- Generate definition questions.
- Generate concept questions.
- Generate process questions.
- Generate relationship questions.
- Add diagram reconstruction exercises.
- Implement answer evaluation.
- Identify missing marking points.
- Provide corrective feedback.
- Support retries.
- Store recall attempts.

Completion criteria:
- Questions reflect source material.
- Valid paraphrasing is accepted.
- Important terminology is preserved.
- Incorrect concepts are identified.
- Feedback is educationally useful.
- Progress persists.

### M10 — Progress and Learning Experience

**Objective:** Connect the learning tools into a coherent student experience.

Tasks:
- Show chapter progress.
- Track coverage status.
- Track recall attempts.
- Display learning activity.
- Add useful progress summaries.
- Improve navigation between visuals, coverage, and recall.
- Introduce spaced repetition only after basic recall works reliably.

Completion criteria:
- Progress reflects actual user activity.
- Information remains consistent after reload.
- Students can understand what needs further revision.
- No misleading progress indicators.

### M11 — Reliability, Security and Performance

**Objective:** Prepare the application for real-world usage.

Tasks:
- Review authorization.
- Test Row Level Security.
- Review file access policies.
- Test error recovery.
- Test processing retries.
- Optimize large diagrams.
- Review application bundle size.
- Test dark and light themes.
- Test responsive layouts.
- Test database performance.
- Run end-to-end workflows.
- Fix high-priority accessibility issues.

Completion criteria:
- Critical workflows pass.
- No known critical security issues.
- No major data-loss bugs.
- Important operations recover gracefully.
- Performance is acceptable on ordinary laptops.
- Automated tests cover critical functionality.

### M12 — Release Preparation

**Objective:** Prepare a stable initial release.

Tasks:
- Complete final regression testing.
- Review documentation.
- Configure production environment.
- Verify deployment.
- Test production authentication.
- Test storage and database permissions.
- Prepare user-facing error handling.
- Document known limitations.
- Create a release checkpoint.

Completion criteria:
- Production deployment works.
- Core student workflow works end-to-end.
- No unresolved critical bugs.
- Documentation is current.
- Known limitations are documented.

---

### M13 — Real AI Validation

**Objective:** Measure educational extraction and evaluation quality with a real provider, while keeping mock results explicitly separate.

Tasks:
- Configure a provider and model with available billing.
- Evaluate actual CBSE/NCERT chapters.
- Measure concept extraction and source-page traceability.
- Measure terminology preservation and missing-concept recall.
- Review relationship and diagram correctness against source material.
- Evaluate representative paraphrased and incomplete recall answers.
- Record measurable results, failures, and prompt/schema changes in `AI_QUALITY_REPORT.md`.

Completion criteria:
- A real-provider run completes against representative source chapters.
- Concept coverage, terminology preservation, and recall evaluation are measured against reviewed source answers.
- Relationship and diagram claims are verified against the source, not only schema-valid output.
- Failures and limitations are documented; mock results are not represented as real-provider accuracy.

**Current status:** Provider-independent regressions and local NCERT source-page traceability are verified. Real-provider validation is blocked by provider billing (HTTP 402); M13 is not complete.

---

## 4. Dependency Order

The following dependencies must be respected:

```text
M0 → M1 → M2 → M3 → M4 → M5 → M6
                                      ↓
                         ┌────────────┼────────────┐
                         ↓            ↓            ↓
                        M7           M8           M9
                         └────────────┼────────────┘
                                      ↓
                                     M10
                                      ↓
                                     M11
                                      ↓
                                     M12
```

Some work may overlap when dependencies are stable, but avoid parallel agents editing the same working tree.

M7, M8, and M9 may be developed in a different order if technical dependencies justify it.

M13 is a validation gate for educational AI quality, not a substitute for M12 deployment readiness. Do not claim real-provider accuracy or advance to a subsequent milestone until the M13 criteria are met.

---

## 5. Testing and Milestone Completion

Every milestone must have:

1. A clear implementation plan.
2. Working functionality.
3. Relevant automated tests.
4. Manual verification of important workflows.
5. Updated documentation.
6. A Git checkpoint.

A milestone must not be marked complete merely because:
- The UI has been implemented.
- An API returns a response.
- The application compiles.
- A mock demonstration works.
- The agent claims the feature is finished.

Verify actual functionality.

For AI-driven educational features, test the quality of the generated content as well as technical correctness.

---

## 6. Agent Handoff Strategy

Development will use coding agents sequentially.

### Initial agent: Antigravity

Responsibilities:
- Inspect the project.
- Review architecture.
- Establish the foundation.
- Implement approved milestones.
- Maintain tests and documentation.
- Record important decisions.

### Codex

Expected to take over when access becomes available again.

Responsibilities:
- Inspect the current repository.
- Read all project documentation.
- Review Git history and current task status.
- Verify the previous agent's implementation.
- Continue from the last verified checkpoint.

### Cline

Optional agent for targeted experiments, debugging, and isolated tasks.

### Handoff requirements

Every handoff must include:
- Current milestone.
- Completed work.
- Incomplete work.
- Known bugs.
- Tests executed and results.
- Relevant architectural decisions.
- Current Git commit.
- Exact next task.

Never assume an incoming agent understands the previous agent's conversation.

The repository and documentation are the source of truth.

---

## 7. Scope Control

The initial release should prioritize:

- Reliable PDF processing.
- Accurate educational analysis.
- Memorable visual learning.
- Editable diagrams.
- Coverage verification.
- Useful active recall.

Do not prioritize the following over core functionality:

- Social networking.
- Public content sharing.
- Gamification systems.
- AI chat as the main interface.
- Unnecessary dashboards.
- Complex recommendation engines.
- Premature mobile applications.
- Multi-agent AI orchestration.

These may be reconsidered after the core learning experience is reliable.

---

## 8. Definition of Success

VisualStudy 2.0 is successful when a student can:

1. Upload a textbook PDF.
2. Navigate its chapters.
3. Understand the chapter through memorable visual learning materials.
4. Edit those materials.
5. Verify that important source content is covered.
6. Practice retrieving the information through active recall.
7. Track what still needs revision.

The platform must preserve educational accuracy while making information easier to understand and remember.

**The goal is not to generate more AI content. The goal is to help students genuinely learn.**