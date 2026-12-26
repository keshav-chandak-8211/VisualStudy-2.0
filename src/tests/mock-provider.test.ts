import { describe, expect, it, beforeEach } from "vitest";
import { MockAIProvider } from "@/lib/ai/mock-provider";

describe("MockAIProvider", () => {
  let provider: MockAIProvider;

  beforeEach(() => {
    provider = new MockAIProvider();
  });

  it("returns structured extraction result", async () => {
    const text = "Chapter 1: Introduction\n\nSection 1.1: Basics\n\nForce is defined as a push or pull.";
    const result = await provider.extractStructure(text, 5);

    expect(result).toHaveProperty("chapters");
    expect(result).toHaveProperty("sections");
    expect(result).toHaveProperty("topics");
    expect(result).toHaveProperty("concepts");
    expect(result).toHaveProperty("relationships");
    expect(Array.isArray(result.chapters)).toBe(true);
    expect(Array.isArray(result.sections)).toBe(true);
    expect(Array.isArray(result.topics)).toBe(true);
    expect(Array.isArray(result.concepts)).toBe(true);
    expect(Array.isArray(result.relationships)).toBe(true);
  });

  it("detects chapters from 'Chapter X' pattern", async () => {
    const text = "Chapter 1: Mechanics\n\nContent here.\n\nChapter 2: Thermodynamics\n\nMore content.";
    const result = await provider.extractStructure(text, 10);

    expect(result.chapters.length).toBeGreaterThanOrEqual(1);
    expect(result.chapters[0].chapterNumber).toBe(1);
    expect(result.chapters[0].title).toContain("Mechanics");
  });

  it("uses explicit PDF page markers for source references", async () => {
    const text = [
      "[page 2]",
      "Chapter 6: Life Processes",
      "Nutrition is the process by which organisms obtain food.",
      "[page 8]",
      "Respiration causes energy release in cells.",
    ].join("\n");
    const result = await provider.extractStructure(text, 13);

    expect(result.chapters[0].pageNumber).toBe(2);
    expect(result.concepts.map((concept) => concept.pageNumber)).toEqual([2, 8]);
    expect(result.concepts.map((concept) => concept.sourceSpanStart)).toEqual([2, 8]);
  });

  it("detects sections from numbered pattern", async () => {
    const text = "Chapter 1: Test\n\n1.1 Introduction\n\nContent.\n\n1.2 Details\n\nMore content.";
    const result = await provider.extractStructure(text, 5);

    expect(result.sections.length).toBeGreaterThanOrEqual(1);
    expect(result.sections[0].sectionNumber).toBe(1);
  });

  it("extracts definition concepts", async () => {
    const text = "Force is defined as a push or pull that changes motion.";
    const result = await provider.extractStructure(text, 3);

    const definitionConcepts = result.concepts.filter((c) => c.conceptType === "definition");
    expect(definitionConcepts.length).toBeGreaterThan(0);
  });

  it("extracts process concepts", async () => {
    const text = "The process involves first observing, then hypothesizing, finally experimenting.";
    const result = await provider.extractStructure(text, 3);

    const processConcepts = result.concepts.filter((c) => c.conceptType === "process");
    expect(processConcepts.length).toBeGreaterThan(0);
  });

  it("extracts classification concepts", async () => {
    const text = "Forces are classified into contact forces and non-contact forces.";
    const result = await provider.extractStructure(text, 3);

    const classificationConcepts = result.concepts.filter((c) => c.conceptType === "classification");
    expect(classificationConcepts.length).toBeGreaterThan(0);
  });

  it("extracts comparison concepts", async () => {
    const text = "Mass vs weight: mass is constant while weight varies with gravity.";
    const result = await provider.extractStructure(text, 3);

    const comparisonConcepts = result.concepts.filter((c) => c.conceptType === "comparison");
    expect(comparisonConcepts.length).toBeGreaterThan(0);
  });

  it("extracts relationship concepts", async () => {
    const text = "Force causes acceleration according to Newton's second law.";
    const result = await provider.extractStructure(text, 3);

    const relationshipConcepts = result.concepts.filter((c) => c.conceptType === "relationship");
    expect(relationshipConcepts.length).toBeGreaterThan(0);
  });

  it("creates relationships between co-occurring concepts", async () => {
    const text = [
      "[page 4]",
      "Force causes acceleration according to Newton's second law.",
      "Acceleration leads to a change in velocity under applied force.",
    ].join("\n");
    const result = await provider.extractStructure(text, 4);

    expect(result.relationships).toEqual([
      expect.objectContaining({
        sourceConceptNumber: 1,
        targetConceptNumber: 2,
        relationshipType: "co-occurs",
        sourceSpanStart: 4,
        sourceSpanEnd: 4,
      }),
    ]);
  });

  it("assigns page numbers based on position in text", async () => {
    const text = "Page 1 content.\n\nPage 2 content with Chapter 2: New Chapter.\n\nPage 3 more content.";
    const result = await provider.extractStructure(text, 3);

    expect(result.chapters[0].pageNumber).toBeGreaterThanOrEqual(1);
    expect(result.chapters[0].pageNumber).toBeLessThanOrEqual(3);
  });

  it("returns confidence scores between 0 and 1", async () => {
    const text = "Chapter 1: Test";
    const result = await provider.extractStructure(text, 5);

    for (const chapter of result.chapters) {
      expect(chapter.confidence).toBeGreaterThanOrEqual(0);
      expect(chapter.confidence).toBeLessThanOrEqual(1);
    }
    for (const concept of result.concepts) {
      expect(concept.confidence).toBeGreaterThanOrEqual(0);
      expect(concept.confidence).toBeLessThanOrEqual(1);
    }
  });

  it("provides source span references", async () => {
    const text = "Chapter 1: Start\n\nContent in middle.\n\nChapter 2: End";
    const result = await provider.extractStructure(text, 10);

    for (const chapter of result.chapters) {
      expect(chapter.sourceSpanStart).toBeDefined();
      expect(chapter.sourceSpanEnd).toBeDefined();
      expect(chapter.sourceSpanStart!).toBeLessThanOrEqual(chapter.sourceSpanEnd!);
    }
  });
});