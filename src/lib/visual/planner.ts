import { z } from "zod";
import {
  VisualPlan,
  VisualTypeEnum,
  VisualType,
  VisualPlannerInput,
  VisualPlanner,
  SourceRef,
  VisualEdge,
  VisualTypeSelectionCriteria,
} from "./types";
import { getAIProvider } from "@/lib/ai";

/**
 * Provider-agnostic AI visual planner.
 * Selects appropriate visual type and generates structured visual plans.
 */

// ============================================================================
// Visual Type Selection Logic
// ============================================================================

export function selectVisualType(input: VisualPlannerInput): VisualType {
  const scores: VisualTypeSelectionCriteria[] = [];

  // Count concept types
  const conceptTypeCounts = new Map<string, number>();
  for (const c of input.concepts) {
    conceptTypeCounts.set(c.conceptType, (conceptTypeCounts.get(c.conceptType) || 0) + 1);
  }

  // Count relationship types
  const relationshipTypeCounts = new Map<string, number>();
  for (const r of input.relationships) {
    relationshipTypeCounts.set(r.relationshipType, (relationshipTypeCounts.get(r.relationshipType) || 0) + 1);
  }

  // Process detection
  const processScore = calculateProcessScore(conceptTypeCounts, relationshipTypeCounts, input);
  scores.push({
    visualType: "process",
    score: processScore,
    reasoning: "Sequential steps, procedures, or causal chains detected",
    matchedConceptTypes: ["process"],
    matchedRelationshipTypes: ["leads-to", "causes", "sequence", "first", "then", "finally"],
  });

  // Classification detection
  const classificationScore = calculateClassificationScore(conceptTypeCounts, relationshipTypeCounts, input);
  scores.push({
    visualType: "classification",
    score: classificationScore,
    reasoning: "Hierarchical categories, types, or taxonomies detected",
    matchedConceptTypes: ["classification"],
    matchedRelationshipTypes: ["is-a", "part-of", "category", "type", "classified-as"],
  });

  // Comparison detection
  const comparisonScore = calculateComparisonScore(conceptTypeCounts, relationshipTypeCounts, input);
  scores.push({
    visualType: "comparison",
    score: comparisonScore,
    reasoning: "Side-by-side comparison of entities with shared dimensions",
    matchedConceptTypes: ["comparison"],
    matchedRelationshipTypes: ["versus", "compared-to", "differs-from", "similar-to"],
  });

  // Concept map detection
  const conceptMapScore = calculateConceptMapScore(conceptTypeCounts, relationshipTypeCounts, input);
  scores.push({
    visualType: "concept-map",
    score: conceptMapScore,
    reasoning: "Network of interconnected concepts with diverse relationships",
    matchedConceptTypes: ["definition", "process", "relationship", "principle"],
    matchedRelationshipTypes: ["related-to", "causes", "enables", "requires", "example-of"],
  });

  // Timeline detection
  const timelineScore = calculateTimelineScore(conceptTypeCounts, relationshipTypeCounts, input);
  scores.push({
    visualType: "timeline",
    score: timelineScore,
    reasoning: "Chronological sequence of dated events or discoveries",
    matchedConceptTypes: ["process", "definition"],
    matchedRelationshipTypes: ["precedes", "follows", "era", "period"],
  });

  // Scientific structure detection
  const structureScore = calculateStructureScore(conceptTypeCounts, relationshipTypeCounts, input);
  scores.push({
    visualType: "scientific-structure",
    score: structureScore,
    reasoning: "Anatomical, molecular, or mechanical structures with parts",
    matchedConceptTypes: ["definition", "classification"],
    matchedRelationshipTypes: ["part-of", "contains", "connects-to"],
  });

  // Labelled diagram detection
  const labelledScore = calculateLabelledScore(conceptTypeCounts, relationshipTypeCounts);
  scores.push({
    visualType: "labelled-diagram",
    score: labelledScore,
    reasoning: "Spatial reference with labelled regions",
    matchedConceptTypes: ["definition"],
    matchedRelationshipTypes: ["located-at", "region-of"],
  });

  // Spatial scene detection
  const spatialScore = calculateSpatialScore(conceptTypeCounts, relationshipTypeCounts, input);
  scores.push({
    visualType: "spatial-scene",
    score: spatialScore,
    reasoning: "Geographic, orbital, or field-based spatial relationships",
    matchedConceptTypes: ["definition", "process"],
    matchedRelationshipTypes: ["orbits", "adjacent-to", "visible-from", "field"],
  });

  // Sort by score descending
  scores.sort((a, b) => b.score - a.score);

  // Return highest scoring type (minimum threshold 0.3)
  const best = scores[0];
  if (best && best.score >= 0.3) {
    return best.visualType;
  }

  // Default to concept-map for general educational content
  return "concept-map";
}

function calculateProcessScore(
  conceptTypes: Map<string, number>,
  relationshipTypes: Map<string, number>,
  input: VisualPlannerInput
): number {
  let score = 0;
  if (conceptTypes.get("process") || 0 > 0) score += 0.5;
  if (conceptTypes.get("definition") || 0 > 1) score += 0.2;
  const seqRels = ["leads-to", "causes", "sequence", "first", "then", "finally", "next", "step"];
  for (const rel of seqRels) {
    if (relationshipTypes.get(rel) || 0 > 0) score += 0.1;
  }
  // Check for sequential language in content
  for (const c of input.concepts) {
    const content = c.content.toLowerCase();
    if (/\b(step|first|then|next|finally|procedure|method|sequence)\b/.test(content)) {
      score += 0.1;
      break;
    }
  }
  return Math.min(score, 1);
}

function calculateClassificationScore(
  conceptTypes: Map<string, number>,
  relationshipTypes: Map<string, number>,
  input: VisualPlannerInput
): number {
  let score = 0;
  if (conceptTypes.get("classification") || 0 > 0) score += 0.6;
  const classRels = ["is-a", "part-of", "category", "type", "classified-as", "subtype", "kind-of"];
  for (const rel of classRels) {
    if (relationshipTypes.get(rel) || 0 > 0) score += 0.15;
  }
  // Check for classification language
  for (const c of input.concepts) {
    const content = c.content.toLowerCase();
    if (/\b(types of|categories|classified|kinds of|subtypes|varieties)\b/.test(content)) {
      score += 0.2;
      break;
    }
  }
  return Math.min(score, 1);
}

function calculateComparisonScore(
  conceptTypes: Map<string, number>,
  relationshipTypes: Map<string, number>,
  input: VisualPlannerInput
): number {
  let score = 0;
  if (conceptTypes.get("comparison") || 0 > 0) score += 0.6;
  const compRels = ["versus", "compared-to", "differs-from", "similar-to", "contrast", "vs"];
  for (const rel of compRels) {
    if (relationshipTypes.get(rel) || 0 > 0) score += 0.2;
  }
  // Check for comparison language
  for (const c of input.concepts) {
    const content = c.content.toLowerCase();
    if (/\b(versus|vs\.|compared|contrast|difference|similar|unlike)\b/.test(content)) {
      score += 0.2;
      break;
    }
  }
  // Multiple items of same type suggests comparison
  const typeCounts = new Map<string, number>();
  for (const c of input.concepts) {
    typeCounts.set(c.conceptType, (typeCounts.get(c.conceptType) || 0) + 1);
  }
  if (Math.max(...typeCounts.values()) >= 3) score += 0.1;
  return Math.min(score, 1);
}

function calculateConceptMapScore(
  conceptTypes: Map<string, number>,
  relationshipTypes: Map<string, number>,
  input: VisualPlannerInput
): number {
  let score = 0.2; // Base score - concept map is general purpose
  const diverseTypes = conceptTypes.size;
  if (diverseTypes >= 3) score += 0.3;
  if (diverseTypes >= 5) score += 0.2;
  const relCount = Array.from(relationshipTypes.values()).reduce((a, b) => a + b, 0);
  if (relCount >= input.concepts.length * 0.5) score += 0.2;
  if (relCount >= input.concepts.length) score += 0.2;
  // Boost for concept-map typical relationships
  const cmRels = ["related-to", "contains", "example-of", "enables", "requires", "causes"];
  for (const rel of cmRels) {
    const count = relationshipTypes.get(rel) || 0;
    if (count > 0) score += 0.1 * Math.min(count, 3);
  }
  return Math.min(score, 1);
}

function calculateTimelineScore(
  conceptTypes: Map<string, number>,
  relationshipTypes: Map<string, number>,
  input: VisualPlannerInput
): number {
  let score = 0;
  const timeRels = ["precedes", "follows", "era", "period", "date", "year", "century", "before", "after"];
  for (const rel of timeRels) {
    const count = relationshipTypes.get(rel) || 0;
    if (count > 0) score += 0.2 * Math.min(count, 3);
  }
  // Check for dates in concepts - support various formats: 1953, 3.5 BYA, 540 MYA, 65 MYA, etc.
  let datedConcepts = 0;
  for (const c of input.concepts) {
    // Match: 4-digit years, or numbers with BYA/MYA/KYA/BCE/CE/AD/BC, or "century"/"decade"/"period"/"era"
    if (/\b\d{4}\b|\b\d+(?:\.\d+)?\s*(?:BYA|MYA|KYA|BCE|CE|AD|BC)\b|\b(?:century|decade|year|period|era|billion|million|thousand)\b/i.test(c.content)) {
      datedConcepts++;
    }
  }
  if (datedConcepts >= 3) score += 0.4;
  if (datedConcepts >= 5) score += 0.2;
  return Math.min(score, 1);
}

function calculateStructureScore(
  conceptTypes: Map<string, number>,
  relationshipTypes: Map<string, number>,
  input: VisualPlannerInput
): number {
  let score = 0;
  // "contains" is common in concept maps too, so weight it lower
  const structRels = [
    { rel: "part-of", weight: 0.2 },
    { rel: "contains", weight: 0.05 },
    { rel: "connects-to", weight: 0.15 },
    { rel: "layer", weight: 0.15 },
    { rel: "component", weight: 0.15 },
    { rel: "organ", weight: 0.2 },
    { rel: "structure", weight: 0.15 },
  ];
  for (const { rel, weight } of structRels) {
    const count = relationshipTypes.get(rel) || 0;
    if (count > 0) score += weight * Math.min(count, 3);
  }
  // Check for structural language
  for (const c of input.concepts) {
    const content = c.content.toLowerCase();
    if (/\b(anatomy|structure|organ|cell|molecule|layer|component|part|ventricle|chamber|system|anatomy)\b/.test(content)) {
      score += 0.3;
      break;
    }
  }
  // Boost if concepts are definitions with part-of relationships (typical for structures)
  if (conceptTypes.get("definition") && relationshipTypes.get("part-of")) {
    score += 0.2;
  }
  return Math.min(score, 1);
}

function calculateLabelledScore(
  conceptTypes: Map<string, number>,
  relationshipTypes: Map<string, number>
): number {
  let score = 0;
  const labelRels = ["located-at", "region-of", "label", "mark", "indicate"];
  for (const rel of labelRels) {
    if (relationshipTypes.get(rel) || 0 > 0) score += 0.2;
  }
  return Math.min(score, 1);
}

function calculateSpatialScore(
  conceptTypes: Map<string, number>,
  relationshipTypes: Map<string, number>,
  input: VisualPlannerInput
): number {
  let score = 0;
  const spatialRels = ["orbits", "adjacent-to", "visible-from", "field", "distance", "position", "map"];
  for (const rel of spatialRels) {
    if (relationshipTypes.get(rel) || 0 > 0) score += 0.2;
  }
  // Check for spatial language
  for (const c of input.concepts) {
    const content = c.content.toLowerCase();
    if (/\b(orbit|map|distance|position|latitude|longitude|field|region|zone)\b/.test(content)) {
      score += 0.2;
      break;
    }
  }
  return Math.min(score, 1);
}

// ============================================================================
// Mock Visual Planner (for testing without API keys)
// ============================================================================

export class MockVisualPlanner implements VisualPlanner {
  async plan(input: VisualPlannerInput): Promise<VisualPlan> {
    const visualType = selectVisualType(input);
    return this.generatePlan(input, visualType);
  }

  async selectVisualType(input: VisualPlannerInput): Promise<VisualType> {
    return selectVisualType(input);
  }

  private generatePlan(input: VisualPlannerInput, visualType: VisualType): VisualPlan {
    const elements: VisualPlan["elements"] = [];

    // Generate based on visual type
    switch (visualType) {
      case "process":
        return this.generateProcessPlan(input, elements);
      case "classification":
        return this.generateClassificationPlan(input, elements);
      case "comparison":
        return this.generateComparisonPlan(input, elements);
      case "concept-map":
        return this.generateConceptMapPlan(input, elements);
      case "timeline":
        return this.generateTimelinePlan(input, elements);
      case "scientific-structure":
        return this.generateStructurePlan(input, elements);
      case "labelled-diagram":
        return this.generateLabelledPlan(input, elements);
      case "spatial-scene":
        return this.generateSpatialPlan(input, elements);
      default:
        return this.generateConceptMapPlan(input, elements);
    }
  }

  private generateProcessPlan(
    input: VisualPlannerInput,
    elements: VisualPlan["elements"]
  ): VisualPlan {
    const processConcepts = input.concepts.filter((c) => c.conceptType === "process");
    const steps = processConcepts.length > 0 ? processConcepts : input.concepts.slice(0, 6);

    let y = 100;
    const prevIds: string[] = [];

    for (let i = 0; i < steps.length; i++) {
      const concept = steps[i];
      const nodeId = `step-${i + 1}`;
      const node = {
        type: "node" as const,
        id: nodeId,
        nodeType: "process-step" as const,
        label: concept.title,
        sublabel: `Step ${i + 1}`,
        position: { x: 400, y },
        size: { width: 200, height: 80 },
        sourceRef: this.toSourceRef(concept, input.documentId),
        metadata: { stepNumber: i + 1 },
      };
      elements.push(node);
      prevIds.push(nodeId);
      y += 120;
    }

    // Add edges between steps
    for (let i = 0; i < prevIds.length - 1; i++) {
      elements.push({
        type: "edge" as const,
        id: `edge-${i}`,
        sourceId: prevIds[i],
        targetId: prevIds[i + 1],
        edgeType: "flow" as const,
        label: "",
      });
    }

    return {
      visualType: "process",
      title: `${input.documentTitle} - Process Flow`,
      description: `Sequential process with ${steps.length} steps extracted from the document.`,
      reasoning: "Detected process concepts and sequential relationships",
      elements,
      layoutHints: { direction: "TB", rankSep: 120, nodeSep: 80 },
    };
  }

  private generateClassificationPlan(
    input: VisualPlannerInput,
    elements: VisualPlan["elements"]
  ): VisualPlan {
    const classConcepts = input.concepts.filter((c) => c.conceptType === "classification");
    const items = classConcepts.length > 0 ? classConcepts : input.concepts.slice(0, 8);

    // Root category
    const rootId = "root";
    elements.push({
      type: "node" as const,
      id: rootId,
      nodeType: "category" as const,
      label: input.documentTitle,
      position: { x: 400, y: 50 },
      size: { width: 220, height: 60 },
      metadata: { level: 0 },
    });

    // Subcategories in a row
    const cols = Math.min(items.length, 4);
    const startX = 400 - (cols - 1) * 110;

    for (let i = 0; i < items.length; i++) {
      const concept = items[i];
      const nodeId = `class-${i}`;
      const col = i % cols;
      const row = Math.floor(i / cols);

      const node = {
        type: "node" as const,
        id: nodeId,
        nodeType: "category" as const,
        label: concept.title,
        position: { x: startX + col * 220, y: 200 + row * 140 },
        size: { width: 180, height: 80 },
        sourceRef: this.toSourceRef(concept, input.documentId),
        metadata: { level: 1, parentId: rootId },
      };
      elements.push(node);

      // Edge from root
      elements.push({
        type: "edge" as const,
        id: `edge-${nodeId}`,
        sourceId: rootId,
        targetId: nodeId,
        edgeType: "hierarchy" as const,
      });
    }

    return {
      visualType: "classification",
      title: `${input.documentTitle} - Classification`,
      description: `Hierarchical classification with ${items.length} categories.`,
      reasoning: "Detected classification concepts with hierarchical relationships",
      elements,
      layoutHints: { direction: "TB", rankSep: 140, nodeSep: 60 },
    };
  }

  private generateComparisonPlan(
    input: VisualPlannerInput,
    elements: VisualPlan["elements"]
  ): VisualPlan {
    const compConcepts = input.concepts.filter((c) => c.conceptType === "comparison");
    const items = compConcepts.length > 0 ? compConcepts : input.concepts.slice(0, 6);

    // Dimensions (criteria)
    const dimensions = ["Definition", "Key Features", "Examples", "Applications"];
    const dimNodes: string[] = [];

    for (let d = 0; d < dimensions.length; d++) {
      const dimId = `dim-${d}`;
      elements.push({
        type: "node" as const,
        id: dimId,
        nodeType: "label" as const,
        label: dimensions[d],
        position: { x: 150 + d * 220, y: 50 },
        size: { width: 200, height: 50 },
        metadata: { isDimension: true, gridRow: 0, gridCol: d },
      });
      dimNodes.push(dimId);
    }

    // Items as rows
    for (let i = 0; i < items.length; i++) {
      const concept = items[i];
      for (let d = 0; d < dimensions.length; d++) {
        const cellId = `cell-${i}-${d}`;
        const cellLabel = d === 0 ? concept.title : `${dimensions[d]}: ${concept.content.slice(0, 60)}`;
        elements.push({
          type: "node" as const,
          id: cellId,
          nodeType: "item" as const,
          label: cellLabel,
          position: { x: 150 + d * 220, y: 120 + i * 80 },
          size: { width: 200, height: 70 },
          sourceRef: this.toSourceRef(concept, input.documentId),
          metadata: { gridRow: i + 1, gridCol: d },
        });
      }
    }

    return {
      visualType: "comparison",
      title: `${input.documentTitle} - Comparison`,
      description: `Comparison table with ${items.length} items across ${dimensions.length} dimensions.`,
      reasoning: "Detected comparison concepts suitable for tabular layout",
      elements,
      layoutHints: { direction: "TB" },
    };
  }

  private generateConceptMapPlan(
    input: VisualPlannerInput,
    elements: VisualPlan["elements"]
  ): VisualPlan {
    // Central concepts (highest confidence)
    const sortedConcepts = [...input.concepts].sort((a, b) => b.confidence - a.confidence);
    const centralConcepts = sortedConcepts.slice(0, 3);
    const otherConcepts = sortedConcepts.slice(3);
    const nodeIdByConceptNumber = new Map<number, string>();

    const centerX = 400;
    const centerY = 300;
    const radius = 180;

    // Place central concepts
    for (let i = 0; i < centralConcepts.length; i++) {
      const concept = centralConcepts[i];
      const angle = (i / centralConcepts.length) * 2 * Math.PI - Math.PI / 2;
      const nodeId = `core-${i}`;
      nodeIdByConceptNumber.set(concept.conceptNumber, nodeId);

      elements.push({
        type: "node" as const,
        id: nodeId,
        nodeType: "concept" as const,
        label: concept.title,
        position: {
          x: centerX + Math.cos(angle) * 80,
          y: centerY + Math.sin(angle) * 80,
        },
        size: { width: 160, height: 60 },
        sourceRef: this.toSourceRef(concept, input.documentId),
        metadata: { importance: "core", centralIndex: i },
      });
    }

    // Place other concepts in outer ring
    for (let i = 0; i < otherConcepts.length; i++) {
      const concept = otherConcepts[i];
      const angle = (i / Math.max(1, otherConcepts.length)) * 2 * Math.PI - Math.PI / 2;
      const nodeId = `concept-${i}`;
      nodeIdByConceptNumber.set(concept.conceptNumber, nodeId);

      elements.push({
        type: "node" as const,
        id: nodeId,
        nodeType: "concept" as const,
        label: concept.title,
        position: {
          x: centerX + Math.cos(angle) * radius,
          y: centerY + Math.sin(angle) * radius,
        },
        size: { width: 140, height: 50 },
        sourceRef: this.toSourceRef(concept, input.documentId),
        metadata: { importance: "major" },
      });

      // Connect to nearest central concept
      const centralId = `core-${i % centralConcepts.length}`;
      elements.push({
        type: "edge" as const,
        id: `edge-${nodeId}`,
        sourceId: centralId,
        targetId: nodeId,
        edgeType: "association" as const,
        label: "",
      });
    }

    // Add relationship edges
    for (let i = 0; i < Math.min(input.relationships.length, 10); i++) {
      const rel = input.relationships[i];
      const sourceId = nodeIdByConceptNumber.get(rel.sourceConceptNumber);
      const targetId = nodeIdByConceptNumber.get(rel.targetConceptNumber);
      if (sourceId && targetId) {
        elements.push({
          type: "edge" as const,
          id: `rel-${i}`,
          sourceId,
          targetId,
          edgeType: this.mapRelationshipType(rel.relationshipType),
          label: rel.relationshipType,
        });
      }
    }

    return {
      visualType: "concept-map",
      title: `${input.documentTitle} - Concept Map`,
      description: `Interconnected concept map with ${input.concepts.length} concepts and ${input.relationships.length} relationships.`,
      reasoning: "General educational content with multiple concept types and relationships",
      elements,
      layoutHints: { direction: "TB" },
    };
  }

  private generateTimelinePlan(
    input: VisualPlannerInput,
    elements: VisualPlan["elements"]
  ): VisualPlan {
    const events = input.concepts.slice(0, 8);

    for (let i = 0; i < events.length; i++) {
      const concept = events[i];
      const nodeId = `event-${i}`;

      elements.push({
        type: "node" as const,
        id: nodeId,
        nodeType: "event" as const,
        label: concept.title,
        sublabel: concept.content.slice(0, 80),
        position: { x: 100 + i * 180, y: 300 },
        size: { width: 160, height: 100 },
        sourceRef: this.toSourceRef(concept, input.documentId),
        metadata: { date: concept.metadata?.date, eventIndex: i },
      });

      // Connect to next event
      if (i < events.length - 1) {
        elements.push({
          type: "edge" as const,
          id: `timeline-edge-${i}`,
          sourceId: nodeId,
          targetId: `event-${i + 1}`,
          edgeType: "flow" as const,
        });
      }
    }

    return {
      visualType: "timeline",
      title: `${input.documentTitle} - Timeline`,
      description: `Chronological timeline with ${events.length} key events.`,
      reasoning: "Detected dated events suitable for timeline visualization",
      elements,
      layoutHints: { direction: "LR", rankSep: 180 },
    };
  }

  private generateStructurePlan(
    input: VisualPlannerInput,
    elements: VisualPlan["elements"]
  ): VisualPlan {
    const structConcepts = input.concepts.filter(
      (c) => c.conceptType === "definition" || c.conceptType === "classification"
    );
    const parts = structConcepts.length > 0 ? structConcepts : input.concepts.slice(0, 8);

    // Main structure in center
    elements.push({
      type: "node" as const,
      id: "structure-main",
      nodeType: "structure-part" as const,
      label: input.documentTitle,
      position: { x: 400, y: 300 },
      size: { width: 200, height: 100 },
      metadata: { isMain: true },
    });

    // Parts around center
    for (let i = 0; i < parts.length; i++) {
      const concept = parts[i];
      const angle = (i / parts.length) * 2 * Math.PI - Math.PI / 2;
      const nodeId = `part-${i}`;

      elements.push({
        type: "node" as const,
        id: nodeId,
        nodeType: "structure-part" as const,
        label: concept.title,
        position: {
          x: 400 + Math.cos(angle) * 220,
          y: 300 + Math.sin(angle) * 220,
        },
        size: { width: 140, height: 60 },
        sourceRef: this.toSourceRef(concept, input.documentId),
      });

      elements.push({
        type: "edge" as const,
        id: `part-edge-${i}`,
        sourceId: "structure-main",
        targetId: nodeId,
        edgeType: "part-of" as const,
      });
    }

    return {
      visualType: "scientific-structure",
      title: `${input.documentTitle} - Structure Diagram`,
      description: `Scientific structure with ${parts.length} labeled parts.`,
      reasoning: "Detected structural concepts with part-of relationships",
      elements,
      layoutHints: { direction: "TB" },
    };
  }

  private generateLabelledPlan(
    input: VisualPlannerInput,
    elements: VisualPlan["elements"]
  ): VisualPlan {
    // Placeholder for labelled diagram - would need an image
    elements.push({
      type: "node" as const,
      id: "image-placeholder",
      nodeType: "label" as const,
      label: "[Diagram Image Placeholder]",
      position: { x: 400, y: 300 },
      size: { width: 400, height: 300 },
    });

    const concepts = input.concepts.slice(0, 6);
    for (let i = 0; i < concepts.length; i++) {
      const concept = concepts[i];
      const angle = (i / concepts.length) * 2 * Math.PI;
      const nodeId = `label-${i}`;

      elements.push({
        type: "node" as const,
        id: nodeId,
        nodeType: "label" as const,
        label: concept.title,
        position: {
          x: 400 + Math.cos(angle) * 250,
          y: 300 + Math.sin(angle) * 200,
        },
        size: { width: 120, height: 40 },
        sourceRef: this.toSourceRef(concept, input.documentId),
      });

      elements.push({
        type: "edge" as const,
        id: `leader-${i}`,
        sourceId: "image-placeholder",
        targetId: nodeId,
        edgeType: "spatial" as const,
      });
    }

    return {
      visualType: "labelled-diagram",
      title: `${input.documentTitle} - Labelled Diagram`,
      description: `Labelled diagram with ${concepts.length} annotated regions.`,
      reasoning: "Spatial content with labelled regions detected",
      elements,
      layoutHints: { direction: "TB" },
    };
  }

  private generateSpatialPlan(
    input: VisualPlannerInput,
    elements: VisualPlan["elements"]
  ): VisualPlan {
    const concepts = input.concepts.slice(0, 10);

    for (let i = 0; i < concepts.length; i++) {
      const concept = concepts[i];
      const nodeId = `spatial-${i}`;

      elements.push({
        type: "node" as const,
        id: nodeId,
        nodeType: "entity" as const,
        label: concept.title,
        position: {
          x: 100 + (i % 5) * 150,
          y: 100 + Math.floor(i / 5) * 150,
        },
        size: { width: 120, height: 60 },
        sourceRef: this.toSourceRef(concept, input.documentId),
        metadata: { spatialIndex: i },
      });
    }

    // Add spatial relationship edges
    for (let i = 0; i < Math.min(input.relationships.length, 8); i++) {
      const rel = input.relationships[i];
      const sourceId = `spatial-${rel.sourceConceptNumber - 1}`;
      const targetId = `spatial-${rel.targetConceptNumber - 1}`;
      if (elements.find((e) => e.id === sourceId && e.type === "node") &&
          elements.find((e) => e.id === targetId && e.type === "node")) {
        elements.push({
          type: "edge" as const,
          id: `spatial-rel-${i}`,
          sourceId,
          targetId,
          edgeType: "spatial" as const,
          label: rel.relationshipType,
        });
      }
    }

    return {
      visualType: "spatial-scene",
      title: `${input.documentTitle} - Spatial Scene`,
      description: `Spatial arrangement of ${concepts.length} entities.`,
      reasoning: "Spatial or geographic relationships detected",
      elements,
      layoutHints: { direction: "TB" },
    };
  }

  private toSourceRef(
    concept: VisualPlannerInput["concepts"][0],
    documentId: string,
  ): SourceRef {
    return {
      documentId,
      pageNumber: concept.pageNumber,
      sourceSpanStart: concept.sourceSpanStart,
      sourceSpanEnd: concept.sourceSpanEnd,
      conceptIds: [concept.id],
      confidence: concept.confidence,
    };
  }

  private mapRelationshipType(type: string): VisualEdge["edgeType"] {
    const typeLower = type.toLowerCase();
    if (typeLower.includes("cause") || typeLower.includes("lead")) return "causes";
    if (typeLower.includes("part")) return "part-of";
    if (typeLower.includes("flow") || typeLower.includes("sequence") || typeLower.includes("next") || typeLower.includes("step")) return "flow";
    if (typeLower.includes("hierarchy") || typeLower.includes("is-a") || typeLower.includes("type")) return "hierarchy";
    if (typeLower.includes("compare") || typeLower.includes("versus") || typeLower.includes("contrast")) return "comparison";
    if (typeLower.includes("spatial") || typeLower.includes("adjacent") || typeLower.includes("orbit") || typeLower.includes("distance")) return "spatial";
    return "association";
  }
}

// ============================================================================
// AI Visual Planner (uses real AI provider)
// ============================================================================

const VisualPlannerPromptSchema = z.object({
  visualType: VisualTypeEnum,
  title: z.string(),
  description: z.string(),
  reasoning: z.string(),
  elements: z.array(
    z.object({
      type: z.enum(["node", "edge", "group", "label", "image", "annotation"]),
      id: z.string().optional(),
      nodeType: z.string().optional(),
      label: z.string().optional(),
      sublabel: z.string().optional(),
      position: z.object({ x: z.number(), y: z.number() }).optional(),
      size: z.object({ width: z.number(), height: z.number() }).optional(),
      sourceId: z.string().optional(),
      targetId: z.string().optional(),
      edgeType: z.string().optional(),
      waypoints: z.array(z.object({ x: z.number(), y: z.number() })).optional(),
      bounds: z.object({ x: z.number(), y: z.number(), width: z.number(), height: z.number() }).optional(),
      childIds: z.array(z.string()).optional(),
      groupType: z.string().optional(),
      collapsible: z.boolean().optional(),
      collapsed: z.boolean().optional(),
      text: z.string().optional(),
      attachedTo: z.string().optional(),
      src: z.string().optional(),
      alt: z.string().optional(),
      annotationType: z.string().optional(),
      style: z.record(z.string(), z.unknown()).optional(),
      sourceRef: z
        .object({
          documentId: z.string(),
          pageNumber: z.number(),
          sourceSpanStart: z.number().optional(),
          sourceSpanEnd: z.number().optional(),
          conceptIds: z.array(z.string()).optional(),
          confidence: z.number().optional(),
        })
        .optional(),
      metadata: z.record(z.string(), z.unknown()).optional(),
    })
  ),
  layoutHints: z
    .object({
      direction: z.enum(["TB", "LR", "RL", "BT"]).optional(),
      rankSep: z.number().optional(),
      nodeSep: z.number().optional(),
      edgeSep: z.number().optional(),
      align: z.enum(["UL", "UR", "DL", "DR", "left", "right", "center"]).optional(),
    })
    .optional(),
});

export class AIVisualPlanner implements VisualPlanner {
  async plan(input: VisualPlannerInput): Promise<VisualPlan> {
    const visualType = await this.selectVisualType(input);
    const provider = getAIProvider();

    const prompt = this.buildPrompt(input, visualType);
    const response = await provider.generateVisualPlan(prompt);

    // Parse and validate
    const parsed = VisualPlannerPromptSchema.safeParse(response);
    if (!parsed.success) {
      // Fallback to mock planner
      const mock = new MockVisualPlanner();
      return mock.plan(input);
    }

    return parsed.data;
  }

  async selectVisualType(input: VisualPlannerInput): Promise<VisualType> {
    // Use heuristic selection for now; could use AI for this too
    return selectVisualType(input);
  }

  private buildPrompt(input: VisualPlannerInput, visualType: VisualType): string {
    const conceptsSummary = input.concepts
      .map((c) => `[${c.conceptType}] ${c.title}: ${c.content.slice(0, 100)}`)
      .join("\n");

    const relationshipsSummary = input.relationships
      .map((r) => `${r.sourceConceptNumber} --${r.relationshipType}--> ${r.targetConceptNumber}`)
      .join("\n");

    return `Create a ${visualType} diagram for educational content.

Document: ${input.documentTitle}
Page count: ${input.pageCount}

Concepts:
${conceptsSummary}

Relationships:
${relationshipsSummary}

Generate a visual plan with nodes, edges, and groups appropriate for a ${visualType} diagram.
Include source references (page numbers) for traceability.
Return structured JSON matching the VisualPlan schema.`;
  }
}

// ============================================================================
// Factory
// ============================================================================

export function getVisualPlanner(): VisualPlanner {
  if (typeof window === "undefined" && process.env.USE_MOCK_PLANNER !== "true") {
    const provider = process.env.AI_PROVIDER?.trim();
    if (provider === "nvidia" || provider === "openai") {
      return new AIVisualPlanner();
    }
  }
  return new MockVisualPlanner();
}