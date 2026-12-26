import { describe, it, expect, beforeEach } from "vitest";
import {
  selectVisualType,
  MockVisualPlanner,
  AIVisualPlanner,
  getVisualPlanner,
} from "@/lib/visual/planner";
import {
  VisualPlannerInput,
  ConceptType,
  RelationshipType,
} from "@/lib/visual/types";

describe("Visual Type Selection", () => {
  const createInput = (overrides: Partial<VisualPlannerInput> = {}): VisualPlannerInput => ({
    documentId: "doc-1",
    documentTitle: "Test Document",
    pageCount: 5,
    concepts: [
      {
        id: "c1",
        conceptNumber: 1,
        conceptType: "process" as ConceptType,
        title: "Step 1: Initialize",
        content: "First step in the process to initialize the system",
        pageNumber: 1,
        sourceSpanStart: 0,
        sourceSpanEnd: 50,
        confidence: 0.9,
      },
      {
        id: "c2",
        conceptNumber: 2,
        conceptType: "process" as ConceptType,
        title: "Step 2: Process Data",
        content: "Then process the input data through the pipeline",
        pageNumber: 1,
        sourceSpanStart: 50,
        sourceSpanEnd: 100,
        confidence: 0.85,
      },
      {
        id: "c3",
        conceptNumber: 3,
        conceptType: "process" as ConceptType,
        title: "Step 3: Output Results",
        content: "Finally output the processed results",
        pageNumber: 2,
        sourceSpanStart: 0,
        sourceSpanEnd: 40,
        confidence: 0.8,
      },
    ],
    relationships: [
      {
        sourceConceptNumber: 1,
        targetConceptNumber: 2,
        relationshipType: "leads-to" as RelationshipType,
        confidence: 0.9,
      },
      {
        sourceConceptNumber: 2,
        targetConceptNumber: 3,
        relationshipType: "leads-to" as RelationshipType,
        confidence: 0.9,
      },
    ],
    chapters: [],
    sections: [],
    topics: [],
    ...overrides,
  });

  it("selects 'process' for sequential steps with leads-to relationships", () => {
    const input = createInput();
    const result = selectVisualType(input);
    expect(result).toBe("process");
  });

  it("selects 'classification' for hierarchical categories", () => {
    const input = createInput({
      concepts: [
        {
          id: "c1",
          conceptNumber: 1,
          conceptType: "classification" as ConceptType,
          title: "Animal Kingdom",
          content: "Main classification of animals",
          pageNumber: 1,
          sourceSpanStart: 0,
          sourceSpanEnd: 30,
          confidence: 0.9,
        },
        {
          id: "c2",
          conceptNumber: 2,
          conceptType: "classification" as ConceptType,
          title: "Mammals",
          content: "Warm-blooded vertebrates",
          pageNumber: 1,
          sourceSpanStart: 30,
          sourceSpanEnd: 60,
          confidence: 0.85,
        },
        {
          id: "c3",
          conceptNumber: 3,
          conceptType: "classification" as ConceptType,
          title: "Birds",
          content: "Feathered vertebrates",
          pageNumber: 1,
          sourceSpanStart: 60,
          sourceSpanEnd: 90,
          confidence: 0.85,
        },
      ],
      relationships: [
        {
          sourceConceptNumber: 1,
          targetConceptNumber: 2,
          relationshipType: "is-a" as RelationshipType,
          confidence: 0.9,
        },
        {
          sourceConceptNumber: 1,
          targetConceptNumber: 3,
          relationshipType: "is-a" as RelationshipType,
          confidence: 0.9,
        },
      ],
    });
    const result = selectVisualType(input);
    expect(result).toBe("classification");
  });

  it("selects 'comparison' for versus relationships", () => {
    const input = createInput({
      concepts: [
        {
          id: "c1",
          conceptNumber: 1,
          conceptType: "comparison" as ConceptType,
          title: "Photosynthesis",
          content: "Process by which plants make food",
          pageNumber: 1,
          sourceSpanStart: 0,
          sourceSpanEnd: 40,
          confidence: 0.9,
        },
        {
          id: "c2",
          conceptNumber: 2,
          conceptType: "comparison" as ConceptType,
          title: "Cellular Respiration",
          content: "Process by which cells release energy",
          pageNumber: 1,
          sourceSpanStart: 40,
          sourceSpanEnd: 80,
          confidence: 0.85,
        },
      ],
      relationships: [
        {
          sourceConceptNumber: 1,
          targetConceptNumber: 2,
          relationshipType: "versus" as RelationshipType,
          confidence: 0.9,
        },
      ],
    });
    const result = selectVisualType(input);
    expect(result).toBe("comparison");
  });

  it("selects 'timeline' for dated events", () => {
    const input = createInput({
      concepts: [
        {
          id: "c1",
          conceptNumber: 1,
          conceptType: "process" as ConceptType,
          title: "1953: DNA Structure Discovered",
          content: "Watson and Crick discover double helix in 1953",
          pageNumber: 1,
          sourceSpanStart: 0,
          sourceSpanEnd: 50,
          confidence: 0.9,
        },
        {
          id: "c2",
          conceptNumber: 2,
          conceptType: "process" as ConceptType,
          title: "1977: First DNA Sequencing",
          content: "Sanger develops sequencing method in 1977",
          pageNumber: 1,
          sourceSpanStart: 50,
          sourceSpanEnd: 100,
          confidence: 0.85,
        },
        {
          id: "c3",
          conceptNumber: 3,
          conceptType: "process" as ConceptType,
          title: "2003: Human Genome Project",
          content: "Complete human genome sequenced in 2003",
          pageNumber: 2,
          sourceSpanStart: 0,
          sourceSpanEnd: 50,
          confidence: 0.85,
        },
      ],
      relationships: [
        {
          sourceConceptNumber: 1,
          targetConceptNumber: 2,
          relationshipType: "precedes" as RelationshipType,
          confidence: 0.9,
        },
        {
          sourceConceptNumber: 2,
          targetConceptNumber: 3,
          relationshipType: "precedes" as RelationshipType,
          confidence: 0.9,
        },
      ],
    });
    const result = selectVisualType(input);
    expect(result).toBe("timeline");
  });

  it("selects 'scientific-structure' for anatomical content", () => {
    const input = createInput({
      concepts: [
        {
          id: "c1",
          conceptNumber: 1,
          conceptType: "definition" as ConceptType,
          title: "Heart",
          content: "Muscular organ that pumps blood through the circulatory system",
          pageNumber: 1,
          sourceSpanStart: 0,
          sourceSpanEnd: 60,
          confidence: 0.9,
        },
        {
          id: "c2",
          conceptNumber: 2,
          conceptType: "definition" as ConceptType,
          title: "Left Ventricle",
          content: "Chamber that pumps oxygenated blood to the body",
          pageNumber: 1,
          sourceSpanStart: 60,
          sourceSpanEnd: 110,
          confidence: 0.85,
        },
        {
          id: "c3",
          conceptNumber: 3,
          conceptType: "definition" as ConceptType,
          title: "Right Ventricle",
          content: "Chamber that pumps deoxygenated blood to the lungs",
          pageNumber: 1,
          sourceSpanStart: 110,
          sourceSpanEnd: 160,
          confidence: 0.85,
        },
      ],
      relationships: [
        {
          sourceConceptNumber: 1,
          targetConceptNumber: 2,
          relationshipType: "part-of" as RelationshipType,
          confidence: 0.9,
        },
        {
          sourceConceptNumber: 1,
          targetConceptNumber: 3,
          relationshipType: "part-of" as RelationshipType,
          confidence: 0.9,
        },
      ],
    });
    const result = selectVisualType(input);
    expect(result).toBe("scientific-structure");
  });

  it("defaults to 'concept-map' for mixed content", () => {
    const input = createInput({
      concepts: [
        {
          id: "c1",
          conceptNumber: 1,
          conceptType: "definition" as ConceptType,
          title: "Photosynthesis",
          content: "Process used by plants to convert light energy",
          pageNumber: 1,
          sourceSpanStart: 0,
          sourceSpanEnd: 50,
          confidence: 0.8,
        },
        {
          id: "c2",
          conceptNumber: 2,
          conceptType: "relationship" as ConceptType,
          title: "Chlorophyll",
          content: "Green pigment that absorbs light",
          pageNumber: 1,
          sourceSpanStart: 50,
          sourceSpanEnd: 100,
          confidence: 0.8,
        },
        {
          id: "c3",
          conceptNumber: 3,
          conceptType: "principle" as ConceptType,
          title: "Energy Conversion",
          content: "Light energy converted to chemical energy",
          pageNumber: 2,
          sourceSpanStart: 0,
          sourceSpanEnd: 40,
          confidence: 0.75,
        },
      ],
      relationships: [
        {
          sourceConceptNumber: 2,
          targetConceptNumber: 1,
          relationshipType: "enables" as RelationshipType,
          confidence: 0.8,
        },
        {
          sourceConceptNumber: 1,
          targetConceptNumber: 3,
          relationshipType: "example-of" as RelationshipType,
          confidence: 0.75,
        },
      ],
    });
    const result = selectVisualType(input);
    expect(result).toBe("concept-map");
  });
});

describe("MockVisualPlanner", () => {
  let planner: MockVisualPlanner;

  beforeEach(() => {
    planner = new MockVisualPlanner();
  });

  const createProcessInput = (): VisualPlannerInput => ({
    documentId: "doc-1",
    documentTitle: "Cellular Respiration",
    pageCount: 3,
    concepts: [
      {
        id: "c1",
        conceptNumber: 1,
        conceptType: "process",
        title: "Glycolysis",
        content: "Glucose broken down to pyruvate",
        pageNumber: 1,
        sourceSpanStart: 0,
        sourceSpanEnd: 40,
        confidence: 0.9,
      },
      {
        id: "c2",
        conceptNumber: 2,
        conceptType: "process",
        title: "Krebs Cycle",
        content: "Pyruvate oxidized, ATP produced",
        pageNumber: 1,
        sourceSpanStart: 40,
        sourceSpanEnd: 80,
        confidence: 0.85,
      },
      {
        id: "c3",
        conceptNumber: 3,
        conceptType: "process",
        title: "Electron Transport Chain",
        content: "Oxidative phosphorylation produces ATP",
        pageNumber: 2,
        sourceSpanStart: 0,
        sourceSpanEnd: 50,
        confidence: 0.85,
      },
    ],
    relationships: [
      {
        sourceConceptNumber: 1,
        targetConceptNumber: 2,
        relationshipType: "leads-to",
        confidence: 0.9,
      },
      {
        sourceConceptNumber: 2,
        targetConceptNumber: 3,
        relationshipType: "leads-to",
        confidence: 0.9,
      },
    ],
    chapters: [],
    sections: [],
    topics: [],
  });

  it("generates a valid process plan", async () => {
    const input = createProcessInput();
    const plan = await planner.plan(input);

    expect(plan.visualType).toBe("process");
    expect(plan.title).toContain("Cellular Respiration");
    expect(plan.elements.length).toBeGreaterThan(0);

    // Check for nodes
    const nodes = plan.elements.filter((e) => e.type === "node");
    expect(nodes.length).toBe(3);

    // Check for edges
    const edges = plan.elements.filter((e) => e.type === "edge");
    expect(edges.length).toBe(2);

    // Verify source references - should reference original concept IDs from input
    for (const node of nodes) {
      expect(node.sourceRef).toBeDefined();
      expect(node.sourceRef?.documentId).toBe("doc-1");
      expect(node.sourceRef?.pageNumber).toBeGreaterThan(0);
      // sourceRef.conceptIds should contain the original concept IDs (c1, c2, c3), not generated node IDs
      expect(node.sourceRef?.conceptIds?.length).toBeGreaterThan(0);
    }
  });

  it("generates classification plan with hierarchy", async () => {
    const input: VisualPlannerInput = {
      documentId: "doc-1",
      documentTitle: "Animal Classification",
      pageCount: 2,
      concepts: [
        {
          id: "c1",
          conceptNumber: 1,
          conceptType: "classification",
          title: "Mammals",
          content: "Warm-blooded vertebrates with hair",
          pageNumber: 1,
          sourceSpanStart: 0,
          sourceSpanEnd: 40,
          confidence: 0.9,
        },
        {
          id: "c2",
          conceptNumber: 2,
          conceptType: "classification",
          title: "Birds",
          content: "Feathered egg-laying vertebrates",
          pageNumber: 1,
          sourceSpanStart: 40,
          sourceSpanEnd: 80,
          confidence: 0.85,
        },
      ],
      relationships: [
        {
          sourceConceptNumber: 1,
          targetConceptNumber: 2,
          relationshipType: "is-a",
          confidence: 0.8,
        },
      ],
      chapters: [],
      sections: [],
      topics: [],
    };

    const plan = await planner.plan(input);

    expect(plan.visualType).toBe("classification");
    const nodes = plan.elements.filter((e) => e.type === "node");
    expect(nodes.length).toBeGreaterThanOrEqual(2); // root + categories
  });

  it("generates comparison plan with grid layout", async () => {
    const input: VisualPlannerInput = {
      documentId: "doc-1",
      documentTitle: "Mitosis vs Meiosis",
      pageCount: 2,
      concepts: [
        {
          id: "c1",
          conceptNumber: 1,
          conceptType: "comparison",
          title: "Mitosis",
          content: "Single cell division producing identical cells",
          pageNumber: 1,
          sourceSpanStart: 0,
          sourceSpanEnd: 50,
          confidence: 0.9,
        },
        {
          id: "c2",
          conceptNumber: 2,
          conceptType: "comparison",
          title: "Meiosis",
          content: "Two divisions producing gametes with half chromosomes",
          pageNumber: 1,
          sourceSpanStart: 50,
          sourceSpanEnd: 100,
          confidence: 0.85,
        },
      ],
      relationships: [
        {
          sourceConceptNumber: 1,
          targetConceptNumber: 2,
          relationshipType: "versus",
          confidence: 0.9,
        },
      ],
      chapters: [],
      sections: [],
      topics: [],
    };

    const plan = await planner.plan(input);

    expect(plan.visualType).toBe("comparison");
    const nodes = plan.elements.filter((e) => e.type === "node");
    expect(nodes.length).toBeGreaterThan(0);

    // Should have dimension labels
    const dimensionNodes = nodes.filter((n) => n.metadata?.isDimension);
    expect(dimensionNodes.length).toBeGreaterThan(0);
  });

  it("generates concept map with central and peripheral nodes", async () => {
    const input: VisualPlannerInput = {
      documentId: "doc-1",
      documentTitle: "Ecosystem Concepts",
      pageCount: 3,
      concepts: [
        {
          id: "c1",
          conceptNumber: 1,
          conceptType: "definition",
          title: "Ecosystem",
          content: "Community of organisms and their environment",
          pageNumber: 1,
          sourceSpanStart: 0,
          sourceSpanEnd: 50,
          confidence: 0.95,
        },
        {
          id: "c2",
          conceptNumber: 2,
          conceptType: "definition",
          title: "Producer",
          content: "Organisms that make their own food",
          pageNumber: 1,
          sourceSpanStart: 50,
          sourceSpanEnd: 90,
          confidence: 0.85,
        },
        {
          id: "c3",
          conceptNumber: 3,
          conceptType: "definition",
          title: "Consumer",
          content: "Organisms that eat other organisms",
          pageNumber: 2,
          sourceSpanStart: 0,
          sourceSpanEnd: 40,
          confidence: 0.85,
        },
        {
          id: "c4",
          conceptNumber: 4,
          conceptType: "definition",
          title: "Decomposer",
          content: "Organisms that break down dead matter",
          pageNumber: 2,
          sourceSpanStart: 40,
          sourceSpanEnd: 80,
          confidence: 0.8,
        },
      ],
      relationships: [
        {
          sourceConceptNumber: 1,
          targetConceptNumber: 2,
          relationshipType: "contains",
          confidence: 0.8,
        },
        {
          sourceConceptNumber: 1,
          targetConceptNumber: 3,
          relationshipType: "contains",
          confidence: 0.8,
        },
        {
          sourceConceptNumber: 1,
          targetConceptNumber: 4,
          relationshipType: "contains",
          confidence: 0.8,
        },
      ],
      chapters: [],
      sections: [],
      topics: [],
    };

    const plan = await planner.plan(input);

    expect(plan.visualType).toBe("concept-map");
    const nodes = plan.elements.filter((e) => e.type === "node");
    expect(nodes.length).toBe(4);

    // Should have core nodes with importance metadata
    const coreNodes = nodes.filter((n) => n.metadata?.importance === "core");
    expect(coreNodes.length).toBeGreaterThan(0);

    const relationshipEdge = plan.elements.find(
      (element) => element.type === "edge" && element.id === "rel-2",
    );
    expect(relationshipEdge?.type).toBe("edge");
    if (relationshipEdge?.type !== "edge") throw new Error("Expected concept relationship edge");
    const sourceNode = nodes.find((node) => node.id === relationshipEdge?.sourceId);
    const targetNode = nodes.find((node) => node.id === relationshipEdge?.targetId);
    expect([sourceNode?.label, targetNode?.label]).toEqual(["Ecosystem", "Decomposer"]);
  });

  it("generates timeline with sequential events", async () => {
    const input: VisualPlannerInput = {
      documentId: "doc-1",
      documentTitle: "Evolution Timeline",
      pageCount: 2,
      concepts: [
        {
          id: "c1",
          conceptNumber: 1,
          conceptType: "process",
          title: "3.5 BYA: First Life",
          content: "Earliest evidence of life on Earth 3.5 billion years ago",
          pageNumber: 1,
          sourceSpanStart: 0,
          sourceSpanEnd: 50,
          confidence: 0.9,
        },
        {
          id: "c2",
          conceptNumber: 2,
          conceptType: "process",
          title: "540 MYA: Cambrian Explosion",
          content: "Rapid diversification of life 540 million years ago",
          pageNumber: 1,
          sourceSpanStart: 50,
          sourceSpanEnd: 100,
          confidence: 0.85,
        },
        {
          id: "c3",
          conceptNumber: 3,
          conceptType: "process",
          title: "65 MYA: Dinosaur Extinction",
          content: "Mass extinction event 65 million years ago",
          pageNumber: 2,
          sourceSpanStart: 0,
          sourceSpanEnd: 50,
          confidence: 0.85,
        },
      ],
      relationships: [
        {
          sourceConceptNumber: 1,
          targetConceptNumber: 2,
          relationshipType: "precedes",
          confidence: 0.9,
        },
        {
          sourceConceptNumber: 2,
          targetConceptNumber: 3,
          relationshipType: "precedes",
          confidence: 0.9,
        },
      ],
      chapters: [],
      sections: [],
      topics: [],
    };

    const plan = await planner.plan(input);

    expect(plan.visualType).toBe("timeline");
    const nodes = plan.elements.filter((e) => e.type === "node");
    expect(nodes.length).toBe(3);

    // Check for timeline edges
    const edges = plan.elements.filter((e) => e.type === "edge");
    expect(edges.length).toBe(2);
  });

  it("selects visual type correctly", async () => {
    const input = createProcessInput();
    const visualType = await planner.selectVisualType(input);
    expect(visualType).toBe("process");
  });

  it("includes layout hints in plan", async () => {
    const input = createProcessInput();
    const plan = await planner.plan(input);

    expect(plan.layoutHints).toBeDefined();
    expect(plan.layoutHints?.direction).toBe("TB");
    expect(plan.layoutHints?.rankSep).toBeDefined();
  });

  it("includes reasoning in plan", async () => {
    const input = createProcessInput();
    const plan = await planner.plan(input);

    expect(plan.reasoning).toBeDefined();
    expect(plan.reasoning.length).toBeGreaterThan(0);
  });
});

describe("getVisualPlanner factory", () => {
  it("returns a VisualPlanner instance", () => {
    const planner = getVisualPlanner();
    expect(planner).toBeDefined();
    expect(typeof planner.plan).toBe("function");
    expect(typeof planner.selectVisualType).toBe("function");
  });

  it("returns MockVisualPlanner by default", () => {
    const planner = getVisualPlanner();
    expect(planner).toBeInstanceOf(MockVisualPlanner);
  });
});

describe("AIVisualPlanner", () => {
  let planner: AIVisualPlanner;

  beforeEach(() => {
    planner = new AIVisualPlanner();
  });

  const createInput = (): VisualPlannerInput => ({
    documentId: "doc-1",
    documentTitle: "Test",
    pageCount: 1,
    concepts: [
      {
        id: "c1",
        conceptNumber: 1,
        conceptType: "process",
        title: "Step 1",
        content: "First step",
        pageNumber: 1,
        sourceSpanStart: 0,
        sourceSpanEnd: 20,
        confidence: 0.9,
      },
    ],
    relationships: [],
    chapters: [],
    sections: [],
    topics: [],
  });

  it("falls back to mock planner when AI fails", async () => {
    const input = createInput();
    const plan = await planner.plan(input);

    // Should return a valid plan even if AI fails
    expect(plan).toBeDefined();
    expect(plan.visualType).toBeDefined();
    expect(plan.elements).toBeDefined();
  });
});