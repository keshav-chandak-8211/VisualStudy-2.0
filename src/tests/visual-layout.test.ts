import { describe, it, expect, beforeEach } from "vitest";
import {
  HierarchicalLayoutEngine,
  RadialLayoutEngine,
  GridLayoutEngine,
  ForceDirectedLayoutEngine,
  TimelineLayoutEngine,
  getLayoutEngine,
} from "@/lib/visual/layout/engines";
import type { LayoutOptions, VisualNode, VisualEdge } from "@/lib/visual/types";

describe("Layout Engines", () => {
  const createNodes = (count: number, type: VisualNode["nodeType"] = "concept"): VisualNode[] => {
    return Array.from({ length: count }, (_, i) => ({
      type: "node" as const,
      id: `node-${i}`,
      nodeType: type,
      label: `Node ${i + 1}`,
      position: { x: 0, y: 0 },
      size: { width: 120, height: 50 },
    }));
  };

  const createEdges = (connections: Array<[number, number]>): VisualEdge[] => {
    return connections.map(([source, target], i) => ({
      type: "edge" as const,
      id: `edge-${i}`,
      sourceId: `node-${source}`,
      targetId: `node-${target}`,
      edgeType: "association" as const,
    }));
  };

  const defaultOptions: LayoutOptions = {
    direction: "TB",
    nodeSep: 80,
    rankSep: 100,
    edgeSep: 20,
    align: "UL",
    marginX: 50,
    marginY: 50,
  };

  const timelineOptions: LayoutOptions = {
    direction: "LR",
    nodeSep: 40,
    rankSep: 150,
    edgeSep: 20,
    align: "UL",
    marginX: 100,
    marginY: 100,
  };

  describe("HierarchicalLayoutEngine", () => {
    let engine: HierarchicalLayoutEngine;

    beforeEach(() => {
      engine = new HierarchicalLayoutEngine();
    });

    it("lays out a simple linear hierarchy", () => {
      const nodes = createNodes(3, "process-step");
      const edges = createEdges([[0, 1], [1, 2]]);

      const result = engine.layout(nodes, edges, [], defaultOptions);

      expect(result.nodes).toHaveLength(3);
      expect(result.edges).toHaveLength(2);

      // Check nodes are positioned
      for (const node of result.nodes) {
        expect(node.position.x).toBeGreaterThanOrEqual(0);
        expect(node.position.y).toBeGreaterThanOrEqual(0);
      }

      // Check vertical flow (TB direction)
      expect(result.nodes[0].position.y).toBeLessThan(result.nodes[1].position.y);
      expect(result.nodes[1].position.y).toBeLessThan(result.nodes[2].position.y);
    });

    it("handles branching hierarchy", () => {
      const nodes = createNodes(4, "category");
      const edges = createEdges([[0, 1], [0, 2], [0, 3]]); // root with 3 children

      const result = engine.layout(nodes, edges, [], defaultOptions);

      expect(result.nodes).toHaveLength(4);

      // Root should be at top
      const root = result.nodes.find((n) => n.id === "node-0");
      const children = result.nodes.filter((n) => n.id !== "node-0");

      expect(root).toBeDefined();
      for (const child of children) {
        expect(child.position.y).toBeGreaterThan(root!.position.y);
      }
    });

    it("handles multiple roots", () => {
      const nodes = createNodes(4, "concept");
      const edges = createEdges([[0, 1], [2, 3]]); // Two separate chains

      const result = engine.layout(nodes, edges, [], defaultOptions);

      expect(result.nodes).toHaveLength(4);
    });

    it("respects LR direction", () => {
      const nodes = createNodes(3, "process-step");
      const edges = createEdges([[0, 1], [1, 2]]);

      const result = engine.layout(nodes, edges, [], { ...defaultOptions, direction: "LR" });

      // Check horizontal flow
      expect(result.nodes[0].position.x).toBeLessThan(result.nodes[1].position.x);
      expect(result.nodes[1].position.x).toBeLessThan(result.nodes[2].position.x);
    });

    it("applies nodeSep and rankSep", () => {
      // Create fresh nodes for each layout to avoid in-place mutation issues
      const createTestSetup = () => ({
        nodes: createNodes(3, "process-step"),
        edges: createEdges([[0, 1], [1, 2]]),
      });

      // Use larger rankSep difference to overcome grid snapping
      const tightOptions = { ...defaultOptions, nodeSep: 20, rankSep: 50 };
      const looseOptions = { ...defaultOptions, nodeSep: 200, rankSep: 400 };

      const { nodes: nodes1, edges: edges1 } = createTestSetup();
      const tightResult = engine.layout(nodes1, edges1, [], tightOptions);

      const { nodes: nodes2, edges: edges2 } = createTestSetup();
      const looseResult = engine.layout(nodes2, edges2, [], looseOptions);

      const tightGap = tightResult.nodes[1].position.y - tightResult.nodes[0].position.y;
      const looseGap = looseResult.nodes[1].position.y - looseResult.nodes[0].position.y;

      expect(looseGap).toBeGreaterThan(tightGap);
    });

    it("handles cycles gracefully", () => {
      const nodes = createNodes(3, "concept");
      const edges = createEdges([[0, 1], [1, 2], [2, 0]]); // Cycle

      const result = engine.layout(nodes, edges, [], defaultOptions);

      expect(result.nodes).toHaveLength(3);
      // Should not throw, just produce some layout
    });
  });

  describe("RadialLayoutEngine", () => {
    let engine: RadialLayoutEngine;

    beforeEach(() => {
      engine = new RadialLayoutEngine();
    });

    it("places nodes in a circle around center", () => {
      const nodes = createNodes(6, "concept");
      // Create a ring structure: center connected to all others
      const edges = createEdges([[0, 1], [0, 2], [0, 3], [0, 4], [0, 5]]);

      const result = engine.layout(nodes, edges, [], defaultOptions);

      expect(result.nodes).toHaveLength(6);

      // Central node should be near viewport center
      const central = result.nodes.find((n) => n.id === "node-0");
      expect(central).toBeDefined();
      expect(Math.abs(central!.position.x + central!.size.width / 2 - 400)).toBeLessThan(50);
      expect(Math.abs(central!.position.y + central!.size.height / 2 - 300)).toBeLessThan(50);

      // Satellites should be at similar distance from center
      const satellites = result.nodes.filter((n) => n.id !== "node-0");
      const centerX = 400;
      const centerY = 300;
      const distances = satellites.map((n) =>
        Math.sqrt(
          (n.position.x + n.size.width / 2 - centerX) ** 2 +
          (n.position.y + n.size.height / 2 - centerY) ** 2
        )
      );

      const avgDistance = distances.reduce((a, b) => a + b, 0) / distances.length;
      for (const d of distances) {
        expect(Math.abs(d - avgDistance)).toBeLessThan(avgDistance * 0.3);
      }
    });

    it("handles central node with satellites", () => {
      const nodes = createNodes(5, "concept");
      // First node is central, others connect to it
      const edges = createEdges([[0, 1], [0, 2], [0, 3], [0, 4]]);

      const result = engine.layout(nodes, edges, [], defaultOptions);

      const central = result.nodes.find((n) => n.id === "node-0");
      const satellites = result.nodes.filter((n) => n.id !== "node-0");

      expect(central).toBeDefined();
      // Central should be near center (using node center)
      const centralCenterX = central!.position.x + central!.size.width / 2;
      const centralCenterY = central!.position.y + central!.size.height / 2;
      expect(Math.abs(centralCenterX - 400)).toBeLessThan(50);
      expect(Math.abs(centralCenterY - 300)).toBeLessThan(50);

      // Satellites should be at distance > rankSep from center (using node centers)
      for (const sat of satellites) {
        const satCenterX = sat.position.x + sat.size.width / 2;
        const satCenterY = sat.position.y + sat.size.height / 2;
        const dist = Math.sqrt((satCenterX - 400) ** 2 + (satCenterY - 300) ** 2);
        expect(dist).toBeGreaterThan(80); // rankSep=100, minus some for grid snap
      }
    });

    it("handles multiple disconnected components", () => {
      const nodes = createNodes(6, "concept");
      const edges = createEdges([[0, 1], [2, 3]]); // Two separate pairs + 2 isolated

      const result = engine.layout(nodes, edges, [], defaultOptions);

      expect(result.nodes).toHaveLength(6);
    });
  });

  describe("GridLayoutEngine", () => {
    let engine: GridLayoutEngine;

    beforeEach(() => {
      engine = new GridLayoutEngine();
    });

    it("arranges nodes in a grid", () => {
      const nodes = createNodes(9, "item");
      const edges = createEdges([]);

      const result = engine.layout(nodes, edges, [], defaultOptions);

      expect(result.nodes).toHaveLength(9);

      // Should form roughly 3x3 grid
      const positions = result.nodes.map((n) => ({ x: n.position.x, y: n.position.y }));
      const uniqueY = [...new Set(positions.map((p) => Math.round(p.y / 80) * 80))];
      expect(uniqueY.length).toBeLessThanOrEqual(4); // 3-4 rows
    });

    it("handles comparison layout with dimensions", () => {
      const nodes = [
        { type: "node" as const, id: "dim-0", nodeType: "label" as const, label: "Dim 1", position: { x: 0, y: 0 }, size: { width: 150, height: 40 }, metadata: { isDimension: true, gridRow: 0, gridCol: 0 } },
        { type: "node" as const, id: "dim-1", nodeType: "label" as const, label: "Dim 2", position: { x: 0, y: 0 }, size: { width: 150, height: 40 }, metadata: { isDimension: true, gridRow: 0, gridCol: 1 } },
        { type: "node" as const, id: "item-0-0", nodeType: "item" as const, label: "A1", position: { x: 0, y: 0 }, size: { width: 150, height: 60 }, metadata: { gridRow: 1, gridCol: 0 } },
        { type: "node" as const, id: "item-0-1", nodeType: "item" as const, label: "A2", position: { x: 0, y: 0 }, size: { width: 150, height: 60 }, metadata: { gridRow: 1, gridCol: 1 } },
        { type: "node" as const, id: "item-1-0", nodeType: "item" as const, label: "B1", position: { x: 0, y: 0 }, size: { width: 150, height: 60 }, metadata: { gridRow: 2, gridCol: 0 } },
        { type: "node" as const, id: "item-1-1", nodeType: "item" as const, label: "B2", position: { x: 0, y: 0 }, size: { width: 150, height: 60 }, metadata: { gridRow: 2, gridCol: 1 } },
      ];
      const edges = createEdges([]);

      const result = engine.layout(nodes, edges, [], defaultOptions);

      // Dimensions should be in row 0
      const dim0 = result.nodes.find((n) => n.id === "dim-0");
      const dim1 = result.nodes.find((n) => n.id === "dim-1");
      expect(dim0?.position.y).toBeLessThan(100);
      expect(dim1?.position.y).toBeLessThan(100);

      // Items should be in subsequent rows
      const item00 = result.nodes.find((n) => n.id === "item-0-0");
      expect(item00?.position.y).toBeGreaterThan(dim0!.position.y);
    });

    it("handles single row/column", () => {
      const nodes = createNodes(1, "concept");
      const edges = createEdges([]);

      const result = engine.layout(nodes, edges, [], defaultOptions);
      expect(result.nodes).toHaveLength(1);
    });
  });

  describe("ForceDirectedLayoutEngine", () => {
    let engine: ForceDirectedLayoutEngine;

    beforeEach(() => {
      engine = new ForceDirectedLayoutEngine();
    });

    it("separates connected nodes", () => {
      const nodes = createNodes(4, "entity");
      const edges = createEdges([[0, 1], [1, 2], [2, 3]]);

      const result = engine.layout(nodes, edges, [], defaultOptions);

      expect(result.nodes).toHaveLength(4);

      // Connected nodes should be within reasonable distance
      const n0 = result.nodes.find((n) => n.id === "node-0")!;
      const n1 = result.nodes.find((n) => n.id === "node-1")!;
      const dist = Math.sqrt((n0.position.x - n1.position.x) ** 2 + (n0.position.y - n1.position.y) ** 2);
      expect(dist).toBeLessThan(500); // Not too far
      expect(dist).toBeGreaterThan(30); // Not overlapping
    });

    it("repels unconnected nodes", () => {
      const nodes = createNodes(4, "entity");
      const edges = createEdges([]); // No connections

      const result = engine.layout(nodes, edges, [], defaultOptions);

      // All nodes should be spread out
      for (let i = 0; i < result.nodes.length; i++) {
        for (let j = i + 1; j < result.nodes.length; j++) {
          const dist = Math.sqrt(
            (result.nodes[i].position.x - result.nodes[j].position.x) ** 2 +
            (result.nodes[i].position.y - result.nodes[j].position.y) ** 2
          );
          expect(dist).toBeGreaterThan(50);
        }
      }
    });

    it("handles single node", () => {
      const nodes = createNodes(1, "entity");
      const edges = createEdges([]);

      const result = engine.layout(nodes, edges, [], defaultOptions);
      expect(result.nodes).toHaveLength(1);
    });

    it("produces deterministic output for same input", () => {
      const nodes = createNodes(5, "entity");
      const edges = createEdges([[0, 1], [1, 2], [2, 3], [3, 4]]);

      const result1 = engine.layout(nodes, edges, [], defaultOptions);
      const result2 = engine.layout(nodes, edges, [], defaultOptions);

      for (let i = 0; i < result1.nodes.length; i++) {
        expect(result1.nodes[i].position.x).toBeCloseTo(result2.nodes[i].position.x, 0);
        expect(result1.nodes[i].position.y).toBeCloseTo(result2.nodes[i].position.y, 0);
      }
    });
  });

  describe("TimelineLayoutEngine", () => {
    let engine: TimelineLayoutEngine;

    beforeEach(() => {
      engine = new TimelineLayoutEngine();
    });

    it("arranges events chronologically", () => {
      const nodes = [
        { type: "node" as const, id: "event-0", nodeType: "event" as const, label: "Event A", sublabel: "1950", position: { x: 0, y: 0 }, size: { width: 160, height: 80 }, metadata: { date: "1950-01-01", eventIndex: 0 } },
        { type: "node" as const, id: "event-1", nodeType: "event" as const, label: "Event B", sublabel: "1960", position: { x: 0, y: 0 }, size: { width: 160, height: 80 }, metadata: { date: "1960-01-01", eventIndex: 1 } },
        { type: "node" as const, id: "event-2", nodeType: "event" as const, label: "Event C", sublabel: "1970", position: { x: 0, y: 0 }, size: { width: 160, height: 80 }, metadata: { date: "1970-01-01", eventIndex: 2 } },
      ];
      const edges = createEdges([[0, 1], [1, 2]]);

      const result = engine.layout(nodes, edges, [], timelineOptions);

      expect(result.nodes).toHaveLength(3);

      // Should be in chronological order (left to right)
      expect(result.nodes[0].position.x).toBeLessThan(result.nodes[1].position.x);
      expect(result.nodes[1].position.x).toBeLessThan(result.nodes[2].position.x);

      // All on same horizontal line (roughly)
      const yPositions = result.nodes.map((n) => n.position.y);
      const avgY = yPositions.reduce((a, b) => a + b, 0) / yPositions.length;
      for (const y of yPositions) {
        expect(Math.abs(y - avgY)).toBeLessThan(50);
      }
    });

    it("handles RL direction", () => {
      const nodes = [
        { type: "node" as const, id: "event-0", nodeType: "event" as const, label: "Event A", position: { x: 0, y: 0 }, size: { width: 160, height: 80 }, metadata: { date: "1950-01-01", eventIndex: 0 } },
        { type: "node" as const, id: "event-1", nodeType: "event" as const, label: "Event B", position: { x: 0, y: 0 }, size: { width: 160, height: 80 }, metadata: { date: "1960-01-01", eventIndex: 1 } },
      ];
      const edges = createEdges([[0, 1]]);

      const result = engine.layout(nodes, edges, [], { ...timelineOptions, direction: "RL" });

      // Should be right to left
      expect(result.nodes[0].position.x).toBeGreaterThan(result.nodes[1].position.x);
    });

    it("handles events without dates", () => {
      const nodes = createNodes(3, "event");
      const edges = createEdges([[0, 1], [1, 2]]);

      const result = engine.layout(nodes, edges, [], timelineOptions);

      expect(result.nodes).toHaveLength(3);
      // Should still lay out sequentially
      expect(result.nodes[0].position.x).toBeLessThan(result.nodes[1].position.x);
    });

    it("respects rankSep for event spacing", () => {
      // Create fresh nodes for each layout to avoid in-place mutation issues
      const createTestSetup = () => ({
        nodes: createNodes(3, "event"),
        edges: createEdges([[0, 1], [1, 2]]),
      });

      const tight = engine.layout(
        createTestSetup().nodes,
        createTestSetup().edges,
        [],
        { ...timelineOptions, rankSep: 50 }
      );
      const loose = engine.layout(
        createTestSetup().nodes,
        createTestSetup().edges,
        [],
        { ...timelineOptions, rankSep: 300 }
      );

      const tightGap = tight.nodes[1].position.x - tight.nodes[0].position.x;
      const looseGap = loose.nodes[1].position.x - loose.nodes[0].position.x;

      expect(looseGap).toBeGreaterThan(tightGap);
    });
  });

  describe("getLayoutEngine factory", () => {
    it("returns HierarchicalLayoutEngine for process", () => {
      const engine = getLayoutEngine("process");
      expect(engine).toBeInstanceOf(HierarchicalLayoutEngine);
    });

    it("returns HierarchicalLayoutEngine for classification", () => {
      const engine = getLayoutEngine("classification");
      expect(engine).toBeInstanceOf(HierarchicalLayoutEngine);
    });

    it("returns RadialLayoutEngine for concept-map", () => {
      const engine = getLayoutEngine("concept-map");
      expect(engine).toBeInstanceOf(RadialLayoutEngine);
    });

    it("returns GridLayoutEngine for comparison", () => {
      const engine = getLayoutEngine("comparison");
      expect(engine).toBeInstanceOf(GridLayoutEngine);
    });

    it("returns GridLayoutEngine for labelled-diagram", () => {
      const engine = getLayoutEngine("labelled-diagram");
      expect(engine).toBeInstanceOf(GridLayoutEngine);
    });

    it("returns GridLayoutEngine for scientific-structure", () => {
      const engine = getLayoutEngine("scientific-structure");
      expect(engine).toBeInstanceOf(GridLayoutEngine);
    });

    it("returns ForceDirectedLayoutEngine for spatial-scene", () => {
      const engine = getLayoutEngine("spatial-scene");
      expect(engine).toBeInstanceOf(ForceDirectedLayoutEngine);
    });

    it("returns TimelineLayoutEngine for timeline", () => {
      const engine = getLayoutEngine("timeline");
      expect(engine).toBeInstanceOf(TimelineLayoutEngine);
    });

    it("defaults to HierarchicalLayoutEngine for unknown type", () => {
      const engine = getLayoutEngine("unknown" as never);
      expect(engine).toBeInstanceOf(HierarchicalLayoutEngine);
    });
  });
});