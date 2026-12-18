# VisualStudy 2.0

**AI-powered visual learning platform designed to make textbook knowledge easier to understand, visualize, and remember.**

VisualStudy transforms educational PDFs into structured learning experiences using AI-powered educational analysis, memorable diagrams, coverage verification, and active recall.

> The goal isn't to generate more AI content. It's to help students genuinely learn.

---

## Project Status

<badge color="warning">Pre-development</badge>

VisualStudy 2.0 is currently in its initial development preparation stage.

The product requirements, feature specifications, design guidelines, proposed architecture, and development roadmap are documented.

Application functionality must not be considered implemented until verified.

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

## Proposed Technology Stack

The proposed stack includes:

- Next.js
- TypeScript
- Tailwind CSS
- Supabase
- PostgreSQL
- Drizzle ORM
- Vercel AI SDK or equivalent
- PDF.js
- Dexie / IndexedDB
- Vitest
- Playwright

These choices remain subject to technical review. See `ARCHITECTURE.md`.

## Development Setup

Development instructions will be finalized after M0 establishes and verifies the actual technology stack.

The intended setup process is:

1. Install the required runtime and package manager.
2. Clone the repository.
3. Install dependencies.
4. Configure environment variables.
5. Configure Supabase.
6. Run database migrations.
7. Start the development server.

Do not assume commands or environment requirements until they are verified against the actual project configuration.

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

## License

Not yet determined.

Do not assume this project is open-source or apply a license without approval.

---

**VisualStudy 2.0 — Learn visually. Understand deeply. Remember longer.**