# VisualStudy 2.0

**AI-powered visual learning platform designed to make textbook knowledge easier to understand, visualize, and remember.**

VisualStudy transforms educational PDFs into structured learning experiences using AI-powered educational analysis, memorable diagrams, coverage verification, and active recall.

> The goal isn't to generate more AI content. It's to help students genuinely learn.

---

## Project Status

<badge color="success">M11 complete; M12 release preparation</badge>

VisualStudy 2.0 includes the application foundation through M11: authentication, PDF processing, educational intelligence, visual generation and editing, coverage verification, active recall, progress tracking, and reliability hardening.

Core functionality is implemented and verified locally and against the linked Supabase development project.

## Core Features

- **PDF Processing:** Upload textbooks and extract structured educational content.
- **Chapter Intelligence:** Automatically identify chapters, sections, topics, and concepts.
- **Visual Learning:** Transform educational material into memorable, meaningful diagrams.
- **Diagram Editor:** Edit generated learning materials while preserving educational relationships.
- **Coverage Verification:** Identify covered, partially covered, and missing source content.
- **Active Recall:** Practice retrieving knowledge through questions and semantic answer evaluation.
- **Progress Tracking:** Understand learning progress and identify areas needing revision.

## Core Philosophy

VisualStudy is not intended to be another PDF summarizer or generic AI chatbot.

It focuses on:

1. Preserving educational accuracy.
2. Making abstract concepts visually understandable.
3. Creating memorable spatial representations.
4. Maintaining source traceability.
5. Supporting genuine learning through active recall.

Initial educational focus: CBSE Science.

The architecture should support future expansion to other subjects and educational boards.

## Documentation

| File | Description |
|---|---|
| `PROJECT_CONTEXT.md` | Complete product vision and context |
| `PRODUCT_REQUIREMENTS.md` | Product requirements |
| `FEATURE_SPECIFICATIONS.md` | Detailed feature specifications |
| `DESIGN_GUIDELINES.md` | UI and visual design rules |
| `ARCHITECTURE.md` | Proposed technical architecture |
| `ROADMAP.md` | Development milestones |
| `AGENTS.md` | Instructions for coding agents |
| `DECISIONS.md` | Approved and proposed decisions |
| `TASKS.md` | Live task tracker |
| `SESSION_LOG.md` | Development history and handoffs |
| `.env.example` | Environment variable template |

## Technology Stack

The implemented stack includes:

- Next.js
- TypeScript
- Tailwind CSS
- Supabase
- PostgreSQL
- Supabase SQL migrations and RLS
- Provider-agnostic AI service layer with Zod and mock provider
- pdfjs-dist (legacy Node build)
- Vitest
- React Testing Library
- Next.js production build

These choices remain subject to technical review. See `ARCHITECTURE.md`.

## Development Setup

The verified setup process is:

1. Install the required runtime and package manager.
2. Clone the repository.
3. Install dependencies.
4. Copy `.env.example` to `.env.local` and configure public Supabase values.
5. Link the development Supabase project.
6. Apply numbered migrations in order.
7. Start the development server with `pnpm dev`.

Run the complete local release check with:

```bash
pnpm check
```

## Development Approach

VisualStudy 2.0 is being developed using a supervised, milestone-based workflow.

- Antigravity: initial development.
- Codex: planned subsequent development.
- Cline: optional targeted tasks.

Agents work sequentially by default.

Each milestone requires implementation, testing, documentation updates, and a Git checkpoint.

See `AGENTS.md` and `ROADMAP.md`.

## Repository Structure

The final structure will be established during M0.

The project should use a modular architecture with clearly separated responsibilities for authentication, document processing, educational analysis, visual learning, diagram editing, coverage, and recall.

## Security

- Never commit API keys or secrets.
- Keep private credentials server-side.
- Enforce user-specific database access.
- Validate uploaded files.
- Protect private documents and generated assets.
- Use `.env.example` for documenting required environment variables without exposing actual values.

## Known Limitations

- Real-provider coverage accuracy remains unverified.
- Real-provider semantic answer evaluation remains unverified.
- OCR for scanned PDFs is not included.
- Production deployment and production authentication remain pending approval and environment configuration.

## License

Not yet determined.

Do not assume this project is open-source or apply a license without approval.

---

**VisualStudy 2.0 — Learn visually. Understand deeply. Remember longer.**