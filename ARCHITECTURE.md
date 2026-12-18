# ARCHITECTURE.md
# VisualStudy 2.0 — Technical Architecture

**Status:** Proposed — requires technical review  
**Purpose:** Define the system architecture, major components, data flow, infrastructure, and engineering principles for VisualStudy 2.0.

---

## 1. Architectural Philosophy

VisualStudy 2.0 should begin as a **modular monolith**, not a collection of microservices.

The architecture must prioritize:

- Maintainability and clean separation of responsibilities.
- Reliable educational content processing.
- High-quality visual generation.
- Replaceable AI providers and models.
- Cloud-first data persistence.
- Efficient performance on ordinary hardware.
- Testability and predictable behavior.
- A straightforward development workflow.

Avoid unnecessary abstraction and infrastructure. Every major architectural decision should solve an actual requirement.

**Important:** The technology choices below are proposals, not unquestionable requirements. Review them before implementation and recommend better alternatives when justified.

## 2. Proposed Technology Stack

| Layer | Proposed technology |
|---|---|
| Frontend | Next.js App Router |
| Language | TypeScript |
| Styling | Tailwind CSS |
| UI components | shadcn/ui |
| Database | Supabase PostgreSQL |
| Authentication | Supabase Auth |
| File storage | Supabase Storage |
| DB Client & Migrations | Supabase JS/SSR + Supabase SQL migrations + RLS (Drizzle deferred) |
| AI integration | Provider-agnostic AI service layer + Zod + Mock |
| PDF processing | Resumable, idempotent server pipeline (M4) |
| Diagram editing | React Flow where appropriate (deferred to M6/M7) |
| Client state | Zustand or React state as needed |
| Local cache | Dexie / IndexedDB (deferred to M7+) |
| Validation | Zod |
| Unit testing | Vitest |
| Component testing | React Testing Library |
| E2E testing | Playwright (deferred to M1/M2+) |
| Package manager | pnpm |
| Deployment | Vercel + Supabase, subject to validation |

Before installing dependencies, evaluate compatibility, maintenance status, bundle size, licensing, and actual project requirements.

Do not add a dependency simply because it is popular.

## 3. High-Level System Architecture

Organize the application into clearly separated modules:

1. Authentication and user management.
2. Workspace and document management.
3. PDF ingestion and extraction.
4. Chapter and topic intelligence.
5. Educational content analysis.
6. AI provider management.
7. Visual learning generation.
8. Diagram rendering and editing.
9. Coverage verification.
10. Active recall and evaluation.
11. Progress tracking.
12. Cloud synchronization.

Each module should have clear responsibilities and defined interfaces.

Avoid placing the entire application inside a few enormous components or files.

Suggested logical structure:

```text
src/
├── app/
│   ├── (auth)/
│   ├── (dashboard)/
│   ├── workspace/
│   └── api/
│
├── components/
│   ├── ui/
│   ├── layout/
│   └── shared/
│
├── modules/
│   ├── auth/
│   ├── workspaces/
│   ├── documents/
│   ├── pdf-processing/
│   ├── chapters/
│   ├── educational-analysis/
│   ├── visual-learning/
│   ├── diagram-editor/
│   ├── coverage/
│   ├── recall/
│   └── progress/
│
├── lib/
│   ├── supabase/
│   ├── ai/
│   ├── validation/
│   ├── storage/
│   └── utilities/
│
├── types/
└── tests/
```

This is a starting proposal. Adjust it if a different structure provides clearer boundaries.

## 4. Frontend and Backend Boundaries

Use Next.js server-side capabilities where appropriate.

**Server responsibilities:**
- Authentication and authorization.
- Database operations.
- PDF processing orchestration.
- AI provider communication.
- Sensitive configuration and API keys.
- File access validation.
- Persistent data mutations.

**Client responsibilities:**
- User interface and navigation.
- Diagram editing interactions.
- Local editing state.
- Visual rendering.
- User input and immediate feedback.
- Offline caching where supported.

Do not expose private API keys, service-role credentials, or unrestricted database operations to the browser.

Avoid unnecessary client-side JavaScript and large client components.

## 5. Database and Cloud Architecture

### Primary infrastructure

Supabase should provide:

- PostgreSQL as the primary database.
- Authentication.
- File storage.
- Row Level Security.
- User-specific access control.

The database is the authoritative source of persisted application data.

Supabase SQL migrations are the single migration source of truth. Database access is routed through a clean server-side data-access layer using the Supabase JS/SSR client with Row Level Security (RLS) enforced. Drizzle ORM is deferred and will only be reevaluated if a concrete technical requirement justifies it.

### Conceptual data entities

The following entities represent the expected domain model:

- User
- Workspace
- Document
- ProcessingJob
- Chapter
- Topic
- SourceSpan
- Concept
- LearningArtifact
- DiagramVersion
- CoverageReport
- RecallSession
- RecallResponse
- UserProgress

These are conceptual entities, not a finalized database schema.

Determine relationships, ownership, indexes, constraints, and deletion behavior before creating migrations.

### Data integrity

- Every user's private data must remain isolated.
- Workspaces must have explicit ownership.
- Documents must retain their original source.
- Generated learning materials must reference their source content.
- Diagram edits must persist reliably.
- Important changes should be recoverable where practical.

## 6. Cloud-First and Local Data Strategy

VisualStudy is cloud-first.

Use:

- Supabase PostgreSQL for primary structured data.
- Supabase Storage for original PDFs and associated assets.
- IndexedDB/Dexie for local caching and supported offline work.

The local database must not silently become a competing source of truth.

Plan synchronization boundaries early, but implement offline synchronization incrementally.

The initial implementation should prioritize reliable cloud persistence. More advanced offline editing, conflict resolution, and background synchronization can follow when the basic workflows are stable.

## 7. PDF Processing Architecture

PDF processing must be treated as a pipeline rather than one enormous request.

Proposed stages:

```text
PDF Upload
    ↓
File Validation
    ↓
Secure Cloud Storage
    ↓
Processing Job Creation
    ↓
Text Extraction
    ↓
Chapter Detection
    ↓
Topic Structuring
    ↓
Educational Analysis
    ↓
Learning Material Generation
    ↓
Coverage Initialization
    ↓
Ready
```

### Requirements

- Preserve the original uploaded PDF.
- Track processing status.
- Provide meaningful progress information.
- Support retries after recoverable failures.
- Avoid duplicate processing when jobs are retried.
- Store source page references.
- Preserve extraction order and document structure.
- Report extraction failures clearly.

Start with text-based PDFs.

OCR for scanned documents can be introduced later.

### Background processing

Do not assume a normal Next.js API request can safely handle lengthy processing jobs.

Evaluate suitable background execution options based on deployment constraints.

Use queues or dedicated workers only when justified.

Do not introduce a paid external service without explaining its necessity and obtaining approval.

## 8. AI Provider Architecture

AI integration must be provider-independent.

VisualStudy should not be permanently tied to a particular model or provider.

### Proposed provider architecture

```text
Application Modules
        ↓
AI Service Layer
        ↓
Provider Registry
        ↓
Provider Adapter
        ↓
Selected Model API
```

The provider layer should support:

- Provider configuration.
- Model selection.
- Structured outputs.
- Request validation.
- Error handling.
- Retry policies.
- Timeouts.
- Token usage tracking.
- Latency tracking.
- Provider-specific capabilities.

### NVIDIA Nemotron

The user has an NVIDIA Build API key and wants to experiment with Nemotron models.

However:

- Do not assume every model is compatible with the same API features.
- Verify the actual API endpoint and supported request format.
- Keep the integration isolated behind a provider adapter.
- Never expose the API key in client-side code.
- Do not make the entire application dependent on Nemotron.

### Structured AI output

AI-generated content should be validated before it reaches the application.

Use Zod or an equivalent schema-validation system.

Invalid responses must not silently become persisted learning material.

Implement:

- Schema validation.
- Controlled retries.
- Clear error reporting.
- Mock AI providers for tests.
- Configurable model selection.

Do not use real paid API calls unnecessarily during ordinary development and automated tests.

## 9. Visual Learning Engine Architecture

This is the most important architectural component.

The visual learning engine must remain separate from the AI provider and the rendering implementation.

Proposed pipeline:

```text
Extracted Educational Content
          ↓
Educational Analysis
          ↓
Visual Learning Planner
          ↓
Structured Diagram Specification
          ↓
Schema Validation
          ↓
Deterministic Layout Engine
          ↓
Visual Renderer
          ↓
Editable Learning Artifact
```

### Separation of responsibilities

**AI planner:**
- Understand educational relationships.
- Identify the learning objective.
- Choose an appropriate visual representation.
- Determine hierarchy and emphasis.
- Produce structured diagram specifications.

**Layout engine:**
- Calculate element positions.
- Prevent overlapping elements.
- Handle spacing and alignment.
- Maintain readable layouts.
- Support predictable rendering.

**Renderer:**
- Convert validated specifications into visual elements.
- Support different visual representation types.
- Preserve consistent styling.
- Provide an editing interface.

### Diagram representation

Do not force every educational concept into a flowchart.

Support different representation types:

- Processes.
- Classifications.
- Comparisons.
- Concept maps.
- Timelines.
- Scientific structures.
- Labelled diagrams.
- Spatial learning scenes.

React Flow may be suitable for graph-based diagrams, but it should not be forced onto every visual type.

Use a versioned diagram data schema so generated diagrams remain editable and compatible with future application versions.

**Non-negotiable:** The educational content model must remain independent of the visual renderer.

## 10. Coverage Verification Architecture

Coverage verification should compare:

- Source educational concepts.
- Their important details.
- Generated learning materials.
- Their actual educational content.

Possible statuses:

- Covered.
- Partially covered.
- Missing.

Coverage must be based on semantic meaning, not keyword matching alone.

However, semantic evaluation must remain auditable.

Where possible, store evidence linking a coverage decision to relevant source spans and learning artifact elements.

Recalculate affected coverage reports when relevant source content or learning materials change.

## 11. Active Recall Architecture

Recall should use structured questions and evaluation rubrics.

The evaluation system should:

- Compare responses against expected concepts.
- Recognize valid paraphrasing.
- Identify missing marking points.
- Detect important conceptual errors.
- Preserve required CBSE terminology.
- Provide useful, source-grounded feedback.

Do not evaluate answers through simple keyword matching.

Store recall attempts and relevant progress information.

Keep spaced repetition and advanced learning analytics modular so they can be added later.

## 12. Security Architecture

Security must be considered from the beginning.

Requirements:

- Supabase Row Level Security.
- Server-side authorization.
- Private storage policies.
- File type and size validation.
- Secure API key handling.
- User-specific resource ownership.
- Input validation.
- Protection against unauthorized document access.
- No sensitive credentials in Git.
- Safe error messages that do not reveal secrets.

Never trust client-supplied user IDs or ownership claims.

## 13. Testing Architecture

Testing must verify actual functionality, not merely whether the application compiles.

### Unit tests

Use Vitest for:

- Data transformations.
- Validation.
- Coverage calculations.
- Diagram layout.
- AI output parsing.
- Business logic.

### Component tests

Use React Testing Library for important UI interactions and states.

### End-to-end tests

Use Playwright for complete workflows:

1. User authentication.
2. Workspace creation.
3. PDF upload.
4. Processing.
5. Chapter navigation.
6. Learning material generation.
7. Diagram editing.
8. Coverage verification.
9. Recall practice.
10. Persistence after reload.

### Educational quality tests

Create representative CBSE test documents and expected outcomes.

Test:

- Important detail preservation.
- Terminology accuracy.
- Source traceability.
- Visual readability.
- Correct diagram relationships.
- Coverage accuracy.
- Recall evaluation quality.

Use mock AI providers for normal automated tests. Real provider tests should be controlled and intentional.

## 14. Performance and Reliability

Prioritize:

- Fast initial application loading.
- Efficient rendering of large diagrams.
- Avoiding unnecessary React re-renders.
- Lazy loading where appropriate.
- Efficient PDF handling.
- Background processing for expensive tasks.
- Sensible caching.
- Clear loading and error states.

Dark and light modes must both be tested for performance and visual consistency.

Do not solve performance problems by removing essential educational functionality.

## 15. Observability and Error Handling

Important operations should produce useful diagnostic information.

Track where appropriate:

- Processing job failures.
- AI provider failures.
- Request latency.
- Token usage.
- Validation failures.
- Upload errors.
- Synchronization failures.

Avoid logging API keys, private document contents, or other sensitive information.

Errors should be recoverable where possible and understandable to the user.

## 16. Deployment Architecture

Vercel and Supabase are the proposed initial deployment platforms.

Before committing:

- Verify background-processing compatibility.
- Check execution limits.
- Check file upload constraints.
- Review storage limits.
- Review database connection requirements.
- Understand environment variable management.
- Separate development and production environments.

Do not deploy unfinished functionality to production or use real user data during development without approval.

## 17. Architecture Decision Process

Antigravity must review this architecture before implementation.

For every significant proposed change, provide:

1. The current proposal.
2. The limitation or problem.
3. The alternative.
4. Why the alternative is better.
5. Its implementation and maintenance cost.
6. Whether it introduces a paid dependency.

The user approves major architectural changes, significant dependencies, database migrations with important consequences, and destructive operations.

Do not spend excessive time debating minor implementation details.

## 18. Non-Negotiable Engineering Principles

1. Modular monolith first.
2. Cloud-first persistence.
3. Provider-independent AI architecture.
4. Structured and validated AI outputs.
5. Educational content separated from visual rendering.
6. Deterministic diagram layout wherever practical.
7. Source traceability throughout the learning pipeline.
8. Secure user-data isolation.
9. Automated testing for critical workflows.
10. No unnecessary infrastructure or dependencies.
11. No premature optimization.
12. No claiming completion without verification.

## 19. First-Agent Instructions

Before writing application code:

1. Inspect the repository and existing documentation.
2. Review this architecture against the product requirements and feature specifications.
3. Identify technical conflicts and missing decisions.
4. Recommend changes with clear reasoning.
5. Present the proposed final architecture.
6. Wait for approval of major architectural decisions.
7. Only then begin implementation.

Do not generate the entire application in one enormous operation.

Build incrementally, test each milestone, update documentation, and create Git checkpoints.

**The objective is a reliable, maintainable learning platform—not the largest or most complicated technology stack.**