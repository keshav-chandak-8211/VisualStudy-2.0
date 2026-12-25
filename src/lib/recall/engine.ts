import type { RecallQuestionType } from "@/types/database";

export interface RecallConcept {
  id: string;
  conceptNumber: number;
  conceptType: string;
  title: string;
  content: string;
  pageNumber: number;
  sourceSpanStart?: number;
  sourceSpanEnd?: number;
  confidence: number;
}

export interface RecallQuestion {
  conceptId: string;
  questionType: RecallQuestionType;
  prompt: string;
  expectedAnswer: string;
  sourceRef: {
    pageNumber: number;
    sourceSpanStart?: number;
    sourceSpanEnd?: number;
  };
}

export interface RecallEvaluation {
  score: number;
  correct: boolean;
  missingPoints: string[];
  includedPoints: string[];
  feedback: string;
}

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has",
  "in", "into", "is", "it", "its", "of", "on", "or", "the", "their", "to",
  "with",
]);

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
}

function words(value: string): Set<string> {
  return new Set(
    normalize(value)
      .split(" ")
      .filter((word) => word.length > 2 && !STOP_WORDS.has(word)),
  );
}

function splitPoints(answer: string): string[] {
  return answer
    .split(/(?<=[.!?])\s+|;\s+|,\s+(?=(?:and\s+)?(?:the|which|that|where|while))/i)
    .map((point) => point.trim())
    .filter((point) => point.length >= 8);
}

export function generateRecallQuestions(
  concepts: RecallConcept[],
  limit = 8,
): RecallQuestion[] {
  return concepts.slice(0, limit).map((concept, index) => {
    const questionType: RecallQuestionType =
      index % 5 === 0
        ? "definition"
        : index % 5 === 1
          ? "process"
          : index % 5 === 2
            ? "relationship"
            : index % 5 === 3
              ? "diagram-reconstruction"
              : "concept";

    const prompt =
      questionType === "definition"
        ? `Define ${concept.title}.`
        : questionType === "process"
          ? `Explain the process or sequence described by ${concept.title}.`
          : questionType === "relationship"
            ? `Explain the relationship described by ${concept.title}.`
            : questionType === "diagram-reconstruction"
              ? `Reconstruct the key points for ${concept.title} in a short labelled explanation.`
              : `Explain ${concept.title} and its important details.`;

    return {
      conceptId: concept.id,
      questionType,
      prompt,
      expectedAnswer: concept.content,
      sourceRef: {
        pageNumber: concept.pageNumber,
        ...(concept.sourceSpanStart ? { sourceSpanStart: concept.sourceSpanStart } : {}),
        ...(concept.sourceSpanEnd ? { sourceSpanEnd: concept.sourceSpanEnd } : {}),
      },
    };
  });
}

export function evaluateRecallAnswer(
  question: RecallQuestion,
  answer: string,
): RecallEvaluation {
  const normalizedAnswer = normalize(answer);
  const expectedWords = words(question.expectedAnswer);
  const answerWords = words(normalizedAnswer);
  const titleWords = words(question.prompt.match(/(?:Define|Explain|relationship described by|for)\s+(.+?)(?:\.|$)/i)?.[1] ?? "");

  let coveredCount = 0;
  const includedPoints: string[] = [];
  const missingPoints: string[] = [];

  for (const point of splitPoints(question.expectedAnswer)) {
    const pointWords = words(point);
    let matches = 0;
    for (const word of pointWords) if (answerWords.has(word)) matches += 1;
    const pointCoverage = pointWords.size ? matches / pointWords.size : 0;
    if (pointCoverage >= 0.55) {
      coveredCount += 1;
      includedPoints.push(point);
    } else {
      missingPoints.push(point);
    }
  }

  let matches = 0;
  for (const word of expectedWords) if (answerWords.has(word)) matches += 1;
  const semanticScore = expectedWords.size ? matches / expectedWords.size : 0;

  let titleMatches = 0;
  for (const word of titleWords) if (answerWords.has(word)) titleMatches += 1;
  const titleScore = titleWords.size ? titleMatches / titleWords.size : 1;

  const pointCoverage =
    splitPoints(question.expectedAnswer).length
      ? coveredCount / splitPoints(question.expectedAnswer).length
      : 0;
  const score = Math.min(1, semanticScore * 0.45 + pointCoverage * 0.45 + titleScore * 0.1);
  const correct = score >= 0.65 && missingPoints.length === 0;

  const feedback =
    missingPoints.length === 0
      ? "You covered the important marking points. Review the source reference once to confirm terminology."
      : `Your answer included ${includedPoints.length} important point(s). Missing: ${missingPoints.join("; ")}`;

  return { score, correct, missingPoints, includedPoints, feedback };
}
