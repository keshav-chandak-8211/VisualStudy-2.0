import { describe, expect, it } from "vitest";
import { evaluateCoverage } from "@/lib/visual/coverage";
import { evaluateRecallAnswer, generateRecallQuestions } from "@/lib/recall/engine";
import type { Diagram } from "@/lib/visual/types";

function diagram(labels: string[]): Diagram {
  return {
    id: "cbse-quality",
    metadata: {
      title: "CBSE quality fixture",
      visualType: "process",
      sourceDocumentId: "cbse-6",
      createdAt: "2026-12-26T00:00:00.000Z",
      updatedAt: "2026-12-26T00:00:00.000Z",
      version: 1,
    },
    elements: labels.map((label, index) => ({
      id: `node-${index}`,
      type: "node",
      position: { x: 120 + index * 180, y: 120 },
      size: { width: 170, height: 90 },
      label,
      nodeType: "process-step",
      sourceRef: { documentId: "cbse-6", pageNumber: 6, confidence: 0.9 },
    })),
  };
}

describe("Representative CBSE educational quality", () => {
  it("measures covered, partial, and missing photosynthesis coverage", () => {
    const concepts = [
      {
        id: "photosynthesis",
        title: "Photosynthesis",
        content: "Photosynthesis occurs in chloroplasts. Light energy is converted into chemical energy. Carbon dioxide and water are converted into carbohydrates.",
        conceptType: "process",
        pageNumber: 6,
        confidence: 0.9,
      },
      {
        id: "stomata",
        title: "Stomata",
        content: "Stomata are pores for gas exchange and are opened and closed by guard cells.",
        conceptType: "relationship",
        pageNumber: 7,
        confidence: 0.9,
      },
    ];
    const complete = evaluateCoverage(concepts, diagram([
      "Photosynthesis",
      "Chloroplast",
      "Light energy",
      "Chemical energy",
      "Carbon dioxide",
      "Water",
      "Carbohydrates",
      "Stomata",
      "Gas exchange",
      "Guard cells",
    ]));
    const missing = evaluateCoverage(concepts, diagram(["Photosynthesis"]));
    expect(complete.coveredCount + complete.partialCount).toBeGreaterThan(0);
    expect(missing.missingCount).toBeGreaterThanOrEqual(1);
  });

  it("accepts semantically valid paraphrasing and identifies missing CBSE points", () => {
    const concept = {
      id: "photosynthesis",
      conceptNumber: 1,
      conceptType: "process",
      title: "Photosynthesis",
      content: "Photosynthesis occurs in chloroplasts. It converts light energy into chemical energy. Carbon dioxide and water form carbohydrates.",
      pageNumber: 6,
      confidence: 0.9,
    };
    const question = generateRecallQuestions([concept])[0];
    const valid = evaluateRecallAnswer(
      question,
      "In chloroplasts, photosynthesis changes light energy into chemical energy and uses carbon dioxide and water to make carbohydrates.",
    );
    const weak = evaluateRecallAnswer(question, "Plants make food.");
    expect(valid.score).toBeGreaterThanOrEqual(0.65);
    expect(valid.correct).toBe(true);
    expect(weak.correct).toBe(false);
    expect(weak.missingPoints.length).toBeGreaterThan(0);
  });

  it("preserves essential terminology in feedback", () => {
    const concept = {
      id: "stomata",
      conceptNumber: 2,
      conceptType: "relationship",
      title: "Stomata",
      content: "Stomata are pores for gas exchange and are opened and closed by guard cells.",
      pageNumber: 7,
      confidence: 0.9,
    };
    const question = generateRecallQuestions([concept])[0];
    const evaluation = evaluateRecallAnswer(question, "They help with gases.");
    expect(evaluation.feedback).toContain("Missing");
  });
});
