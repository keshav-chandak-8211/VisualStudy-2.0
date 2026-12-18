# VisualStudy 2.0 — Master Project Context

Project status New project, clean-slate development  
Previous version VisualStudy 1.0 — deleted  
Initial development agent Google Antigravity  
Next primary agent OpenAI Codex, available from January 11, 2027  
Development approach Sequential agent handoffs with supervised autonomy

---

# 1. Product Vision

VisualStudy is an AI-powered visual learning platform designed to transform textbook material into memorable, interactive learning experiences.

It is not simply a PDF summarizer, chatbot, or generic AI notes generator.

Its central purpose is to help students understand, remember, and reproduce educational information through carefully designed visual representations.

The defining feature is its ability to transform complicated textbook information into distinctive visual structures that make information easier to remember.

### The core vision

A student uploads a textbook PDF.

VisualStudy understands the educational content, identifies its structure and relationships, and transforms it into an organized visual learning experience.

The student can then
- Understand the material visually.
- Edit and customize generated diagrams.
- Check whether important textbook information is covered.
- Practise recalling information.
- Identify concepts that need further revision.

The ultimate goal is educational understanding and long-term recall, not simply producing attractive diagrams.

# 2. Target Audience and Initial Scope

- Primary audience Students.
- Initial educational focus CBSE.
- Initial subject scope CBSE Science.
- Initial content source Textbook PDFs.
- Platform Web application.
- Primary experience Computerbrowser-based.

The architecture should allow additional CBSE subjects and potentially other educational boards later.

Do not overengineer multi-board support before the initial experience works properly.

# 3. Core Educational Experience

The main workflow is

1. PDF ingestion.
2. Text extraction.
3. Chapter identification.
4. Educational content analysis.
5. Visual learning generation.
6. Diagram editing.
7. Coverage verification.
8. Active recall and revision.

Each stage should have clearly defined responsibilities.

## 3.1 PDF Ingestion

Students should be able to upload textbook PDFs.

Requirements
- Accept ordinary text-based PDFs initially.
- Extract text while preserving page numbers and reading order.
- Identify chapters, sections and subsections.
- Preserve the relationship between extracted information and its original source.
- Handle extraction failures gracefully.

OCR can be introduced later for scanned documents.

The system should not silently discard information when extraction is incomplete.

## 3.2 Chapter Intelligence

The extracted textbook content must be converted into structured educational information.

Identify
- Chapters and topics.
- Subtopics.
- Definitions.
- Important terminology.
- Scientific processes.
- Examples.
- Classifications.
- Comparisons.
- Cause-and-effect relationships.
- Important facts and explanations.
- Diagrams and their associated descriptions.

Maintain source references so that generated information can be traced back to the original textbook.

## 3.3 Educational Accuracy

This is a critical requirement.

VisualStudy must
- Preserve exact CBSE terminology.
- Preserve examinable details.
- Retain important explanations.
- Avoid removing information merely to make a diagram simpler.
- Distinguish between textbook facts and AI-generated explanatory additions.
- Avoid inventing scientific relationships.
- Maintain the meaning of the original content.

Simplification must not become information loss.

A visually attractive diagram that teaches incorrect or incomplete information is a failure.

# 4. The Visual Learning Engine

This is the defining feature of VisualStudy.

A previous VisualStudy experience included a visual placeholderdiagram that the user remembered almost immediately and could recall approximately ten minutes later.

VisualStudy 2.0 should recreate that kind of memorable learning experience.

It must not simply convert every topic into a conventional flowchart.

### 4.1 Visual design principles

Generated learning visuals should use

- Distinctive spatial arrangements.
- Meaningful grouping and proximity.
- Consistent color systems.
- Recognizable shapes and symbols.
- Clearly labelled relationships.
- Meaningful arrows and connections.
- Visual hierarchy.
- Memorable layouts.
- Clear separation between related concepts.

Colors and shapes should communicate meaning rather than serve as decoration.

### 4.2 Different information requires different visual structures

The engine should select an appropriate representation based on the educational content.

Examples

 Information type  Possible visual representation 
------
 Sequential processes  Process diagrams 
 Classifications  Hierarchical diagrams 
 Comparisons  Comparison layouts 
 Relationships  Concept maps 
 Timelines  Timeline layouts 
 Spatial concepts  Spatial illustrations 
 Interconnected systems  Relationship diagrams 
 Scientific structures  Labelled structural diagrams 

These are examples, not a fixed template list.

Do not force every educational topic into React Flow or a generic node-and-arrow structure.

### 4.3 Visual generation architecture

Separate the process into three responsibilities

1. AI visual planning Understand the content and decide how it should be represented.
2. Deterministic layout Arrange elements consistently and prevent collisions, overflow and unreadable connections.
3. Custom rendering Display the selected visual representation.

The AI should not be responsible for every pixel-level positioning decision.

The output must remain editable wherever appropriate.

# 5. Diagram Editor

Students should be able to modify generated diagrams.

Requirements
- Edit text and labels.
- Move and arrange elements.
- Add or remove elements.
- Modify connections.
- Adjust visual properties.
- Save changes.
- Preserve the educational meaning of the original content.

The editor should be intuitive and responsive.

React Flow may be useful for graph-based diagrams, but different diagram types may require different rendering and editing systems.

Do not sacrifice visual quality simply to reuse one editor component everywhere.

# 6. Coverage Checking

Coverage checking should help students identify whether the generated learning material includes the important information from the textbook.

It should compare
- Original textbook content.
- Extracted educational concepts.
- Generated diagrams and explanations.

It should identify
- Covered concepts.
- Partially covered concepts.
- Missing concepts.
- Important omitted details.

Coverage should be based on educational meaning, not merely matching words.

The system must avoid marking a topic complete simply because its heading appears in a diagram.

# 7. Active Recall and Revision

VisualStudy should help students test what they actually remember.

Potential activities include
- Term recall.
- Diagram reconstruction.
- Process recall.
- Relationship recall.

The system should evaluate answers meaningfully, rather than relying exclusively on exact string matching.

Future improvements may include
- Forgotten-concept tracking.
- Spaced repetition.
- Revision scheduling.
- Progress tracking.

These should be implemented carefully after the core educational pipeline is reliable.

# 8. AI Architecture

VisualStudy should support multiple AI providers.

The AI integration must be replaceable without rewriting the entire application.

### Provider requirements

- Centralized provider configuration.
- Server-side API key handling.
- Structured output validation.
- Error handling.
- Retry and rate-limit handling.
- Model selection.
- Token usage monitoring.
- Consistent application interfaces.

Use Zod or equivalent validation for structured AI responses.

Do not expose API keys in browser code.

### Known AI experimentation

The user has an NVIDIA Build API key and has specifically experimented with Nemotron 3 Ultra.

NVIDIA Build should be considered an important provider experiment.

However
- Do not assume a particular model is permanently selected.
- Do not assume previous API integration was fully verified.
- Test actual API responses.
- Keep a mock provider available for development and testing.

Vercel AI SDK is a proposed abstraction layer, subject to compatibility testing with the selected provider.

# 9. Previous VisualStudy 1.0 — Historical Knowledge

VisualStudy 1.0 has been deleted.

Its source code, dependencies and implementation should not be reused.

However, previous discussions provide useful product and technical knowledge.

### Historical milestone information

 Milestone  Historical information 
------
 M5  Reported complete; associated with Diagram Editor 
 M6  Reported complete; associated with Coverage Checking 
 M7  Recall Practice implementation was reported 
 M8  NVIDIANemotron integration was reported 

The user explicitly confirmed M5 and M6 were completed on December 15, 2026.

M7 and M8 completion reports require caution. Previous reports described implemented functionality and passing tests, but the live API integration was not verified, and the user later reported that the application experience did not reflect all those claimed capabilities.

Do not treat historical milestone reports as proof that the features are production-ready.

### Historical technical lessons

Previous implementation discussions identified
- Inconsistent diagram layouts.
- Oversized diagram elements.
- Theme-switching problems.
- Dark-mode issues.
- Performance and responsiveness problems.
- Incomplete recall functionality.
- Unfinished provider configuration.
- A difference between reported test completion and actual application behaviour.

These issues should inform the new design and testing strategy.

Do not reproduce old implementation decisions just because they existed previously.

# 10. Proposed Technology Stack

This is the initial proposal, not an irrevocably approved architecture.

 Area  Proposed technology 
------
 Framework  Next.js App Router 
 Language  TypeScript 
 Styling  Tailwind CSS 
 UI components  shadcnui 
 Database  Supabase PostgreSQL 
 Authentication  Supabase Auth 
 File storage  Supabase Storage 
 ORM  Drizzle ORM 
 AI integration  Vercel AI SDK 
 PDF processing  PDF.js 
 Validation  Zod 
 Diagram editor  React Flow 
 State management  Zustand 
 Local cache  Dexie  IndexedDB 
 Testing  Vitest, React Testing Library, Playwright 
 Package manager  pnpm 
 Version control  Git and GitHub 
 Hosting  Vercel, subject to deployment requirements 

### Architecture preferences

The current direction is cloud-first.

Supabase should provide the primary database, authentication and file storage.

IndexedDBDexie can provide local caching and offline editing where appropriate.

Cloud synchronization should be considered during initial architecture design, not added as an afterthought.

However, keep the first implementation small. Do not build a complicated synchronization system before there is a working core application.

### Avoid unnecessary complexity

Do not introduce these without a clear technical reason

- Microservices.
- Kubernetes.
- Redis.
- A separate Python backend.
- LangChain.
- A vector database.
- Complex multi-agent orchestration.
- Large dependency collections.

Prefer a modular monolith initially.

# 11. User Interface Requirements

The interface should feel like a polished, modern educational application.

Priorities
- Clear information hierarchy.
- Responsive interactions.
- Consistent spacing.
- Readable typography.
- Excellent dark-mode support.
- Efficient diagram rendering.
- Smooth navigation.
- Minimal unnecessary visual clutter.

Dark mode must be tested as a first-class interface, not added as a last-minute theme.

Performance matters. Avoid excessive React re-rendering, expensive layout calculations and unnecessarily large visual components.

The interface should prioritize learning content over decorative UI.

# 12. Development and Agent Handover Strategy

Development will use sequential agent handoffs.

### Phase 1 — Antigravity

Antigravity is the first development agent.

It should
- Understand the complete project context.
- Propose and obtain approval for the architecture.
- Establish the new repository.
- Implement approved milestones.
- Test its changes.
- Maintain documentation.
- Commit completed milestones.

### Phase 2 — Codex

Codex becomes the primary development agent when its usage becomes available again on January 11, 2027.

It should
- Read all project documentation.
- Inspect the existing implementation.
- Run the existing tests.
- Audit architecture and code quality.
- Identify unfinished work.
- Continue development without unnecessary rewrites.

### Phase 3 — Additional agents

Other coding agents, including Cline, may be used for specific tasks or experiments.

Sequential handoffs remain the default. Only one agent should actively edit a particular working tree at a time.

### Required documentation

Maintain

- `AGENTS.md` — instructions for all coding agents.
- `PROJECT_CONTEXT.md` — master product knowledge.
- `PRODUCT_REQUIREMENTS.md` — functional requirements.
- `ARCHITECTURE.md` — approved technical architecture.
- `ROADMAP.md` — milestones and progress.
- `TASKS.md` — current tasks.
- `SESSION_LOG.md` — development history.
- `DECISIONS.md` — approved architectural decisions.

Documentation must reflect the actual state of the code.

# 13. Supervised Autonomy

The user wants agents to do substantial implementation work without losing control of important decisions.

### Agents may autonomously
- Inspect the codebase.
- Implement approved tasks.
- Write tests.
- Run tests and builds.
- Fix bugs within the approved scope.
- Update documentation.
- Suggest improvements.

### Agents must request approval before
- Making major architectural changes.
- Installing significant new dependencies.
- Performing destructive operations.
- Changing database architecture or migrations in consequential ways.
- Deploying publicly.
- Modifying production data.
- Expanding the approved scope substantially.

Never claim a feature is complete without testing it.

Use Git checkpoints after meaningful milestones.

Do not allow one agent to overwrite another agent's unfinished work.

# 14. Implementation Philosophy

Build incrementally.

Recommended order

1. Architecture and repository foundation.
2. Authentication and database foundation.
3. PDF upload and extraction.
4. Chapter and educational content intelligence.
5. Visual planning and generation.
6. Diagram rendering and editing.
7. Coverage verification.
8. Active recall.
9. Progress tracking and revision.
10. Performance, accessibility and production hardening.

The exact milestone breakdown should be proposed and approved before implementation.

Do not attempt to build the entire application in one enormous generation.

Each milestone should have
- A defined objective.
- Clear acceptance criteria.
- Independently testable functionality.
- Documentation.
- A verified Git checkpoint.

# 15. Non-Negotiable Product Principles

1. Educational accuracy comes before visual decoration.
2. Preserve textbook terminology and examinable details.
3. Do not reduce everything to summaries or generic flowcharts.
4. Visual layouts must support memory and understanding.
5. Generated diagrams should be editable.
6. Important textbook content must be traceable to its source.
7. Coverage checking must evaluate meaning, not just keywords.
8. AI providers must remain replaceable.
9. The application must remain responsive and usable.
10. Every agent must document its work for the next agent.
11. Do not confuse a successful build with a successfully working product.
12. Do not rewrite working code without a justified reason.

---

# 16. Instructions to the First Development Agent

You are receiving this document as the product context for VisualStudy 2.0.

Your first responsibility is to understand the project.

Do not assume that every proposed technology has been approved.

Do not assume historical implementation reports represent verified functionality.

Do not recreate VisualStudy 1.0.

Start with a concise architecture assessment and identify important decisions requiring approval.

Development should proceed progressively, with the product requirements and educational experience guiding technical decisions.

The central question behind every feature is Does this help a student understand and remember textbook material more effectively

If it does not, reconsider its priority.