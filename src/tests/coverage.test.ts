import { describe, expect, it } from "vitest";
import { evaluateCoverage } from "@/lib/visual/coverage";
import type { Diagram } from "@/lib/visual/types";

function diagramWithText(labels: string[]): Diagram {
  const now = "2026-12-25T00:00:00.000Z";
  return {
    id: "coverage-diagram",
    metadata: {
      title: "Coverage test",
      visualType: "process",
      sourceDocumentId: "document-1",
      createdAt: now,
      updatedAt: now,
      version: 1,
    },
    elements: labels.map((label, index) => ({
      id: `node-${index}`,
      type: "node",
      position: { x: 100 + index * 180, y: 100 },
      size: { width: 160, height: 80 },
      label,
      nodeType: "process-step",
      sourceRef: { documentId: "document-1", pageNumber: 6, confidence: 0.9 },
    })),
  };
}

describe("M8 coverage evaluation", () => {
  it("marks a concept covered when its identity and details are represented", () => {
    const report = evaluateCoverage(
      [{
        id: "concept-1",
        title: "Photosynthesis",
        content: "Photosynthesis converts light energy into chemical energy in chloroplasts.",
        conceptType: "process",
        pageNumber: 6,
        confidence: 0.9,
      }],
      diagramWithText(["Photosynthesis", "Light energy", "Chemical energy", "Chloroplast"]),
    );
    expect(report.status).toBe("covered");
    expect(report.coveredCount).toBe(1);
  });

  it("identifies missing details instead of relying on title matching", () => {
    const report = evaluateCoverage(
      [{
        id: "concept-1",
        title: "Photosynthesis",
        content: "Photosynthesis occurs in chloroplasts. Carbon dioxide and water are converted into glucose and oxygen.",
        conceptType: "process",
        pageNumber: 6,
        confidence: 0.9,
      }],
      diagramWithText(["Photosynthesis"]),
    );
    expect(report.status).toBe("partial");
    expect(report.findings[0].missingDetails.length).toBeGreaterThan(0);
  });

  it("marks an unrelated concept missing", () => {
    const report = evaluateCoverage(
      [{
        id: "concept-1",
        title: "Respiration",
        content: "Respiration releases energy from glucose in living cells.",
        conceptType: "process",
        pageNumber: 7,
        confidence: 0.9,
      }],
      diagramWithText(["Sunlight", "Glucose"]),
    );
    expect(report.status).toBe("missing");
  });
});
