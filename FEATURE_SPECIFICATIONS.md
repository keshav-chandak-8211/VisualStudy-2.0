# VisualStudy 2.0 — Feature Specifications

**Document type:** Functional Feature Specification  
**Project:** VisualStudy 2.0  
**Status:** Initial specification — subject to refinement  
**Priority:** Core product functionality

---

# 1. Document Purpose

This document defines the expected behaviour of VisualStudy 2.0's major features.

It supplements:
- `PROJECT_CONTEXT.md`
- `PRODUCT_REQUIREMENTS.md`

It describes what each feature must do, how users interact with it, what information it processes and what constitutes successful functionality.

It does not prescribe every technical implementation detail.

The approved architecture will be documented separately.

# 2. PDF Processing System

## 2.1 Upload

The user should be able to upload a PDF through the workspace interface.

Expected behaviour:
- Accept supported PDF files.
- Validate file type and size.
- Display upload progress.
- Display upload errors clearly.
- Prevent accidental duplicate uploads where appropriate.
- Associate each document with its workspace.
- Preserve the original uploaded file.

## 2.2 Processing States

Each document should have an understandable processing state:

1. Uploaded.
2. Queued.
3. Extracting.
4. Structuring.
5. Analyzing.
6. Ready.
7. Failed.

The system should communicate the current state to the user.

If processing fails, the system should preserve the original document and provide an appropriate retry mechanism.

Processing must be resumable where practical.

## 2.3 Text Extraction

Extract:
- Text.
- Page numbers.
- Reading order.
- Headings where detectable.
- Paragraph boundaries.
- Lists and tables where practical.

Preserve the relationship between extracted text and its original PDF page.

Do not silently discard content when extraction quality is poor.

Scanned-document OCR is a later capability.

# 3. Chapter Intelligence

## 3.1 Chapter Identification

The system should identify:
- Chapter titles.
- Sections.
- Subsections.
- Topic boundaries.
- Relevant page ranges.

Chapter detection should consider document structure and content rather than relying exclusively on formatting.

## 3.2 Chapter Representation

Each chapter should contain structured educational content.

Conceptual structure:

- Chapter
  - Topic
    - Subtopic
      - Concepts
      - Definitions
      - Explanations
      - Examples
      - Relationships
      - Source references

This is a logical representation, not a mandatory database schema.

## 3.3 Source Traceability

Every extracted concept should retain available source information.

When students inspect a generated concept, they should be able to find its original textbook location.

The system should support references at page and, where practical, paragraph or text-span level.

# 4. Educational Analysis Engine

Before generating visuals, the system must understand the selected educational content.

## 4.1 Content Classification

Identify relevant information types:

- Definitions.
- Scientific processes.
- Classifications.
- Comparisons.
- Cause-and-effect relationships.
- Structures.
- Functions.
- Examples.
- Important facts.
- Explanatory relationships.

## 4.2 Concept Extraction

Each extracted concept should have:
- A clear title.
- Its original textbook explanation.
- Important supporting details.
- Its relationship to other concepts, where applicable.
- Source references.
- Confidence or verification information.

## 4.3 Information Preservation

Do not discard details simply because they appear difficult to visualize.

Important explanations may be displayed as supporting text alongside a diagram.

The system should distinguish between:
- Essential examinable information.
- Supporting explanations.
- Optional contextual information.

The classification must not be used to silently remove textbook content.

# 5. Visual Learning Engine

<badge color="success">Highest-priority feature</badge>

## 5.1 Core Behaviour

The visual engine receives structured educational information and generates an appropriate visual learning representation.

The output should:
- Communicate the main idea immediately.
- Organize related information spatially.
- Show relationships clearly.
- Preserve important details.
- Use meaningful visual cues.
- Remain readable.
- Be editable.
- Support source traceability.

## 5.2 Visual Planning

Before rendering, the system should determine:

1. What is the main learning objective?
2. What are the important concepts?
3. Which concepts depend on or relate to others?
4. What type of visual representation is suitable?
5. Which information needs emphasis?
6. Which supporting explanations must remain visible?

The visual plan should be structured and validated before rendering.

## 5.3 Visual Representation Types

The engine should support multiple representation types.

Examples:

**Process diagrams**
- Sequential stages.
- Directional connections.
- Explanations for individual stages.

**Classification diagrams**
- Parent-child relationships.
- Categories and subcategories.
- Distinct grouping.

**Comparison layouts**
- Side-by-side information.
- Similarities and differences.
- Consistent comparison criteria.

**Concept maps**
- Connected concepts.
- Meaningful relationships.
- Clearly labelled connections.

**Timelines**
- Chronological ordering.
- Events and descriptions.
- Important dates where applicable.

**Scientific structures**
- Labelled components.
- Structural relationships.
- Supporting explanations.

**Spatial learning scenes**
- Purposeful arrangement of objects.
- Visual grouping.
- Labels and explanatory annotations.

The engine should be extensible so new visual representations can be introduced without rewriting the entire system.

## 5.4 Layout Quality

The visual renderer must prevent:
- Overlapping elements.
- Clipped text.
- Broken connections.
- Excessively small labels.
- Unbalanced spacing.
- Unreadable diagrams.
- Unnecessary visual complexity.

Use deterministic layout logic wherever possible.

AI-generated positioning should not be trusted without validation.

## 5.5 Visual Memory Principles

Visuals should support memory through:
- Spatial organization.
- Distinctive grouping.
- Consistent color meaning.
- Visual hierarchy.
- Meaningful symbols.
- Clear relationships.
- Repeated visual conventions.

Avoid meaningless decoration.

A visual should make the information easier to understand and remember, not simply look attractive.

## 5.6 Regeneration

Students should be able to request a new representation if the current one is unsuitable.

Regeneration should preserve the original output until the student accepts the replacement.

Where practical, allow changing the visual representation type without reprocessing the entire PDF.

# 6. Diagram Editor

## 6.1 Selection and Editing

Students should be able to:
- Select individual elements.
- Edit labels and descriptions.
- Move elements.
- Resize elements where appropriate.
- Add new elements.
- Delete elements.
- Change visual properties.
- Add, remove or modify connections.

## 6.2 History

The editor should support:
- Undo.
- Redo.
- Save.
- Recovery of previous saved versions where practical.

## 6.3 Educational Integrity

Editing a visual must not silently remove its source references or important educational information.

When content is modified, the system should distinguish between original source-derived content and student-created additions.

## 6.4 Editor Architecture

Different diagram types may require different editing interactions.

Do not force every representation into one universal graph editor.

React Flow may be used for graph-oriented representations, with custom editors or renderers for other structures.

# 7. Coverage Verification

## 7.1 Purpose

The coverage checker compares source textbook information with generated learning material.

Its purpose is to help students identify missing or insufficiently explained concepts.

## 7.2 Coverage Categories

Each relevant concept should be classified as:

**Covered**
- The concept is represented accurately.
- Important required details are present.

**Partially covered**
- The concept is represented.
- Some important explanations or details are missing.

**Missing**
- The concept is not adequately represented.

## 7.3 Results

The interface should display:
- Concept name.
- Coverage status.
- Explanation for the classification.
- Missing information, if any.
- Relevant source references.

Students should be able to navigate from a coverage result to the associated learning material and source.

## 7.4 Reverification

After modifying learning material, students should be able to run coverage verification again.

Previously generated results must not be presented as current if the underlying material has changed.

# 8. Active Recall

## 8.1 Activity Generation

Generate activities based on the selected chapter or topic.

Initial activity types:

- Definition recall.
- Concept explanation.
- Process explanation.
- Relationship identification.
- Diagram reconstruction.

## 8.2 Answer Evaluation

Evaluate answers based on educational meaning.

The evaluator should:
- Recognize semantically correct answers.
- Identify missing key points.
- Identify factual inaccuracies.
- Preserve important terminology.
- Provide constructive feedback.

Do not require exact textbook wording for every answer.

## 8.3 Feedback

Students should receive:
- An indication of correctness.
- Important points they included.
- Important points they missed.
- Corrections where necessary.
- An opportunity to retry.

Feedback should explain educational mistakes rather than merely assigning a score.

## 8.4 Future Extensions

Potential later additions:
- Spaced repetition.
- Difficulty adjustment.
- Forgotten-concept tracking.
- Revision scheduling.
- Progress analytics.

These are not prerequisites for the first working recall system.

# 9. Workspace and Data Management

Each student should have isolated workspaces.

A workspace should organize:
- Uploaded PDFs.
- Chapters.
- Extracted content.
- Generated visual material.
- Edited diagrams.
- Coverage results.
- Recall activity history.

Students should be able to return to previous work without repeating the entire processing pipeline.

Saved work must remain associated with the correct user and workspace.

# 10. Cross-Feature Integration

The features must operate as one connected educational system.

Expected relationships:

- PDF processing supplies the chapter intelligence engine.
- Chapter intelligence supplies educational analysis.
- Educational analysis supplies visual generation.
- Visual generation supplies the diagram editor.
- Source content and learning material supply coverage verification.
- Structured educational information supplies active recall.

Changes to one feature should trigger appropriate updates in dependent features.

For example, modifying a diagram should make its previous coverage result stale until verification is performed again.

# 11. Error Handling

Every major feature should handle:
- Network failures.
- AI provider failures.
- Invalid structured outputs.
- PDF extraction errors.
- Missing source references.
- Interrupted processing.
- Save failures.
- Unexpected user input.

Errors must be understandable and recoverable wherever possible.

Do not display raw technical exceptions to ordinary students.

Record useful diagnostic information for development.

# 12. Feature Acceptance Philosophy

A feature is not complete merely because:
- Its interface exists.
- An API returns a response.
- A button works.
- A build succeeds.
- A test checks only a mocked response.

A feature must demonstrate its intended behaviour through appropriate tests and actual application verification.

For educational AI features, test:
- Accuracy.
- Completeness.
- Source traceability.
- Handling of incomplete information.
- Invalid output recovery.

For visual features, test:
- Layout correctness.
- Readability.
- Responsiveness.
- Editing behaviour.
- Persistence.

For integrated workflows, test the complete user journey.

---

# 13. Specification Governance

This document defines expected feature behaviour.

Implementation details should be documented in `ARCHITECTURE.md`.

Visual appearance should be documented in `DESIGN_GUIDELINES.md`.

Any major change to the expected behaviour of a feature must be recorded and approved.

Do not silently simplify a feature by removing its essential requirements.

When a requirement is ambiguous, identify the ambiguity and ask before making an irreversible decision.