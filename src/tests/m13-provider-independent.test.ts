// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MockAIProvider } from "@/lib/ai/mock-provider";
import { VisualPlannerPromptSchema } from "@/lib/ai/types";
import { extractPdfText } from "@/lib/pdf/extract";
import {
  evaluateRecallAnswer,
  generateRecallQuestions,
  type RecallConcept,
} from "@/lib/recall/engine";
import { MockVisualPlanner } from "@/lib/visual/planner";
import type { VisualPlannerInput } from "@/lib/visual/types";

const ncertPdfPath = process.env.M13_NCERT_PDF_PATH;

describe("M13 provider-independent learning workflow", () => {
  it("extracts page-traceable concepts and verifies mock diagram and recall flows", async () => {
    const sourceText = [
      "[page 1]",
      "Chapter 6: Life Processes",
      "Nutrition is defined as the process of obtaining food for life processes.",
      "Photosynthesis causes glucose production in green plants.",
      "[page 2]",
      "Respiration leads to energy release inside cells.",
      "Excretion is the process of removing waste substances.",
    ].join("\n");
    const provider = new MockAIProvider();
    const structure = await provider.extractStructure(sourceText, 2);

    expect(structure.chapters[0].pageNumber).toBe(1);
    expect(structure.concepts.map((concept) => concept.pageNumber)).toEqual([
      1, 1, 2, 2,
    ]);
    expect(structure.relationships.length).toBeGreaterThan(0);
    for (const relationship of structure.relationships) {
      const source = structure.concepts.find(
        (concept) => concept.conceptNumber === relationship.sourceConceptNumber,
      );
      const target = structure.concepts.find(
        (concept) => concept.conceptNumber === relationship.targetConceptNumber,
      );
      expect(source).toBeDefined();
      expect(target).toBeDefined();
      expect(source?.pageNumber).toBe(target?.pageNumber);
      expect(relationship.sourceSpanStart).toBe(source?.pageNumber);
    }

    const planInput: VisualPlannerInput = {
      documentId: "ncert-test-document",
      documentTitle: "Life Processes",
      pageCount: 2,
      concepts: structure.concepts.map((concept) => ({
        ...concept,
        id: `concept-${concept.conceptNumber}`,
      })),
      relationships: structure.relationships,
      chapters: structure.chapters,
      sections: structure.sections,
      topics: structure.topics,
    };
    const diagram = await new MockVisualPlanner().plan(planInput);
    const diagramNodes = diagram.elements.filter((element) => element.type === "node");
    expect(diagramNodes.length).toBeGreaterThan(0);
    for (const node of diagramNodes) {
      expect(node.sourceRef?.documentId).toBe(planInput.documentId);
      expect(node.sourceRef?.pageNumber).toBeGreaterThan(0);
      expect(node.sourceRef?.conceptIds?.[0]).toMatch(/^concept-\d+$/);
    }

    const providerPlan = await provider.generateVisualPlan();
    const validatedPlan = VisualPlannerPromptSchema.safeParse(providerPlan);
    expect(validatedPlan.success).toBe(true);
    if (validatedPlan.success) {
      expect(validatedPlan.data.elements.filter((element) => element.type === "edge"))
        .toHaveLength(2);
    }

    const recallConcepts: RecallConcept[] = structure.concepts.map((concept) => ({
      ...concept,
      id: `concept-${concept.conceptNumber}`,
    }));
    const questions = generateRecallQuestions(recallConcepts);
    expect(questions.length).toBe(recallConcepts.length);
    for (const question of questions) {
      const sourceConcept = recallConcepts.find(
        (concept) => concept.id === question.conceptId,
      );
      expect(question.sourceRef.pageNumber).toBe(sourceConcept?.pageNumber);
      const evaluation = evaluateRecallAnswer(question, question.expectedAnswer);
      expect(evaluation.correct).toBe(true);
      expect(evaluation.missingPoints).toEqual([]);
    }
  });
});

describe.runIf(Boolean(ncertPdfPath))("M13 actual NCERT PDF traceability", () => {
  it("keeps mock-extracted concept evidence on the corresponding PDF page", async () => {
    const pdf = readFileSync(ncertPdfPath!);
    const extraction = await extractPdfText(pdf);
    const structure = await new MockAIProvider().extractStructure(
      extraction.fullText,
      extraction.pageCount,
    );

    expect(extraction.pageCount).toBeGreaterThan(0);
    expect(structure.concepts.length).toBeGreaterThan(0);
    for (const concept of structure.concepts) {
      const sourcePage = extraction.pages[concept.pageNumber - 1];
      expect(sourcePage).toBeDefined();
      expect(sourcePage?.text).toContain(concept.content);
    }
    for (const relationship of structure.relationships) {
      const source = structure.concepts.find(
        (concept) => concept.conceptNumber === relationship.sourceConceptNumber,
      );
      const target = structure.concepts.find(
        (concept) => concept.conceptNumber === relationship.targetConceptNumber,
      );
      expect(source?.pageNumber).toBe(target?.pageNumber);
      expect(relationship.sourceSpanStart).toBe(source?.pageNumber);
    }
  }, 30000);
});
