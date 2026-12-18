# AGENTS.md
# VisualStudy 2.0 — Agent Instructions

These instructions apply to every AI coding agent working on this repository, including Antigravity, Codex, Cline, and future agents.

They define how agents should inspect, plan, implement, test, document, and hand over work.

---

## 1. Project Understanding

VisualStudy 2.0 is an AI-powered visual learning platform.

Its purpose is to transform textbook material into memorable, educationally accurate visual learning experiences.

It is NOT:
- A generic AI chatbot.
- A PDF summarizer.
- A conventional note-taking application.
- A generic mind-map generator.
- A collection of decorative diagrams.

The defining feature is the ability to transform educational content into meaningful visual representations while preserving important explanations, terminology, facts, and relationships.

Read `PROJECT_CONTEXT.md` for the complete product vision.

## 2. Mandatory Documentation

Before making significant changes, inspect the relevant documentation:

| File | Purpose |
|---|---|
| `PROJECT_CONTEXT.md` | Overall product vision and context |
| `PRODUCT_REQUIREMENTS.md` | Product requirements |
| `FEATURE_SPECIFICATIONS.md` | Detailed feature behavior |
| `DESIGN_GUIDELINES.md` | Visual and interaction design |
| `ARCHITECTURE.md` | Technical architecture |
| `ROADMAP.md` | Milestones and development order |
| `AGENTS.md` | Agent operating instructions |
| `DECISIONS.md` | Approved architectural and product decisions |
| `TASKS.md` | Current task status |
| `SESSION_LOG.md` | Development history and handoffs |

If a file does not exist yet, do not invent its contents. Continue with the available documentation and create missing documentation when appropriate.

Documentation must remain consistent.

If two documents conflict, identify the conflict rather than silently choosing whichever is convenient.

## 3. Initial Repository Inspection

Before writing code:

1. Inspect the repository structure.
2. Read the available documentation.
3. Inspect `package.json` and project configuration.
4. Inspect the current Git branch and working tree.
5. Identify existing implementations.
6. Identify tests and their current status.
7. Identify unfinished work.
8. Check environment configuration without exposing secrets.

Never assume the repository is empty simply because the project is new.

Never assume a previous agent's claims are correct without verification.

## 4. Development Workflow

Use the following workflow for meaningful tasks:

### Step 1 — Understand

- Identify the requested task.
- Read the relevant requirements.
- Inspect the affected code.
- Identify dependencies and risks.

### Step 2 — Plan

Create a concise implementation plan.

Mention:
- Files likely to change.
- Expected behavior.
- Dependencies.
- Important risks.
- Tests required.

For small, low-risk changes, use a lightweight plan instead of excessive planning.

### Step 3 — Implement

- Make focused changes.
- Follow existing project conventions.
- Keep modules separated by responsibility.
- Avoid unrelated modifications.
- Preserve working functionality.
- Use TypeScript types properly.
- Validate external and AI-generated data.

### Step 4 — Verify

Run relevant:
- Type checks.
- Linting.
- Unit tests.
- Integration tests.
- Build checks.
- Manual workflow tests where needed.

Fix failures introduced by the implementation.

### Step 5 — Document

Update relevant documentation.

Record important decisions and meaningful progress.

### Step 6 — Checkpoint

Create a Git checkpoint after completing a meaningful milestone or stable feature.

Never commit secrets, temporary files, generated junk, or unrelated user changes.

## 5. Implementation Rules

### Preserve existing work

- Do not rewrite working modules without a concrete reason.
- Do not replace an existing implementation simply because another approach is more familiar.
- Do not delete working functionality to simplify development.
- Avoid unnecessary refactoring during feature implementation.
- Keep changes focused and reviewable.

### Avoid unnecessary complexity

Do not introduce:
- Microservices without a real need.
- Kubernetes.
- Redis.
- Separate backend services without justification.
- Unnecessary AI frameworks.
- Premature vector databases.
- Multi-agent orchestration without a demonstrated benefit.
- Large dependencies for trivial functionality.

Prefer the simplest maintainable solution.

### Dependency management

Before adding a significant dependency:

1. Explain what it provides.
2. Check whether existing dependencies can handle the requirement.
3. Consider bundle size and maintenance.
4. Consider licensing and compatibility.
5. Obtain user approval for significant additions.

Do not install multiple libraries that solve the same problem without justification.

## 6. Educational Accuracy Rules

Educational accuracy takes priority over visual decoration.

Never:
- Silently remove important explanations.
- Replace precise CBSE terminology with vague wording.
- Invent facts or relationships.
- Present uncertain AI output as verified information.
- Confuse supporting information with examinable content.
- Treat keyword overlap as proof of conceptual understanding.

Always:
- Preserve important details.
- Maintain source references.
- Distinguish source-derived information from AI-generated additions.
- Identify uncertainty.
- Validate generated educational content.
- Ensure diagrams communicate correct relationships.

When information must be shortened, preserve its educational meaning.

## 7. Visual Learning Rules

Visual learning is the core product experience.

Do not turn every topic into a generic flowchart.

Select visual representations based on the educational structure.

Examples:

- Processes → sequential or cyclical visual representations.
- Classifications → structured hierarchies.
- Comparisons → aligned comparison layouts.
- Relationships → concept maps.
- Scientific structures → labelled diagrams.
- Timelines → chronological representations.
- Spatial concepts → spatial learning scenes.

Visuals must prioritize:
- Meaningful grouping.
- Clear hierarchy.
- Readable labels.
- Correct relationships.
- Consistent visual language.
- Balanced spacing.
- Accurate content.
- Useful spatial organization.

Avoid decorative elements that compete with educational information.

## 8. AI Integration Rules

- Keep providers replaceable.
- Keep API keys server-side.
- Validate structured outputs.
- Handle timeouts and failures.
- Implement controlled retries.
- Track token usage where practical.
- Avoid unnecessary API calls.
- Use mock providers for normal automated tests.
- Do not assume a provider supports every feature of the chosen SDK.

Never hardcode provider-specific behavior throughout the application.

## 9. UI and Performance Rules

- Follow `DESIGN_GUIDELINES.md`.
- Use centralized design tokens.
- Support light and dark themes.
- Avoid hardcoded theme-specific colors.
- Keep components reusable where appropriate.
- Avoid unnecessarily large client components.
- Avoid unnecessary React re-renders.
- Use lazy loading when beneficial.
- Handle loading, empty, and error states.
- Test the actual application, not just isolated screenshots.

Do not sacrifice core educational functionality to improve superficial visual simplicity.

## 10. Database and Security Rules

- Respect the approved database architecture.
- Enforce user-specific data access.
- Use Row Level Security where applicable.
- Validate inputs on the server.
- Verify resource ownership before mutations.
- Never trust client-provided ownership claims.
- Never expose service-role credentials.
- Do not modify production data without approval.
- Treat database migrations carefully.

Do not change important schema relationships without documenting the reason and obtaining approval.

## 11. Testing Requirements

Tests must verify behavior.

A successful build alone does not prove that a feature works.

For each meaningful feature, test relevant cases:

- Normal operation.
- Invalid input.
- Missing data.
- Failure states.
- Retry behavior.
- Persistence.
- Permission boundaries.
- Relevant edge cases.

For educational features, also verify:
- Terminology.
- Important detail preservation.
- Source traceability.
- Conceptual correctness.
- Visual readability.

Never claim a test passed unless it was actually executed.

Clearly distinguish between:
- Passed.
- Failed.
- Not executed.
- Blocked.

## 12. Git and Collaboration Rules

Git is the source of truth for development history.

- Commit meaningful completed work.
- Use descriptive commit messages.
- Avoid giant commits containing unrelated changes.
- Inspect the working tree before modifying files.
- Never overwrite uncommitted user work.
- Do not force-push or rewrite shared history without approval.
- Avoid simultaneous agents modifying the same working tree.

Development agents work sequentially by default.

If parallel work is necessary, use separate branches or worktrees and coordinate integration.

## 13. Agent Handoff Protocol

When another agent takes over:

1. Inspect the current repository.
2. Read the documentation.
3. Check the current Git commit and working tree.
4. Read `SESSION_LOG.md`.
5. Inspect `TASKS.md`.
6. Run relevant tests.
7. Verify the previous agent's reported progress.
8. Continue from the last verified state.

Never blindly trust a handoff message.

### Required handoff information

Every meaningful handoff must record:

- Current milestone.
- Completed features.
- Incomplete features.
- Known bugs.
- Tests executed.
- Test results.
- Current Git commit.
- Architectural decisions.
- Modified files.
- Exact next task.

The repository, not the previous conversation, is the source of truth.

## 14. User Communication

Communicate efficiently.

- Explain important decisions.
- Report meaningful blockers.
- Ask for approval when required.
- Do not ask unnecessary questions.
- Do not repeatedly explain already-established project context.
- Do not claim completion prematurely.
- Be transparent about limitations.

When presenting a completed milestone, provide:
- What was implemented.
- What was tested.
- What passed.
- What remains incomplete.
- The relevant Git checkpoint.

## 15. Approval Requirements

Stop and request approval before:

- Major architectural changes.
- Significant dependency additions.
- Important database schema changes.
- Destructive file or data operations.
- Replacing established infrastructure.
- Production deployments.
- Actions that could expose private data or incur significant costs.

Routine implementation, debugging, testing, and documentation do not require repeated approval.

## 16. Final Principle

Build VisualStudy 2.0 as a reliable educational product.

Do not optimize for the amount of code written, the number of AI features, or the appearance of progress.

Optimize for:

1. Educational accuracy.
2. Memorable visual learning.
3. Reliable functionality.
4. Maintainable architecture.
5. Excellent user experience.

**Every implementation decision should contribute to a better learning experience or a more reliable product.**

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
