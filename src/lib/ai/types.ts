import { z } from "zod";

/**
 * Zod schemas for structured educational extraction output.
 * These define the exact shape expected from AI providers.
 */

// Visual Planner Prompt Schema
export const VisualPlannerPromptSchema = z.object({
  visualType: z.enum([
    "process",
    "classification",
    "comparison",
    "concept-map",
    "timeline",
    "scientific-structure",
    "labelled-diagram",
    "spatial-scene",
  ]),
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

export type VisualPlannerPromptOutput = z.infer<typeof VisualPlannerPromptSchema>;

// Chapter extraction schema
export const ChapterSchema = z.object({
  chapterNumber: z.number().int().min(1),
  title: z.string().min(1),
  pageNumber: z.number().int().min(1),
  confidence: z.number().min(0).max(1),
  sourceSpanStart: z.number().int().min(1).optional(),
  sourceSpanEnd: z.number().int().min(1).optional(),
});

export type Chapter = z.infer<typeof ChapterSchema>;

// Section extraction schema
export const SectionSchema = z.object({
  sectionNumber: z.number().int().min(1),
  title: z.string().min(1),
  pageNumber: z.number().int().min(1),
  confidence: z.number().min(0).max(1),
  sourceSpanStart: z.number().int().min(1).optional(),
  sourceSpanEnd: z.number().int().min(1).optional(),
});

export type Section = z.infer<typeof SectionSchema>;

// Topic extraction schema
export const TopicSchema = z.object({
  topicNumber: z.number().int().min(1),
  name: z.string().min(1),
  description: z.string().optional(),
  pageNumber: z.number().int().min(1),
  confidence: z.number().min(0).max(1),
  sourceSpanStart: z.number().int().min(1).optional(),
  sourceSpanEnd: z.number().int().min(1).optional(),
});

export type Topic = z.infer<typeof TopicSchema>;

// Concept extraction schema
export const ConceptTypeEnum = z.enum([
  "definition",
  "process",
  "classification",
  "comparison",
  "relationship",
]);

export const ConceptSchema = z.object({
  conceptNumber: z.number().int().min(1),
  conceptType: ConceptTypeEnum,
  title: z.string().min(1),
  content: z.string().min(1),
  pageNumber: z.number().int().min(1),
  confidence: z.number().min(0).max(1),
  sourceSpanStart: z.number().int().min(1).optional(),
  sourceSpanEnd: z.number().int().min(1).optional(),
});

export type Concept = z.infer<typeof ConceptSchema>;

// Concept relationship schema
export const ConceptRelationshipSchema = z.object({
  sourceConceptNumber: z.number().int().min(1),
  targetConceptNumber: z.number().int().min(1),
  relationshipType: z.string().min(1),
  confidence: z.number().min(0).max(1),
  sourceSpanStart: z.number().int().min(1).optional(),
  sourceSpanEnd: z.number().int().min(1).optional(),
});

export type ConceptRelationship = z.infer<typeof ConceptRelationshipSchema>;

// Full structure extraction result
export const StructureExtractionResultSchema = z.object({
  chapters: z.array(ChapterSchema),
  sections: z.array(SectionSchema),
  topics: z.array(TopicSchema),
  concepts: z.array(ConceptSchema),
  relationships: z.array(ConceptRelationshipSchema),
});

export type StructureExtractionResult = z.infer<
  typeof StructureExtractionResultSchema
>;

/**
 * AI Provider interface - providers must implement this.
 * Keeps providers replaceable (D-012).
 */
export interface AIProvider {
  /**
   * Extract educational structure from text.
   * @param fullText Full text of the document with page markers
   * @param pageCount Total number of pages
   * @returns Structured extraction result
   */
  extractStructure(
    fullText: string,
    pageCount: number
  ): Promise<StructureExtractionResult>;

  /**
   * Generate a visual plan from a prompt.
   * @param prompt The prompt describing the visual plan to generate
   * @returns Structured visual plan output
   */
  generateVisualPlan(prompt: string): Promise<VisualPlannerPromptOutput>;

  /**
   * Get provider name for logging.
   */
  readonly name: string;
}

/**
 * Configuration for AI providers.
 */
export interface AIProviderConfig {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  timeoutMs?: number;
}