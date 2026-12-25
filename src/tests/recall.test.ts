import { describe, expect, it } from "vitest";
import {
  evaluateRecallAnswer,
  generateRecallQuestions,
  type RecallConcept,
} from "@/lib/recall/engine";

const concept: RecallConcept = {
  id: "concept-1",
  conceptNumber: 1,
  conceptType: "process",
  title: "Photosynthesis",
  content: "Photosynthesis converts light energy into chemical energy in chloroplasts.",
  pageNumber: 6,
  confidence: 0.9,
};

describe("M9 active recall", () => {
  it("generates source-grounded question types", () => {
    const questions = generateRecallQuestions([concept, { ...concept, id: "concept-2", conceptNumber: 2 }], 2);
    expect(questions).toHaveLength(2);
    expect(questions[0].prompt).toContain("Define Photosynthesis");
    expect(questions[0].sourceRef.pageNumber).toBe(6);
  });

  it("accepts valid paraphrasing and reports score", () => {
    const question = generateRecallQuestions([concept])[0];
    const evaluation = evaluateRecallAnswer(
      question,
      "Photosynthesis changes light energy into chemical energy inside chloroplasts.",
    );
    expect(evaluation.score).toBeGreaterThanOrEqual(0.65);
  });

  it("identifies missing marking points", () => {
    const question = generateRecallQuestions([concept])[0];
    const evaluation = evaluateRecallAnswer(question, "It is a process.");
    expect(evaluation.correct).toBe(false);
    expect(evaluation.missingPoints.length).toBeGreaterThan(0);
    expect(evaluation.feedback).toContain("Missing");
  });

  it("returns retryable feedback", () => {
    const question = generateRecallQuestions([concept])[0];
    const evaluation = evaluateRecallAnswer(question, "");
    expect(evaluation.score).toBe(0);
    expect(evaluation.feedback.length).toBeGreaterThan(0);
  });
});
