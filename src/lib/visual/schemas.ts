import { z } from "zod";
import {
  VisualPlanSchema,
  DiagramSchema,
  PositionSchema,
  SizeSchema,
  BoundsSchema,
  VisualType,
  VisualPlan,
} from "./types";

/**
 * Diagram schemas for each visual type.
 * These define the expected structure for each diagram type.
 *
 * There are two layers:
 * 1. Content-specific schemas (ProcessDiagramSchema, etc.) - for AI output validation
 * 2. Generic DiagramSchema - for rendering (wraps content-specific data as elements)
 */

// ============================================================================
// Content-Specific Diagram Schemas (for AI output)
// ============================================================================

// Process Diagram
export const ProcessStepSchema = z.object({
  stepNumber: z.number().int().positive(),
  title: z.string(),
  description: z.string().optional(),
  details: z.array(z.string()).optional(),
  duration: z.string().optional(),
  inputs: z.array(z.string()).optional(),
  outputs: z.array(z.string()).optional(),
  conditions: z.array(z.string()).optional(),
  pageNumber: z.number().int().positive(),
  confidence: z.number().min(0).max(1),
});

export type ProcessStep = z.infer<typeof ProcessStepSchema>;

export const ProcessDiagramSchema = z.object({
  visualType: z.literal("process"),
  title: z.string(),
  description: z.string(),
  steps: z.array(ProcessStepSchema).min(1),
  decisionPoints: z
    .array(
      z.object({
        stepNumber: z.number().int().positive(),
        condition: z.string(),
        trueBranch: z.number().int().positive(),
        falseBranch: z.number().int().positive(),
      })
    )
    .optional(),
  loops: z
    .array(
      z.object({
        fromStep: z.number().int().positive(),
        toStep: z.number().int().positive(),
        condition: z.string(),
      })
    )
    .optional(),
  parallelPaths: z
    .array(
      z.object({
        steps: z.array(z.number().int().positive()),
        label: z.string(),
      })
    )
    .optional(),
});

export type ProcessDiagram = z.infer<typeof ProcessDiagramSchema>;

// Classification Diagram
export const ClassificationNodeSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  level: z.number().int().min(0),
  parentId: z.string().nullable().optional(),
  children: z.array(z.string()).optional(),
  properties: z.record(z.string(), z.unknown()).optional(),
  examples: z.array(z.string()).optional(),
  pageNumber: z.number().int().positive(),
  confidence: z.number().min(0).max(1),
});

export type ClassificationNode = z.infer<typeof ClassificationNodeSchema>;

export const ClassificationDiagramSchema = z.object({
  visualType: z.literal("classification"),
  title: z.string(),
  description: z.string(),
  root: ClassificationNodeSchema,
  nodes: z.array(ClassificationNodeSchema).min(1),
  criteria: z.array(z.string()).optional(),
  maxDepth: z.number().int().positive().optional(),
});

export type ClassificationDiagram = z.infer<typeof ClassificationDiagramSchema>;

// Comparison Diagram
export const ComparisonDimensionSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  type: z.enum(["qualitative", "quantitative", "boolean"]),
});

export type ComparisonDimension = z.infer<typeof ComparisonDimensionSchema>;

export const ComparisonItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  values: z.record(z.string(), z.unknown()),
  pageNumber: z.number().int().positive(),
  confidence: z.number().min(0).max(1),
});

export type ComparisonItem = z.infer<typeof ComparisonItemSchema>;

export const ComparisonDiagramSchema = z.object({
  visualType: z.literal("comparison"),
  title: z.string(),
  description: z.string(),
  dimensions: z.array(ComparisonDimensionSchema).min(1),
  items: z.array(ComparisonItemSchema).min(1),
  layout: z.enum(["table", "matrix", "radar", "side-by-side"]).default("table"),
  highlightDifferences: z.boolean().default(true),
});

export type ComparisonDiagram = z.infer<typeof ComparisonDiagramSchema>;

// Concept Map Diagram
export const ConceptMapNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  conceptType: z.enum([
    "definition",
    "process",
    "classification",
    "comparison",
    "relationship",
    "example",
    "principle",
  ]),
  importance: z.enum(["core", "major", "minor"]).default("major"),
  pageNumber: z.number().int().positive(),
  confidence: z.number().min(0).max(1),
});

export type ConceptMapNode = z.infer<typeof ConceptMapNodeSchema>;

export const ConceptMapEdgeSchema = z.object({
  id: z.string(),
  sourceId: z.string(),
  targetId: z.string(),
  label: z.string(),
  relationshipType: z.enum([
    "is-a",
    "part-of",
    "contains",
    "causes",
    "leads-to",
    "related-to",
    "contrasts-with",
    "example-of",
    "requires",
    "enables",
  ]),
  strength: z.enum(["strong", "moderate", "weak"]).default("moderate"),
  pageNumber: z.number().int().positive(),
  confidence: z.number().min(0).max(1),
});

export type ConceptMapEdge = z.infer<typeof ConceptMapEdgeSchema>;

export const ConceptMapDiagramSchema = z.object({
  visualType: z.literal("concept-map"),
  title: z.string(),
  description: z.string(),
  nodes: z.array(ConceptMapNodeSchema).min(1),
  edges: z.array(ConceptMapEdgeSchema),
  centralConcepts: z.array(z.string()).optional(),
  clusters: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        nodeIds: z.array(z.string()),
        color: z.string().optional(),
      })
    )
    .optional(),
});

export type ConceptMapDiagram = z.infer<typeof ConceptMapDiagramSchema>;

// Timeline Diagram
export const TimelineEventSchema = z.object({
  id: z.string(),
  date: z.string(),
  datePrecision: z.enum(["year", "month", "day", "relative"]),
  title: z.string(),
  description: z.string().optional(),
  eventType: z.enum([
    "discovery",
    "invention",
    "publication",
    "experiment",
    "theory",
    "milestone",
    "era",
  ]),
  importance: z.enum(["major", "minor"]).default("minor"),
  relatedConcepts: z.array(z.string()).optional(),
  pageNumber: z.number().int().positive(),
  confidence: z.number().min(0).max(1),
});

export type TimelineEvent = z.infer<typeof TimelineEventSchema>;

export const TimelineDiagramSchema = z.object({
  visualType: z.literal("timeline"),
  title: z.string(),
  description: z.string(),
  events: z.array(TimelineEventSchema).min(1),
  timescale: z.enum(["absolute", "relative", "geological", "historical"]).default("absolute"),
  orientation: z.enum(["horizontal", "vertical"]).default("horizontal"),
  eras: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        startDate: z.string(),
        endDate: z.string(),
        color: z.string().optional(),
      })
    )
    .optional(),
});

export type TimelineDiagram = z.infer<typeof TimelineDiagramSchema>;

// Scientific Structure Diagram
export const StructurePartSchema = z.object({
  id: z.string(),
  name: z.string(),
  function: z.string().optional(),
  description: z.string().optional(),
  position: PositionSchema.optional(),
  size: SizeSchema.optional(),
  parentId: z.string().nullable().optional(),
  children: z.array(z.string()).optional(),
  properties: z.record(z.string(), z.unknown()).optional(),
  pageNumber: z.number().int().positive(),
  confidence: z.number().min(0).max(1),
});

export type StructurePart = z.infer<typeof StructurePartSchema>;

export const ScientificStructureDiagramSchema = z.object({
  visualType: z.literal("scientific-structure"),
  title: z.string(),
  description: z.string(),
  structureType: z.enum([
    "cell",
    "atom",
    "molecule",
    "organ",
    "organism",
    "ecosystem",
    "machine",
    "circuit",
    "custom",
  ]),
  parts: z.array(StructurePartSchema).min(1),
  connections: z
    .array(
      z.object({
        sourceId: z.string(),
        targetId: z.string(),
        connectionType: z.enum([
          "physical",
          "chemical",
          "electrical",
          "mechanical",
          "flow",
          "signal",
        ]),
        label: z.string().optional(),
      })
    )
    .optional(),
  crossSection: z.boolean().default(false),
  layers: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        partIds: z.array(z.string()),
        opacity: z.number().min(0).max(1).default(1),
      })
    )
    .optional(),
});

export type ScientificStructureDiagram = z.infer<typeof ScientificStructureDiagramSchema>;

// Labelled Diagram
export const LabelledDiagramRegionSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  bounds: BoundsSchema,
  labelPosition: PositionSchema.optional(),
  leaderLine: z.array(PositionSchema).optional(),
  pageNumber: z.number().int().positive(),
  confidence: z.number().min(0).max(1),
});

export type LabelledDiagramRegion = z.infer<typeof LabelledDiagramRegionSchema>;

export const LabelledDiagramSchema = z.object({
  visualType: z.literal("labelled-diagram"),
  title: z.string(),
  description: z.string(),
  imageSrc: z.string().min(1),
  imageAlt: z.string().min(1),
  regions: z.array(LabelledDiagramRegionSchema).min(1),
  layers: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        regionIds: z.array(z.string()),
        visible: z.boolean().default(true),
        opacity: z.number().min(0).max(1).default(1),
      })
    )
    .optional(),
  hotspots: z
    .array(
      z.object({
        id: z.string(),
        position: PositionSchema,
        regionId: z.string(),
        tooltip: z.string().optional(),
      })
    )
    .optional(),
});

export type LabelledDiagram = z.infer<typeof LabelledDiagramSchema>;

// Spatial Scene
export const SpatialObjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.enum([
    "entity",
    "location",
    "path",
    "boundary",
    "zone",
    "landmark",
    "observer",
  ]),
  position: PositionSchema,
  size: SizeSchema.optional(),
  rotation: z.number().default(0),
  properties: z.record(z.string(), z.unknown()).optional(),
  connections: z
    .array(
      z.object({
        targetId: z.string(),
        connectionType: z.enum(["adjacent", "contains", "connects-to", "visible-from"]),
        label: z.string().optional(),
      })
    )
    .optional(),
  pageNumber: z.number().int().positive(),
  confidence: z.number().min(0).max(1),
});

export type SpatialObject = z.infer<typeof SpatialObjectSchema>;

export const SpatialSceneDiagramSchema = z.object({
  visualType: z.literal("spatial-scene"),
  title: z.string(),
  description: z.string(),
  sceneType: z.enum([
    "map",
    "floor-plan",
    "cross-section",
    "perspective",
    "schematic",
    "orbit",
    "field",
  ]),
  objects: z.array(SpatialObjectSchema).min(1),
  viewport: z
    .object({
      center: PositionSchema,
      zoom: z.number().positive().default(1),
      rotation: z.number().default(0),
    })
    .optional(),
  grid: z
    .object({
      enabled: z.boolean().default(false),
      size: z.number().default(50),
      snap: z.boolean().default(true),
    })
    .optional(),
});

export type SpatialSceneDiagram = z.infer<typeof SpatialSceneDiagramSchema>;

// ============================================================================
// Union Schema for All Content-Specific Diagram Types
// ============================================================================

export const AnyContentDiagramSchema = z.discriminatedUnion("visualType", [
  ProcessDiagramSchema,
  ClassificationDiagramSchema,
  ComparisonDiagramSchema,
  ConceptMapDiagramSchema,
  TimelineDiagramSchema,
  ScientificStructureDiagramSchema,
  LabelledDiagramSchema,
  SpatialSceneDiagramSchema,
]);

export type AnyContentDiagram =
  | ProcessDiagram
  | ClassificationDiagram
  | ComparisonDiagram
  | ConceptMapDiagram
  | TimelineDiagram
  | ScientificStructureDiagram
  | LabelledDiagram
  | SpatialSceneDiagram;

// ============================================================================
// Generic Renderable Diagram Schema (for rendering)
// ============================================================================
// This is the same as DiagramSchema from types.ts but re-exported here for convenience
export { DiagramSchema, DiagramMetadataSchema, ViewportSchema, VisualElementSchema } from "./types";

export type RenderableDiagram = z.infer<typeof DiagramSchema>;

// ============================================================================
// Validation Helpers
// ============================================================================

export function validateVisualPlan(data: unknown) {
  return VisualPlanSchema.safeParse(data);
}

export function validateContentDiagram(data: unknown, visualType?: VisualType) {
  if (visualType) {
    const schema = getContentDiagramSchema(visualType);
    if (schema) {
      return schema.safeParse(data);
    }
    // Return a failed parse result for unknown visual types
    return { success: false as const, error: new z.ZodError([]) };
  }
  return AnyContentDiagramSchema.safeParse(data);
}

export function validateRenderableDiagram(data: unknown) {
  return DiagramSchema.safeParse(data);
}

export function getContentDiagramSchema(visualType: VisualType) {
  switch (visualType) {
    case "process":
      return ProcessDiagramSchema;
    case "classification":
      return ClassificationDiagramSchema;
    case "comparison":
      return ComparisonDiagramSchema;
    case "concept-map":
      return ConceptMapDiagramSchema;
    case "timeline":
      return TimelineDiagramSchema;
    case "scientific-structure":
      return ScientificStructureDiagramSchema;
    case "labelled-diagram":
      return LabelledDiagramSchema;
    case "spatial-scene":
      return SpatialSceneDiagramSchema;
    default:
      return null;
  }
}

/**
 * Creates a renderable diagram from a VisualPlan.
 * The plan's elements are directly used as the diagram's elements.
 */
export function createDiagramFromPlan(
  plan: VisualPlan,
  documentId: string,
  generatedBy: string = "visual-planner"
): RenderableDiagram {
  const now = new Date().toISOString();
  const elements = plan.elements.map((el, index) => ({
    ...el,
    id: el.id ?? `el-${index}`,
    sourceRef: el.sourceRef ?? { documentId, pageNumber: 1, confidence: 0.5 },
  }));

  // Calculate viewport from elements
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const el of elements) {
    if (el.type === "node" || el.type === "image" || el.type === "label" || el.type === "group") {
      // These element types have position and size in the lenient schema
      const position = (el as { position?: { x: number; y: number } }).position;
      const size = (el as { size?: { width: number; height: number } }).size;
      const x = position?.x ?? 0;
      const y = position?.y ?? 0;
      const w = size?.width ?? 0;
      const h = size?.height ?? 0;
      minX = Math.min(minX, x - w / 2);
      minY = Math.min(minY, y - h / 2);
      maxX = Math.max(maxX, x + w / 2);
      maxY = Math.max(maxY, y + h / 2);
    }
  }

  const viewportWidth = Math.max(800, (maxX - minX) + 100);
  const viewportHeight = Math.max(600, (maxY - minY) + 100);

  return DiagramSchema.parse({
    id: `diagram-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    metadata: {
      title: plan.title,
      description: plan.description,
      visualType: plan.visualType,
      sourceDocumentId: documentId,
      createdAt: now,
      updatedAt: now,
      version: 1,
      generatedBy,
      reasoning: plan.reasoning,
    },
    elements,
    viewport: {
      x: minX - 50,
      y: minY - 50,
      zoom: 1,
      width: viewportWidth,
      height: viewportHeight,
    },
    settings: {
      gridSize: 20,
      snapToGrid: true,
      showGrid: false,
      theme: "light",
    },
  });
}

/**
 * Creates a renderable diagram from a content-specific diagram.
 * Converts content-specific structure (steps, nodes, etc.) to generic elements.
 */
export function createDiagramFromContent(
  contentDiagram: AnyContentDiagram,
  documentId: string,
  generatedBy: string = "visual-planner"
): RenderableDiagram {
  // This would convert content-specific format to generic elements
  // For now, we'll create a basic structure - full implementation would
  // convert each diagram type's specific format to VisualElement array
  const now = new Date().toISOString();

  return DiagramSchema.parse({
    id: `diagram-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    metadata: {
      title: contentDiagram.title,
      description: contentDiagram.description,
      visualType: contentDiagram.visualType,
      sourceDocumentId: documentId,
      createdAt: now,
      updatedAt: now,
      version: 1,
      generatedBy,
    },
    elements: [], // Would be populated by conversion logic
    viewport: { x: 0, y: 0, zoom: 1 },
    settings: {
      gridSize: 20,
      snapToGrid: true,
      showGrid: false,
      theme: "light",
    },
  });
}

// Re-export VisualPlanSchema and VisualPlan for convenience
export { VisualPlanSchema } from "./types";
export type { VisualPlan } from "./types";