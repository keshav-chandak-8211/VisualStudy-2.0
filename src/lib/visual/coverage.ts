import type { CoverageStatus } from "@/types/database";
import type { Diagram, VisualElement } from "./types";

export interface CoverageSourceConcept {
  id: string;
  title: string;
  content: string;
  conceptType: string;
  pageNumber: number;
  sourceSpanStart?: number;
  sourceSpanEnd?: number;
  confidence: number;
}

export interface CoverageEvidence {
  elementId: string;
  label: string;
  reason: string;
  score: number;
}

export interface CoverageFinding {
  conceptId: string;
  conceptTitle: string;
  status: CoverageStatus;
  explanation: string;
  missingDetails: string[];
  evidence: CoverageEvidence[];
  sourceRef: {
    pageNumber: number;
    sourceSpanStart?: number;
    sourceSpanEnd?: number;
  };
  score: number;
}

export interface CoverageReport {
  status: CoverageStatus;
  coveredCount: number;
  partialCount: number;
  missingCount: number;
  summary: string;
  findings: CoverageFinding[];
}

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "have",
  "in", "into", "is", "it", "its", "of", "on", "or", "that", "the", "their",
  "then", "this", "to", "with",
]);

function normalize(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stem(word: string): string {
  if (word.length > 5 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("ed")) return word.slice(0, -2);
  if (word.length > 4 && word.endsWith("s")) return word.slice(0, -1);
  return word;
}

function informativeWords(value: string): Set<string> {
  return new Set(
    normalize(value)
      .split(" ")
      .filter((word) => word.length > 2 && !STOP_WORDS.has(word))
      .map(stem),
  );
}

function similarity(a: string, b: string): number {
  const aWords = informativeWords(a);
  const bWords = informativeWords(b);
  if (!aWords.size || !bWords.size) return 0;
  let matches = 0;
  for (const word of aWords) {
    if (bWords.has(word)) matches += 1;
  }
  return matches / Math.max(aWords.size, bWords.size);
}

function elementText(element: VisualElement): string {
  switch (element.type) {
    case "node":
      return [element.label, element.sublabel].filter(Boolean).join(" ");
    case "edge":
      return [element.label, element.metadata?.relation].filter(Boolean).join(" ");
    case "group":
      return element.label;
    case "label":
      return element.text;
    case "annotation":
      return element.text;
    case "image":
      return [element.alt, element.src].filter(Boolean).join(" ");
  }
}

function splitRequiredDetails(content: string): string[] {
  return content
    .split(/(?<=[.!?])\s+|;\s+/)
    .map((item) => item.trim())
    .filter((item) => item.length > 8);
}

export function evaluateCoverage(
  sourceConcepts: CoverageSourceConcept[],
  diagram: Diagram,
): CoverageReport {
  const findings = sourceConcepts.map<CoverageFinding>((concept) => {
    const evidence = diagram.elements
      .map((element) => {
        const text = elementText(element);
        if (!text.trim()) return null;
        const titleScore = similarity(concept.title, text);
        const detailScore = similarity(concept.content, text);
        const score = Math.max(titleScore * 0.75 + detailScore * 0.25, detailScore);
        if (score < 0.18) return null;
        return {
          elementId: element.id,
          label: text,
          reason:
            titleScore >= detailScore
              ? "Concept identity matches the learning element."
              : "Supporting explanation matches the source concept.",
          score: Math.min(1, score),
        };
      })
      .filter((item): item is CoverageEvidence => item !== null)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    const detailParts = splitRequiredDetails(concept.content);
    const missingDetails = detailParts.filter((detail) => {
      const detailWords = informativeWords(detail);
      if (!detailWords.size) return false;
      return !diagram.elements.some((element) => {
        const text = elementText(element);
        const words = informativeWords(text);
        let matches = 0;
        for (const word of detailWords) if (words.has(word)) matches += 1;
        return detailWords.size === 1
          ? matches === 1
          : matches / detailWords.size >= 0.55;
      });
    });

    const bestScore = evidence[0]?.score ?? 0;
    const titleWords = informativeWords(concept.title);
    const titleMatched = titleWords.size > 0 && evidence.some((item) =>
      informativeWords(item.label).has(Array.from(titleWords)[0]),
    );
    const contentWords = informativeWords(concept.content);
    const learningWords = new Set(
      diagram.elements.flatMap((element) =>
        Array.from(informativeWords(elementText(element))),
      ),
    );
    let learningMatches = 0;
    for (const word of contentWords) if (learningWords.has(word)) learningMatches += 1;
    const aggregateDetailCoverage =
      contentWords.size > 0 ? learningMatches / contentWords.size : bestScore;
    const detailCoverage = detailParts.length
      ? Math.max(1 - missingDetails.length / detailParts.length, aggregateDetailCoverage)
      : bestScore;

    let status: CoverageStatus;
    if (titleMatched && detailCoverage >= 0.7 && bestScore >= 0.35) {
      status = "covered";
    } else if (bestScore >= 0.18 || detailCoverage >= 0.35) {
      status = "partial";
    } else {
      status = "missing";
    }

    const score = Math.min(1, bestScore * 0.55 + detailCoverage * 0.45);
    const explanation =
      status === "covered"
        ? "The concept name and important source explanation are represented in the learning material."
        : status === "partial"
          ? "The concept is represented, but one or more important details need verification or preservation."
          : "The concept name or sufficient educational explanation is not represented.";

    return {
      conceptId: concept.id,
      conceptTitle: concept.title,
      status,
      explanation,
      missingDetails,
      evidence,
      sourceRef: {
        pageNumber: concept.pageNumber,
        ...(concept.sourceSpanStart ? { sourceSpanStart: concept.sourceSpanStart } : {}),
        ...(concept.sourceSpanEnd ? { sourceSpanEnd: concept.sourceSpanEnd } : {}),
      },
      score,
    };
  });

  const coveredCount = findings.filter((finding) => finding.status === "covered").length;
  const partialCount = findings.filter((finding) => finding.status === "partial").length;
  const missingCount = findings.filter((finding) => finding.status === "missing").length;
  const status: CoverageStatus =
    missingCount > 0 ? "missing" : partialCount > 0 ? "partial" : "covered";
  const summary =
    findings.length === 0
      ? "No extracted source concepts are available to verify."
      : `${coveredCount} covered, ${partialCount} partially covered, ${missingCount} missing.`;

  return { status, coveredCount, partialCount, missingCount, summary, findings };
}
