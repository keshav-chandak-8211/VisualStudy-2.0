import { z } from "zod";

/**
 * Core educational content model for visual learning.
 * These types define the structured representation that can be rendered as diagrams.
 * All types are Zod-validated for AI output validation.
 */

// ============================================================================
// Base Types
// ============================================================================

export const VisualElementTypeEnum = z.enum([
  "node",
  "edge",
  "label",
  "group",
  "image",
  "annotation",
]);

export type VisualElementType = z.infer<typeof VisualElementTypeEnum>;

export const VisualTypeEnum = z.enum([
  "process",
  "classification",
  "comparison",
  "concept-map",
  "timeline",
  "scientific-structure",
  "labelled-diagram",
  "spatial-scene",
]);

export type VisualType = z.infer<typeof VisualTypeEnum>;

export const ConceptTypeEnum = z.enum([
  "definition",
  "process",
  "classification",
  "comparison",
  "relationship",
  "principle",
  "example",
]);

export type ConceptType = z.infer<typeof ConceptTypeEnum>;

export const RelationshipTypeEnum = z.enum([
  "leads-to",
  "causes",
  "is-a",
  "part-of",
  "contains",
  "versus",
  "compared-to",
  "differs-from",
  "similar-to",
  "precedes",
  "follows",
  "related-to",
  "enables",
  "requires",
  "example-of",
  "contrasts-with",
  "located-at",
  "region-of",
  "orbits",
  "adjacent-to",
  "visible-from",
  "field",
  "sequence",
  "first",
  "then",
  "finally",
  "next",
  "step",
  "category",
  "type",
  "classified-as",
  "subtype",
  "kind-of",
  "layer",
  "component",
  "organ",
  "structure",
  "connects-to",
  "label",
  "mark",
  "indicate",
  "distance",
  "position",
  "map",
  "era",
  "period",
  "date",
  "year",
  "century",
  "before",
  "after",
  "dependency",
  "association",
  "comparison",
  "causes",
  "spatial",
  "hierarchy",
  "flow",
]);

export type RelationshipType = z.infer<typeof RelationshipTypeEnum>;

export const PositionSchema = z.object({
  x: z.number(),
  y: z.number(),
});

export type Position = z.infer<typeof PositionSchema>;

export const SizeSchema = z.object({
  width: z.number().positive(),
  height: z.number().positive(),
});

export type Size = z.infer<typeof SizeSchema>;

export const BoundsSchema = z.object({
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
});

export type Bounds = z.infer<typeof BoundsSchema>;

export const StyleSchema = z.object({
  fill: z.string().optional(),
  stroke: z.string().optional(),
  strokeWidth: z.number().optional(),
  strokeDasharray: z.string().optional(),
  fontSize: z.number().optional(),
  fontFamily: z.string().optional(),
  fontWeight: z.string().optional(),
  color: z.string().optional(),
  textAlign: z.enum(["left", "center", "right"]).optional(),
  opacity: z.number().min(0).max(1).optional(),
  borderRadius: z.number().optional(),
  padding: z.number().optional(),
  margin: z.number().optional(),
  cursor: z.string().optional(),
});

export type Style = z.infer<typeof StyleSchema>;

export const SourceRefSchema = z.object({
  documentId: z.string(),
  pageNumber: z.number().int().positive(),
  sourceSpanStart: z.number().int().positive().optional(),
  sourceSpanEnd: z.number().int().positive().optional(),
  conceptIds: z.array(z.string()).optional(),
  confidence: z.number().min(0).max(1).optional(),
});

export type SourceRef = z.infer<typeof SourceRefSchema>;

// ============================================================================
// Visual Elements (Nodes, Edges, Groups)
// ============================================================================

export const VisualNodeSchema = z.object({
  id: z.string(),
  type: z.literal("node"),
  position: PositionSchema,
  size: SizeSchema,
  label: z.string(),
  sublabel: z.string().optional(),
  nodeType: z.enum([
    "concept",
    "process-step",
    "decision",
    "start-end",
    "category",
    "item",
    "entity",
    "event",
    "structure-part",
    "label",
  ]),
  style: StyleSchema.optional(),
  sourceRef: SourceRefSchema.optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type VisualNode = z.infer<typeof VisualNodeSchema>;

export const VisualEdgeSchema = z.object({
  id: z.string(),
  type: z.literal("edge"),
  sourceId: z.string(),
  targetId: z.string(),
  label: z.string().optional(),
  edgeType: z.enum([
    "flow",
    "hierarchy",
    "association",
    "dependency",
    "comparison",
    "part-of",
    "causes",
    "leads-to",
    "spatial",
  ]).optional(),
  style: StyleSchema.optional(),
  sourceRef: SourceRefSchema.optional(),
  waypoints: z.array(PositionSchema).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type VisualEdge = z.infer<typeof VisualEdgeSchema>;

export const VisualGroupSchema = z.object({
  id: z.string(),
  type: z.literal("group"),
  label: z.string(),
  bounds: BoundsSchema,
  childIds: z.array(z.string()),
  groupType: z.enum(["chapter", "section", "topic", "category", "phase", "region"]),
  style: StyleSchema.optional(),
  sourceRef: SourceRefSchema.optional(),
  collapsible: z.boolean().default(true),
  collapsed: z.boolean().default(false),
});

export type VisualGroup = z.infer<typeof VisualGroupSchema>;

export const VisualLabelSchema = z.object({
  id: z.string(),
  type: z.literal("label"),
  position: PositionSchema,
  text: z.string(),
  style: StyleSchema.optional(),
  attachedTo: z.string().optional(),
  sourceRef: SourceRefSchema.optional(),
});

export type VisualLabel = z.infer<typeof VisualLabelSchema>;

export const VisualImageSchema = z.object({
  id: z.string(),
  type: z.literal("image"),
  position: PositionSchema,
  size: SizeSchema,
  src: z.string(),
  alt: z.string().optional(),
  style: StyleSchema.optional(),
  sourceRef: SourceRefSchema.optional(),
});

export type VisualImage = z.infer<typeof VisualImageSchema>;

export const VisualAnnotationSchema = z.object({
  id: z.string(),
  type: z.literal("annotation"),
  position: PositionSchema,
  text: z.string(),
  annotationType: z.enum(["note", "warning", "tip", "definition", "example"]),
  targetId: z.string().optional(),
  style: StyleSchema.optional(),
  sourceRef: SourceRefSchema.optional(),
});

export type VisualAnnotation = z.infer<typeof VisualAnnotationSchema>;

export const VisualElementSchema = z.discriminatedUnion("type", [
  VisualNodeSchema,
  VisualEdgeSchema,
  VisualGroupSchema,
  VisualLabelSchema,
  VisualImageSchema,
  VisualAnnotationSchema,
]);

export type VisualElement =
  | VisualNode
  | VisualEdge
  | VisualGroup
  | VisualLabel
  | VisualImage
  | VisualAnnotation;

// ============================================================================
// Diagram Schema
// ============================================================================

export const ViewportSchema = z.object({
  x: z.number(),
  y: z.number(),
  zoom: z.number().positive().default(1),
  width: z.number().positive().optional(),
  height: z.number().positive().optional(),
});

export type Viewport = z.infer<typeof ViewportSchema>;

export const DiagramMetadataSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  visualType: VisualTypeEnum,
  sourceDocumentId: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  version: z.number().int().positive().default(1),
  tags: z.array(z.string()).optional(),
  estimatedStudyTimeMinutes: z.number().optional(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]).optional(),
  generatedBy: z.string().optional(),
  reasoning: z.string().optional(),
});

export type DiagramMetadata = z.infer<typeof DiagramMetadataSchema>;

export const DiagramSchema = z.object({
  id: z.string(),
  metadata: DiagramMetadataSchema,
  elements: z.array(VisualElementSchema),
  viewport: ViewportSchema.optional(),
  settings: z
    .object({
      gridSize: z.number().default(20),
      snapToGrid: z.boolean().default(true),
      showGrid: z.boolean().default(false),
      theme: z.enum(["light", "dark"]).default("light"),
    })
    .optional(),
});

export type Diagram = z.infer<typeof DiagramSchema>;

// ============================================================================
// Visual Plan (AI Output) - Lenient schemas for AI output, strict for validation
// ============================================================================

// Lenient versions of element schemas for AI output (fields optional)
const VisualPlanNodeSchema = z.object({
  type: z.literal("node"),
  id: z.string().optional(),
  nodeType: z.string().optional(),
  label: z.string().optional(),
  sublabel: z.string().optional(),
  position: PositionSchema.optional(),
  size: SizeSchema.optional(),
  style: StyleSchema.optional(),
  sourceRef: SourceRefSchema.optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

const VisualPlanEdgeSchema = z.object({
  type: z.literal("edge"),
  id: z.string().optional(),
  sourceId: z.string().optional(),
  targetId: z.string().optional(),
  label: z.string().optional(),
  edgeType: z.string().optional(),
  waypoints: z.array(PositionSchema).optional(),
  style: StyleSchema.optional(),
  sourceRef: SourceRefSchema.optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

const VisualPlanGroupSchema = z.object({
  type: z.literal("group"),
  id: z.string().optional(),
  label: z.string().optional(),
  bounds: BoundsSchema.optional(),
  childIds: z.array(z.string()).optional(),
  groupType: z.string().optional(),
  collapsible: z.boolean().optional(),
  collapsed: z.boolean().optional(),
  style: StyleSchema.optional(),
  sourceRef: SourceRefSchema.optional(),
});

const VisualPlanLabelSchema = z.object({
  type: z.literal("label"),
  id: z.string().optional(),
  position: PositionSchema.optional(),
  text: z.string().optional(),
  style: StyleSchema.optional(),
  attachedTo: z.string().optional(),
  sourceRef: SourceRefSchema.optional(),
});

const VisualPlanImageSchema = z.object({
  type: z.literal("image"),
  id: z.string().optional(),
  position: PositionSchema.optional(),
  size: SizeSchema.optional(),
  src: z.string().optional(),
  alt: z.string().optional(),
  style: StyleSchema.optional(),
  sourceRef: SourceRefSchema.optional(),
});

const VisualPlanAnnotationSchema = z.object({
  type: z.literal("annotation"),
  id: z.string().optional(),
  position: PositionSchema.optional(),
  text: z.string().optional(),
  annotationType: z.string().optional(),
  targetId: z.string().optional(),
  style: StyleSchema.optional(),
  sourceRef: SourceRefSchema.optional(),
});

export const VisualPlanElementSchema = z.discriminatedUnion("type", [
  VisualPlanNodeSchema,
  VisualPlanEdgeSchema,
  VisualPlanGroupSchema,
  VisualPlanLabelSchema,
  VisualPlanImageSchema,
  VisualPlanAnnotationSchema,
]);

export type VisualPlanElement = z.infer<typeof VisualPlanElementSchema>;

export const VisualPlanSchema = z.object({
  visualType: VisualTypeEnum,
  title: z.string(),
  description: z.string(),
  reasoning: z.string(),
  elements: z.array(VisualPlanElementSchema),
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

export type VisualPlan = z.infer<typeof VisualPlanSchema>;

// ============================================================================
// Layout Engine Types
// ============================================================================

export const LayoutOptionsSchema = z.object({
  direction: z.enum(["TB", "LR", "RL", "BT"]).default("TB"),
  rankSep: z.number().default(80),
  nodeSep: z.number().default(60),
  edgeSep: z.number().default(20),
  align: z.enum(["UL", "UR", "DL", "DR", "left", "right", "center", "none"]).default("UL"),
  marginX: z.number().default(50),
  marginY: z.number().default(50),
});

export type LayoutOptions = z.infer<typeof LayoutOptionsSchema>;

export interface LayoutEngine {
  layout(
    nodes: VisualNode[],
    edges: VisualEdge[],
    groups: VisualGroup[],
    options?: Partial<LayoutOptions>
  ): {
    nodes: VisualNode[];
    edges: VisualEdge[];
    groups: VisualGroup[];
    viewport: Viewport;
  };
}

// ============================================================================
// Renderer Types
// ============================================================================

export interface RendererContext {
  theme: "light" | "dark";
  zoom: number;
  selectedIds: Set<string>;
  hoverId: string | null;
  dragState: {
    isDragging: boolean;
    draggedIds: string[];
    startPosition: Position;
    currentPosition: Position;
  };
}

export interface VisualRenderer {
  render(
    element: VisualElement,
    context: RendererContext,
    index: number
  ): React.ReactElement;
}

// ============================================================================
// AI Visual Planner Types
// ============================================================================

export interface VisualPlannerInput {
  concepts: Array<{
    id: string;
    conceptNumber: number;
    conceptType: string;
    title: string;
    content: string;
    pageNumber: number;
    confidence: number;
    sourceSpanStart?: number;
    sourceSpanEnd?: number;
    metadata?: Record<string, unknown>;
  }>;
  relationships: Array<{
    sourceConceptNumber: number;
    targetConceptNumber: number;
    relationshipType: string;
    confidence: number;
    sourceSpanStart?: number;
    sourceSpanEnd?: number;
  }>;
  chapters: Array<{
    chapterNumber: number;
    title: string;
    pageNumber: number;
    confidence: number;
    sourceSpanStart?: number;
    sourceSpanEnd?: number;
  }>;
  sections: Array<{
    sectionNumber: number;
    title: string;
    pageNumber: number;
    confidence: number;
    sourceSpanStart?: number;
    sourceSpanEnd?: number;
  }>;
  topics: Array<{
    topicNumber: number;
    name: string;
    description?: string;
    pageNumber: number;
    confidence: number;
    sourceSpanStart?: number;
    sourceSpanEnd?: number;
  }>;
  documentTitle: string;
  pageCount: number;
  documentId: string;
}

export interface VisualPlanner {
  plan(input: VisualPlannerInput): Promise<VisualPlan>;
  selectVisualType(input: VisualPlannerInput): Promise<VisualType>;
}

export const VisualTypeSelectionCriteriaSchema = z.object({
  visualType: VisualTypeEnum,
  score: z.number().min(0).max(1),
  reasoning: z.string(),
  matchedConceptTypes: z.array(z.string()),
  matchedRelationshipTypes: z.array(z.string()),
});

export type VisualTypeSelectionCriteria = z.infer<
  typeof VisualTypeSelectionCriteriaSchema
>;