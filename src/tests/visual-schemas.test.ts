import { describe, it, expect } from "vitest";
import {
  ProcessDiagramSchema,
  ClassificationDiagramSchema,
  ComparisonDiagramSchema,
  ConceptMapDiagramSchema,
  TimelineDiagramSchema,
  ScientificStructureDiagramSchema,
  LabelledDiagramSchema,
  SpatialSceneDiagramSchema,
  AnyContentDiagramSchema,
  validateContentDiagram,
  createDiagramFromPlan,
  validateVisualPlan,
  VisualPlanSchema,
  DiagramSchema,
} from "@/lib/visual/schemas";
import { VisualPlan } from "@/lib/visual/types";

describe("Content-Specific Diagram Schemas", () => {
  describe("ProcessDiagramSchema", () => {
    const validProcessDiagram = {
      visualType: "process" as const,
      title: "Cellular Respiration",
      description: "Process of converting glucose to ATP",
      steps: [
        {
          stepNumber: 1,
          title: "Glycolysis",
          description: "Glucose broken down to pyruvate",
          pageNumber: 1,
          confidence: 0.9,
        },
        {
          stepNumber: 2,
          title: "Krebs Cycle",
          description: "Pyruvate oxidized, ATP produced",
          pageNumber: 1,
          confidence: 0.85,
        },
        {
          stepNumber: 3,
          title: "Electron Transport Chain",
          description: "Oxidative phosphorylation produces ATP",
          pageNumber: 2,
          confidence: 0.85,
        },
      ],
      decisionPoints: [],
      loops: [],
    };

    it("validates a correct process diagram", () => {
      const result = ProcessDiagramSchema.safeParse(validProcessDiagram);
      expect(result.success).toBe(true);
    });

    it("rejects invalid visualType", () => {
      const invalid = { ...validProcessDiagram, visualType: "classification" as const };
      const result = ProcessDiagramSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it("requires steps array", () => {
      const invalid = { ...validProcessDiagram, steps: [] };
      const result = ProcessDiagramSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it("validates step structure", () => {
      const invalid = {
        ...validProcessDiagram,
        steps: [
          {
            stepNumber: 1,
            // missing title
            description: "Step 1",
            pageNumber: 1,
            confidence: 0.9,
          },
        ],
      };
      const result = ProcessDiagramSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it("accepts optional decisionPoints and loops", () => {
      const withExtras = {
        ...validProcessDiagram,
        decisionPoints: [
          { stepNumber: 2, condition: "Oxygen present", trueBranch: 3, falseBranch: 4 },
        ],
        loops: [{ fromStep: 4, toStep: 2, condition: "Until complete" }],
      };
      const result = ProcessDiagramSchema.safeParse(withExtras);
      expect(result.success).toBe(true);
    });
  });

  describe("ClassificationDiagramSchema", () => {
    const validClassificationDiagram = {
      visualType: "classification" as const,
      title: "Animal Kingdom",
      description: "Classification of animals",
      root: {
        id: "root",
        name: "Animalia",
        description: "All animals",
        level: 0,
        parentId: null,
        children: ["mammals", "birds"],
        pageNumber: 1,
        confidence: 0.9,
      },
      nodes: [
        {
          id: "mammals",
          name: "Mammalia",
          description: "Warm-blooded vertebrates",
          level: 1,
          parentId: "root",
          children: [],
          pageNumber: 1,
          confidence: 0.85,
        },
        {
          id: "birds",
          name: "Aves",
          description: "Feathered vertebrates",
          level: 1,
          parentId: "root",
          children: [],
          pageNumber: 1,
          confidence: 0.85,
        },
      ],
      criteria: ["body temperature", "body covering"],
      maxDepth: 2,
    };

    it("validates a correct classification diagram", () => {
      const result = ClassificationDiagramSchema.safeParse(validClassificationDiagram);
      expect(result.success).toBe(true);
    });

    it("rejects invalid visualType", () => {
      const invalid = { ...validClassificationDiagram, visualType: "process" as const };
      const result = ClassificationDiagramSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it("requires root and nodes", () => {
      const invalid = { ...validClassificationDiagram, nodes: [] };
      const result = ClassificationDiagramSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe("ComparisonDiagramSchema", () => {
    const validComparisonDiagram = {
      visualType: "comparison" as const,
      title: "Mitosis vs Meiosis",
      description: "Comparison of cell division types",
      dimensions: [
        { id: "d1", name: "Number of Divisions", type: "quantitative" as const },
        { id: "d2", name: "Genetic Variation", type: "qualitative" as const },
      ],
      items: [
        {
          id: "mitosis",
          name: "Mitosis",
          description: "Single division",
          values: { d1: 1, d2: "None" },
          pageNumber: 1,
          confidence: 0.9,
        },
        {
          id: "meiosis",
          name: "Meiosis",
          description: "Two divisions",
          values: { d1: 2, d2: "High" },
          pageNumber: 1,
          confidence: 0.85,
        },
      ],
      layout: "table",
      highlightDifferences: true,
    };

    it("validates a correct comparison diagram", () => {
      const result = ComparisonDiagramSchema.safeParse(validComparisonDiagram);
      expect(result.success).toBe(true);
    });

    it("rejects invalid visualType", () => {
      const invalid = { ...validComparisonDiagram, visualType: "process" as const };
      const result = ComparisonDiagramSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });

    it("validates dimension types", () => {
      const invalid = {
        ...validComparisonDiagram,
        dimensions: [{ id: "d1", name: "Test", type: "invalid" as never }],
      };
      const result = ComparisonDiagramSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe("ConceptMapDiagramSchema", () => {
    const validConceptMapDiagram = {
      visualType: "concept-map" as const,
      title: "Ecosystem Concepts",
      description: "Key concepts in ecology",
      nodes: [
        {
          id: "eco",
          label: "Ecosystem",
          conceptType: "definition" as const,
          importance: "core" as const,
          pageNumber: 1,
          confidence: 0.95,
        },
        {
          id: "prod",
          label: "Producer",
          conceptType: "definition" as const,
          importance: "major" as const,
          pageNumber: 1,
          confidence: 0.85,
        },
      ],
      edges: [
        {
          id: "e1",
          sourceId: "eco",
          targetId: "prod",
          label: "contains",
          relationshipType: "contains" as const,
          strength: "strong" as const,
          pageNumber: 1,
          confidence: 0.9,
        },
      ],
      centralConcepts: ["eco"],
      clusters: [],
    };

    it("validates a correct concept map diagram", () => {
      const result = ConceptMapDiagramSchema.safeParse(validConceptMapDiagram);
      expect(result.success).toBe(true);
    });

    it("validates relationship types", () => {
      const invalid = {
        ...validConceptMapDiagram,
        edges: [
          {
            id: "e1",
            sourceId: "eco",
            targetId: "prod",
            label: "invalid",
            relationshipType: "invalid" as never,
            pageNumber: 1,
            confidence: 0.9,
          },
        ],
      };
      const result = ConceptMapDiagramSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe("TimelineDiagramSchema", () => {
    const validTimelineDiagram = {
      visualType: "timeline" as const,
      title: "Evolution Timeline",
      description: "Key events in evolution",
      events: [
        {
          id: "e1",
          date: "3.5 BYA",
          datePrecision: "year" as const,
          title: "First Life",
          description: "Earliest evidence of life",
          eventType: "milestone" as const,
          importance: "major" as const,
          pageNumber: 1,
          confidence: 0.9,
        },
        {
          id: "e2",
          date: "540 MYA",
          datePrecision: "year" as const,
          title: "Cambrian Explosion",
          eventType: "milestone" as const,
          pageNumber: 1,
          confidence: 0.85,
        },
      ],
      timescale: "absolute",
      orientation: "horizontal",
    };

    it("validates a correct timeline diagram", () => {
      const result = TimelineDiagramSchema.safeParse(validTimelineDiagram);
      expect(result.success).toBe(true);
    });

    it("validates event types", () => {
      const invalid = {
        ...validTimelineDiagram,
        events: [
          {
            id: "e1",
            date: "2020",
            datePrecision: "year" as const,
            title: "Test",
            eventType: "invalid" as never,
            pageNumber: 1,
            confidence: 0.9,
          },
        ],
      };
      const result = TimelineDiagramSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe("ScientificStructureDiagramSchema", () => {
    const validStructureDiagram = {
      visualType: "scientific-structure" as const,
      title: "Human Heart",
      description: "Anatomy of the human heart",
      structureType: "organ" as const,
      parts: [
        {
          id: "heart",
          name: "Heart",
          function: "Pumps blood",
          pageNumber: 1,
          confidence: 0.9,
        },
        {
          id: "lv",
          name: "Left Ventricle",
          function: "Pumps oxygenated blood",
          parentId: "heart",
          pageNumber: 1,
          confidence: 0.85,
        },
      ],
      connections: [],
      crossSection: false,
    };

    it("validates a correct scientific structure diagram", () => {
      const result = ScientificStructureDiagramSchema.safeParse(validStructureDiagram);
      expect(result.success).toBe(true);
    });

    it("validates structure types", () => {
      const invalid = { ...validStructureDiagram, structureType: "invalid" as never };
      const result = ScientificStructureDiagramSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe("LabelledDiagramSchema", () => {
    const validLabelledDiagram = {
      visualType: "labelled-diagram" as const,
      title: "Cell Structure",
      description: "Labelled animal cell diagram",
      imageSrc: "/cell.png",
      imageAlt: "Animal cell diagram",
      regions: [
        {
          id: "nucleus",
          name: "Nucleus",
          description: "Contains genetic material",
          bounds: { x: 100, y: 100, width: 50, height: 50 },
          pageNumber: 1,
          confidence: 0.9,
        },
      ],
      layers: [],
    };

    it("validates a correct labelled diagram", () => {
      const result = LabelledDiagramSchema.safeParse(validLabelledDiagram);
      expect(result.success).toBe(true);
    });

    it("requires imageSrc and imageAlt", () => {
      const invalid = { ...validLabelledDiagram, imageSrc: "" };
      const result = LabelledDiagramSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe("SpatialSceneDiagramSchema", () => {
    const validSpatialDiagram = {
      visualType: "spatial-scene" as const,
      title: "Solar System",
      description: "Planets orbiting the sun",
      sceneType: "orbit" as const,
      objects: [
        {
          id: "sun",
          name: "Sun",
          type: "entity" as const,
          position: { x: 400, y: 300 },
          pageNumber: 1,
          confidence: 0.9,
        },
        {
          id: "earth",
          name: "Earth",
          type: "entity" as const,
          position: { x: 500, y: 300 },
          pageNumber: 1,
          confidence: 0.85,
        },
      ],
    };

    it("validates a correct spatial scene diagram", () => {
      const result = SpatialSceneDiagramSchema.safeParse(validSpatialDiagram);
      expect(result.success).toBe(true);
    });

    it("validates scene types", () => {
      const invalid = { ...validSpatialDiagram, sceneType: "invalid" as never };
      const result = SpatialSceneDiagramSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe("AnyContentDiagramSchema", () => {
    it("validates any valid diagram type", () => {
      const diagrams = [
        {
          visualType: "process" as const,
          title: "Test",
          description: "Test",
          steps: [{ stepNumber: 1, title: "Step 1", pageNumber: 1, confidence: 0.9 }],
        },
        {
          visualType: "classification" as const,
          title: "Test",
          description: "Test",
          root: { id: "r", name: "Root", level: 0, parentId: null, pageNumber: 1, confidence: 0.9 },
          nodes: [{ id: "n1", name: "Child", level: 1, parentId: "r", pageNumber: 1, confidence: 0.9 }],
        },
        {
          visualType: "comparison" as const,
          title: "Test",
          description: "Test",
          dimensions: [{ id: "d", name: "Dim", type: "qualitative" as const }],
          items: [{ id: "i", name: "Item", values: {}, pageNumber: 1, confidence: 0.9 }],
        },
        {
          visualType: "concept-map" as const,
          title: "Test",
          description: "Test",
          nodes: [{ id: "n", label: "Node", conceptType: "definition" as const, pageNumber: 1, confidence: 0.9 }],
          edges: [],
        },
        {
          visualType: "timeline" as const,
          title: "Test",
          description: "Test",
          events: [{ id: "e", date: "2020", datePrecision: "year" as const, title: "Event", eventType: "milestone" as const, pageNumber: 1, confidence: 0.9 }],
        },
        {
          visualType: "scientific-structure" as const,
          title: "Test",
          description: "Test",
          structureType: "cell" as const,
          parts: [{ id: "p", name: "Part", pageNumber: 1, confidence: 0.9 }],
        },
        {
          visualType: "labelled-diagram" as const,
          title: "Test",
          description: "Test",
          imageSrc: "/img.png",
          imageAlt: "Image",
          regions: [{ id: "r", name: "Region", bounds: { x: 0, y: 0, width: 10, height: 10 }, pageNumber: 1, confidence: 0.9 }],
        },
        {
          visualType: "spatial-scene" as const,
          title: "Test",
          description: "Test",
          sceneType: "map" as const,
          objects: [{ id: "o", name: "Obj", type: "entity" as const, position: { x: 0, y: 0 }, pageNumber: 1, confidence: 0.9 }],
        },
      ];

      for (const diagram of diagrams) {
        const result = AnyContentDiagramSchema.safeParse(diagram);
        expect(result.success).toBe(true);
      }
    });

    it("rejects unknown visualType", () => {
      const invalid = { visualType: "unknown" as never, title: "Test", description: "Test" };
      const result = AnyContentDiagramSchema.safeParse(invalid);
      expect(result.success).toBe(false);
    });
  });

  describe("validateContentDiagram", () => {
    it("returns validated diagram on success", () => {
      const diagram = {
        visualType: "process" as const,
        title: "Test",
        description: "Test",
        steps: [{ stepNumber: 1, title: "Step 1", pageNumber: 1, confidence: 0.9 }],
      };
      const result = validateContentDiagram(diagram, "process");
      expect(result.success).toBe(true);
    });

    it("returns error on failure", () => {
      const invalid = { visualType: "process", title: "Test", description: "Test", steps: [] };
      const result = validateContentDiagram(invalid, "process");
      expect(result.success).toBe(false);
    });

    it("uses discriminated union when no type specified", () => {
      const diagram = {
        visualType: "timeline" as const,
        title: "Test",
        description: "Test",
        events: [{ id: "e", date: "2020", datePrecision: "year" as const, title: "Event", eventType: "milestone" as const, pageNumber: 1, confidence: 0.9 }],
      };
      const result = validateContentDiagram(diagram);
      expect(result.success).toBe(true);
    });
  });
});

describe("Renderable Diagram Schema", () => {
  const baseRenderableDiagram = {
    id: "diag-1",
    metadata: {
      title: "Test Diagram",
      description: "A test diagram",
      visualType: "process" as const,
      sourceDocumentId: "doc-1",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
    },
    elements: [
      {
        type: "node" as const,
        id: "node-1",
        position: { x: 100, y: 100 },
        size: { width: 150, height: 60 },
        label: "Step 1",
        nodeType: "process-step",
      },
      {
        type: "node" as const,
        id: "node-2",
        position: { x: 300, y: 100 },
        size: { width: 150, height: 60 },
        label: "Step 2",
        nodeType: "process-step",
      },
      {
        type: "edge" as const,
        id: "edge-1",
        sourceId: "node-1",
        targetId: "node-2",
        edgeType: "flow",
      },
    ],
    viewport: { x: 0, y: 0, zoom: 1 },
    settings: {
      gridSize: 20,
      snapToGrid: true,
      showGrid: false,
      theme: "light",
    },
  };

  it("validates a correct renderable diagram", () => {
    const result = DiagramSchema.safeParse(baseRenderableDiagram);
    expect(result.success).toBe(true);
  });

  it("rejects invalid visualType in metadata", () => {
    const invalid = {
      ...baseRenderableDiagram,
      metadata: { ...baseRenderableDiagram.metadata, visualType: "invalid" as never },
    };
    const result = DiagramSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("validates element discriminated union", () => {
    const invalid = {
      ...baseRenderableDiagram,
      elements: [{ type: "invalid" as never, id: "el-1" }],
    };
    const result = DiagramSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("validates node elements require nodeType", () => {
    const invalid = {
      ...baseRenderableDiagram,
      elements: [
        {
          type: "node" as const,
          id: "node-1",
          position: { x: 100, y: 100 },
          size: { width: 150, height: 60 },
          label: "Step 1",
          // missing nodeType
        },
      ],
    };
    const result = DiagramSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("validates edge elements require sourceId and targetId", () => {
    const invalid = {
      ...baseRenderableDiagram,
      elements: [
        {
          type: "edge" as const,
          id: "edge-1",
          sourceId: "node-1",
          // missing targetId
          edgeType: "flow",
        },
      ],
    };
    const result = DiagramSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });
});

describe("createDiagramFromPlan", () => {
  const samplePlan: VisualPlan = {
    visualType: "process",
    title: "Test Process",
    description: "A test process",
    reasoning: "Test reasoning",
    elements: [
      {
        type: "node",
        id: "step-1",
        nodeType: "process-step",
        label: "Step 1",
        position: { x: 100, y: 100 },
        size: { width: 150, height: 60 },
      },
      {
        type: "node",
        id: "step-2",
        nodeType: "process-step",
        label: "Step 2",
        position: { x: 300, y: 100 },
        size: { width: 150, height: 60 },
      },
      {
        type: "edge",
        id: "edge-1",
        sourceId: "step-1",
        targetId: "step-2",
        edgeType: "flow",
      },
    ],
    layoutHints: { direction: "TB" },
  };

  it("creates a valid renderable diagram from a plan", () => {
    const diagram = createDiagramFromPlan(samplePlan, "doc-1", "test");

    expect(diagram.metadata.visualType).toBe("process");
    expect(diagram.metadata.title).toBe("Test Process");
    expect(diagram.metadata.description).toBe("A test process");
    expect(diagram.metadata.sourceDocumentId).toBe("doc-1");
    expect(diagram.metadata.generatedBy).toBe("test");
    expect(diagram.metadata.reasoning).toBe("Test reasoning");
    expect(diagram.elements.length).toBe(3);
    expect(diagram.id).toBeDefined();
    expect(diagram.viewport).toBeDefined();
    expect(diagram.settings).toBeDefined();
  });

  it("sets viewport based on element positions", () => {
    const diagram = createDiagramFromPlan(samplePlan, "doc-1", "test");
    expect(diagram.viewport).toBeDefined();
    if (diagram.viewport) {
      expect(diagram.viewport.x).toBeLessThanOrEqual(100);
      expect(diagram.viewport.y).toBeLessThanOrEqual(100);
      expect(diagram.viewport.zoom).toBe(1);
    }
  });

  it("generates IDs for elements without IDs", () => {
    const planWithoutIds: VisualPlan = {
      ...samplePlan,
      elements: [
        {
          type: "node",
          nodeType: "process-step",
          label: "Step 1",
          position: { x: 100, y: 100 },
          size: { width: 150, height: 60 },
        },
      ],
    };
    const diagram = createDiagramFromPlan(planWithoutIds, "doc-1", "test");
    expect(diagram.elements[0].id).toMatch(/^el-\d+$/);
  });

  it("adds default sourceRef for elements without one", () => {
    const diagram = createDiagramFromPlan(samplePlan, "doc-1", "test");
    for (const el of diagram.elements) {
      expect(el.sourceRef).toBeDefined();
      expect(el.sourceRef?.documentId).toBe("doc-1");
    }
  });
});

describe("VisualPlanSchema", () => {
  const validPlan = {
    visualType: "process",
    title: "Test Plan",
    description: "A test plan",
    reasoning: "Test reasoning",
    elements: [
      {
        type: "node",
        id: "node-1",
        nodeType: "process-step",
        label: "Step 1",
        position: { x: 100, y: 100 },
        size: { width: 150, height: 60 },
      },
    ],
    layoutHints: { direction: "TB" },
  };

  it("validates a correct visual plan", () => {
    const result = VisualPlanSchema.safeParse(validPlan);
    expect(result.success).toBe(true);
  });

  it("requires all mandatory fields", () => {
    const invalid = { ...validPlan, title: undefined };
    const result = VisualPlanSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("validates element types", () => {
    const invalid = {
      ...validPlan,
      elements: [
        {
          type: "invalid-type",
          id: "node-1",
        },
      ],
    };
    const result = VisualPlanSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("accepts node with minimal fields (lenient for AI output)", () => {
    const plan = {
      ...validPlan,
      elements: [
        {
          type: "node",
          id: "node-1",
          label: "Step 1",
        },
      ],
    };
    const result = VisualPlanSchema.safeParse(plan);
    expect(result.success).toBe(true);
  });

  it("accepts edge with minimal fields (lenient for AI output)", () => {
    const plan = {
      ...validPlan,
      elements: [
        {
          type: "edge",
          id: "edge-1",
          sourceId: "node-1",
        },
      ],
    };
    const result = VisualPlanSchema.safeParse(plan);
    expect(result.success).toBe(true);
  });

  it("accepts group with minimal fields (lenient for AI output)", () => {
    const plan = {
      ...validPlan,
      elements: [
        {
          type: "group",
          id: "group-1",
          label: "Group",
        },
      ],
    };
    const result = VisualPlanSchema.safeParse(plan);
    expect(result.success).toBe(true);
  });

  it("accepts label with minimal fields (lenient for AI output)", () => {
    const plan = {
      ...validPlan,
      elements: [
        {
          type: "label",
          id: "label-1",
          position: { x: 100, y: 100 },
        },
      ],
    };
    const result = VisualPlanSchema.safeParse(plan);
    expect(result.success).toBe(true);
  });

  it("accepts image with minimal fields (lenient for AI output)", () => {
    const plan = {
      ...validPlan,
      elements: [
        {
          type: "image",
          id: "img-1",
          position: { x: 100, y: 100 },
          size: { width: 100, height: 100 },
        },
      ],
    };
    const result = VisualPlanSchema.safeParse(plan);
    expect(result.success).toBe(true);
  });

  it("accepts annotation with minimal fields (lenient for AI output)", () => {
    const plan = {
      ...validPlan,
      elements: [
        {
          type: "annotation",
          id: "ann-1",
          position: { x: 100, y: 100 },
        },
      ],
    };
    const result = VisualPlanSchema.safeParse(plan);
    expect(result.success).toBe(true);
  });

  it("rejects unknown element type", () => {
    const invalid = {
      ...validPlan,
      elements: [
        {
          type: "invalid-type",
          id: "node-1",
        },
      ],
    };
    const result = VisualPlanSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });

  it("accepts optional layoutHints", () => {
    const planWithoutHints = { ...validPlan, layoutHints: undefined };
    const result = VisualPlanSchema.safeParse(planWithoutHints);
    expect(result.success).toBe(true);
  });

  it("validates layoutHints direction enum", () => {
    const invalid = {
      ...validPlan,
      layoutHints: { direction: "INVALID" as never },
    };
    const result = VisualPlanSchema.safeParse(invalid);
    expect(result.success).toBe(false);
  });
});

describe("validateVisualPlan", () => {
  it("returns success for valid plan", () => {
    const plan = {
      visualType: "process",
      title: "Test",
      description: "Test",
      reasoning: "Test",
      elements: [
        {
          type: "node",
          id: "n1",
          nodeType: "process-step",
          label: "Step 1",
          position: { x: 0, y: 0 },
          size: { width: 100, height: 50 },
        },
      ],
    };
    const result = validateVisualPlan(plan);
    expect(result.success).toBe(true);
  });

  it("returns error for invalid plan", () => {
    const plan = { visualType: "process", title: "Test" }; // missing required fields
    const result = validateVisualPlan(plan);
    expect(result.success).toBe(false);
  });
});