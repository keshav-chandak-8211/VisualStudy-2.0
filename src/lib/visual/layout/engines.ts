import {
  VisualNode,
  VisualEdge,
  VisualGroup,
  Viewport,
  LayoutOptions,
  LayoutEngine,
  Position,
} from "../types";

/**
 * Deterministic layout engines for different diagram types.
 * All engines produce consistent, reproducible layouts without randomness.
 */

// ============================================================================
// Utility Functions
// ============================================================================

function createViewport(nodes: VisualNode[], margin = 50): Viewport {
  if (nodes.length === 0) return { x: 0, y: 0, zoom: 1 };

  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;

  for (const node of nodes) {
    minX = Math.min(minX, node.position.x);
    minY = Math.min(minY, node.position.y);
    maxX = Math.max(maxX, node.position.x + node.size.width);
    maxY = Math.max(maxY, node.position.y + node.size.height);
  }

  const width = maxX - minX + 2 * margin;
  const height = maxY - minY + 2 * margin;
  const zoom = Math.min(800 / width, 600 / height, 1);

  return {
    x: minX - margin,
    y: minY - margin,
    zoom,
  };
}

function applyGridSnap(position: Position, gridSize: number): Position {
  return {
    x: Math.round(position.x / gridSize) * gridSize,
    y: Math.round(position.y / gridSize) * gridSize,
  };
}

function getNodeCenter(node: VisualNode): Position {
  return {
    x: node.position.x + node.size.width / 2,
    y: node.position.y + node.size.height / 2,
  };
}

function setNodeCenter(node: VisualNode, center: Position): void {
  node.position.x = center.x - node.size.width / 2;
  node.position.y = center.y - node.size.height / 2;
}

// ============================================================================
// Hierarchical Layout (Top-Down / Left-Right)
// For: process, classification, concept-map, timeline
// ============================================================================

export class HierarchicalLayoutEngine implements LayoutEngine {
  layout(
    nodes: VisualNode[],
    edges: VisualEdge[],
    groups: VisualGroup[],
    options?: Partial<LayoutOptions>
  ): { nodes: VisualNode[]; edges: VisualEdge[]; groups: VisualGroup[]; viewport: Viewport } {
    const opts: LayoutOptions = {
      direction: "TB",
      rankSep: 80,
      nodeSep: 60,
      edgeSep: 20,
      align: "UL",
      marginX: 50,
      marginY: 50,
      ...options,
    };

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const edgeMap = new Map<string, VisualEdge[]>();
    const inDegree = new Map<string, number>();
    const outEdges = new Map<string, VisualEdge[]>();

    // Initialize
    for (const node of nodes) {
      inDegree.set(node.id, 0);
      outEdges.set(node.id, []);
    }

    // Build adjacency
    for (const edge of edges) {
      if (!nodeMap.has(edge.sourceId) || !nodeMap.has(edge.targetId)) continue;

      outEdges.get(edge.sourceId)!.push(edge);
      inDegree.set(edge.targetId, (inDegree.get(edge.targetId) || 0) + 1);

      if (!edgeMap.has(edge.sourceId)) edgeMap.set(edge.sourceId, []);
      edgeMap.get(edge.sourceId)!.push(edge);
    }

    // Topological sort to assign ranks
    const ranks = new Map<string, number>();
    const queue: string[] = [];

    for (const [id, degree] of inDegree) {
      if (degree === 0) queue.push(id);
    }

    let currentRank = 0;
    while (queue.length > 0) {
      const nextQueue: string[] = [];
      for (const id of queue) {
        ranks.set(id, currentRank);
        for (const edge of outEdges.get(id) || []) {
          const newDegree = (inDegree.get(edge.targetId) || 0) - 1;
          inDegree.set(edge.targetId, newDegree);
          if (newDegree === 0) nextQueue.push(edge.targetId);
        }
      }
      queue.length = 0;
      queue.push(...nextQueue);
      currentRank++;
    }

    // Handle cycles - assign remaining nodes
    for (const [id, degree] of inDegree) {
      if (degree > 0 && !ranks.has(id)) {
        ranks.set(id, currentRank++);
      }
    }

    // Group nodes by rank
    const rankNodes = new Map<number, VisualNode[]>();
    for (const [id, rank] of ranks) {
      const node = nodeMap.get(id);
      if (node) {
        if (!rankNodes.has(rank)) rankNodes.set(rank, []);
        rankNodes.get(rank)!.push(node);
      }
    }

    // Position nodes
    const isHorizontal = opts.direction === "LR" || opts.direction === "RL";
    const rankKeys = Array.from(rankNodes.keys()).sort((a, b) =>
      opts.direction === "BT" || opts.direction === "RL" ? b - a : a - b
    );

    let maxRankWidth = 0;
    const rankPositions = new Map<number, number>();

    for (const rank of rankKeys) {
      const rankNodeList = rankNodes.get(rank) || [];
      let offset = opts.marginX;

      for (let i = 0; i < rankNodeList.length; i++) {
        const node = rankNodeList[i];

        if (isHorizontal) {
          // Horizontal layout: rank determines X, offset determines Y
          const xCenter = rank * (opts.rankSep + node.size.width) + opts.marginX + node.size.width / 2;
          const yCenter = offset + node.size.height / 2;
          setNodeCenter(node, { x: xCenter, y: yCenter });
        } else {
          // Vertical layout: rank determines Y, offset determines X
          const yCenter = rank * (opts.rankSep + node.size.height) + opts.marginY + node.size.height / 2;
          const xCenter = offset + node.size.width / 2;
          setNodeCenter(node, { x: xCenter, y: yCenter });
        }

        offset += node.size.width + opts.nodeSep;
      }

      const rankWidth = offset - opts.nodeSep - opts.marginX + opts.marginX;
      maxRankWidth = Math.max(maxRankWidth, rankWidth);
      rankPositions.set(rank, 0); // Center alignment handled below
    }

    // Center ranks horizontally (for vertical layout) or vertically (for horizontal)
    if (!isHorizontal) {
      for (const rank of rankKeys) {
        const rankNodeList = rankNodes.get(rank) || [];
        const rankWidth = rankNodeList.reduce(
          (sum, n) => sum + n.size.width,
          (rankNodeList.length - 1) * opts.nodeSep
        );
        const shift = (maxRankWidth - rankWidth) / 2;

        for (const node of rankNodeList) {
          node.position.x += shift;
        }
      }
    } else {
      // For horizontal layout, center vertically
      let maxRankHeight = 0;
      for (const rank of rankKeys) {
        const rankNodeList = rankNodes.get(rank) || [];
        const rankHeight = rankNodeList.reduce(
          (sum, n) => sum + n.size.height,
          (rankNodeList.length - 1) * opts.rankSep
        );
        maxRankHeight = Math.max(maxRankHeight, rankHeight);
      }
      for (const rank of rankKeys) {
        const rankNodeList = rankNodes.get(rank) || [];
        const rankHeight = rankNodeList.reduce(
          (sum, n) => sum + n.size.height,
          (rankNodeList.length - 1) * opts.rankSep
        );
        const shift = (maxRankHeight - rankHeight) / 2;
        for (const node of rankNodeList) {
          node.position.y += shift;
        }
      }
    }

    // Apply grid snap
    if (opts.align !== "none") {
      for (const node of nodes) {
        const snapped = applyGridSnap(node.position, 20);
        node.position = snapped;
      }
    }

    // Update edge waypoints for cleaner routing
    this.routeEdges(edges, nodes, opts);

    return {
      nodes,
      edges,
      groups,
      viewport: createViewport(nodes, opts.marginX),
    };
  }

  private routeEdges(
    edges: VisualEdge[],
    nodes: VisualNode[],
    options: LayoutOptions
  ): void {
    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const isHorizontal = options.direction === "LR" || options.direction === "RL";

    for (const edge of edges) {
      const source = nodeMap.get(edge.sourceId);
      const target = nodeMap.get(edge.targetId);
      if (!source || !target) continue;

      const sourceCenter = getNodeCenter(source);
      const targetCenter = getNodeCenter(target);

      // Simple orthogonal routing
      const waypoints: Position[] = [];

      if (isHorizontal) {
        // Horizontal layout: route vertically first, then horizontally
        const midY = (sourceCenter.y + targetCenter.y) / 2;
        waypoints.push({ x: sourceCenter.x, y: midY });
        waypoints.push({ x: targetCenter.x, y: midY });
      } else {
        // Vertical layout: route horizontally first, then vertically
        const midX = (sourceCenter.x + targetCenter.x) / 2;
        waypoints.push({ x: midX, y: sourceCenter.y });
        waypoints.push({ x: midX, y: targetCenter.y });
      }

      edge.waypoints = waypoints;
    }
  }
}

// ============================================================================
// Radial Layout
// For: concept-map (central concept with radiating nodes)
// ============================================================================

export class RadialLayoutEngine implements LayoutEngine {
  layout(
    nodes: VisualNode[],
    edges: VisualEdge[],
    groups: VisualGroup[],
    options?: Partial<LayoutOptions>
  ): { nodes: VisualNode[]; edges: VisualEdge[]; groups: VisualGroup[]; viewport: Viewport } {
    const opts: LayoutOptions = {
      direction: "TB",
      rankSep: 120,
      nodeSep: 80,
      edgeSep: 20,
      align: "center",
      marginX: 100,
      marginY: 100,
      ...options,
    };

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));

    // Find central nodes (highest degree or marked as core)
    const centralNodes = nodes.filter(
      (n) => n.metadata?.importance === "core" || n.nodeType === "concept"
    );
    const center = centralNodes[0] || nodes[0];

    if (!center) {
      return { nodes, edges, groups, viewport: createViewport(nodes) };
    }

    // Place center at viewport center (default 800x600)
    const viewportWidth = 800;
    const viewportHeight = 600;
    const centerPos: Position = {
      x: viewportWidth / 2,
      y: viewportHeight / 2,
    };
    setNodeCenter(center, centerPos);

    // Build adjacency for remaining nodes
    const adjacency = new Map<string, string[]>();
    for (const edge of edges) {
      if (!adjacency.has(edge.sourceId)) adjacency.set(edge.sourceId, []);
      if (!adjacency.has(edge.targetId)) adjacency.set(edge.targetId, []);
      adjacency.get(edge.sourceId)!.push(edge.targetId);
      adjacency.get(edge.targetId)!.push(edge.sourceId);
    }

    // BFS from center to assign rings
    const rings = new Map<string, number>();
    const visited = new Set<string>();
    const queue: [string, number][] = [[center.id, 0]];
    visited.add(center.id);
    rings.set(center.id, 0);

    while (queue.length > 0) {
      const [id, ring] = queue.shift()!;
      for (const neighbor of adjacency.get(id) || []) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          rings.set(neighbor, ring + 1);
          queue.push([neighbor, ring + 1]);
        }
      }
    }

    // Group by ring
    const ringNodes = new Map<number, VisualNode[]>();
    for (const [id, ring] of rings) {
      const node = nodeMap.get(id);
      if (node) {
        if (!ringNodes.has(ring)) ringNodes.set(ring, []);
        ringNodes.get(ring)!.push(node);
      }
    }

    // Position nodes in rings
    const maxRing = Math.max(...rings.values());

    for (let ring = 1; ring <= maxRing; ring++) {
      const ringNodeList = ringNodes.get(ring) || [];
      if (ringNodeList.length === 0) continue;

      const radius = ring * opts.rankSep;
      const angleStep = (2 * Math.PI) / ringNodeList.length;

      for (let i = 0; i < ringNodeList.length; i++) {
        const node = ringNodeList[i];
        const angle = i * angleStep - Math.PI / 2; // Start from top

        setNodeCenter(node, {
          x: centerPos.x + radius * Math.cos(angle),
          y: centerPos.y + radius * Math.sin(angle),
        });
      }
    }

    // Apply grid snap
    for (const node of nodes) {
      const snapped = applyGridSnap(node.position, 20);
      node.position = snapped;
    }

    // Route edges as curves
    for (const edge of edges) {
      const source = nodeMap.get(edge.sourceId);
      const target = nodeMap.get(edge.targetId);
      if (!source || !target) continue;

      const targetCenter = getNodeCenter(target);

      // Curved path via center
      const midAngle = Math.atan2(
        targetCenter.y - centerPos.y,
        targetCenter.x - centerPos.x
      );
      const controlRadius = (getNodeCenter(source).x - centerPos.x) ** 2 +
        (getNodeCenter(source).y - centerPos.y) ** 2;
      const controlDist = Math.sqrt(controlRadius) * 0.5;

      edge.waypoints = [
        {
          x: centerPos.x + controlDist * Math.cos(midAngle),
          y: centerPos.y + controlDist * Math.sin(midAngle),
        },
      ];
    }

    return {
      nodes,
      edges,
      groups,
      viewport: createViewport(nodes, opts.marginX),
    };
  }
}

// ============================================================================
// Grid Layout
// For: comparison (table/matrix), labelled-diagram
// ============================================================================

export class GridLayoutEngine implements LayoutEngine {
  layout(
    nodes: VisualNode[],
    edges: VisualEdge[],
    groups: VisualGroup[],
    options?: Partial<LayoutOptions>
  ): { nodes: VisualNode[]; edges: VisualEdge[]; groups: VisualGroup[]; viewport: Viewport } {
    const opts: LayoutOptions = {
      direction: "TB",
      rankSep: 60,
      nodeSep: 20,
      edgeSep: 10,
      align: "UL",
      marginX: 50,
      marginY: 50,
      ...options,
    };

    // Group nodes by row/column from metadata
    const gridPositions = new Map<string, { row: number; col: number }>();

    for (const node of nodes) {
      const row = (node.metadata?.gridRow as number) ?? 0;
      const col = (node.metadata?.gridCol as number) ?? 0;
      gridPositions.set(node.id, { row, col });
    }

    // Find grid dimensions
    let maxRow = 0,
      maxCol = 0;
    for (const { row, col } of gridPositions.values()) {
      maxRow = Math.max(maxRow, row);
      maxCol = Math.max(maxCol, col);
    }

    // Calculate cell sizes
    const cellWidth = Math.max(
      ...nodes.map((n) => n.size.width + opts.nodeSep)
    );
    const cellHeight = Math.max(
      ...nodes.map((n) => n.size.height + opts.rankSep)
    );

    // Position nodes
    for (const node of nodes) {
      const pos = gridPositions.get(node.id) || { row: 0, col: 0 };
      node.position.x = opts.marginX + pos.col * cellWidth;
      node.position.y = opts.marginY + pos.row * cellHeight;
    }

    // Route edges as straight lines
    for (const edge of edges) {
      edge.waypoints = [];
    }

    return {
      nodes,
      edges,
      groups,
      viewport: createViewport(nodes, opts.marginX),
    };
  }
}

// ============================================================================
// Force-Directed Layout (deterministic variant)
// For: concept-map alternative, spatial-scene
// ============================================================================

export class ForceDirectedLayoutEngine implements LayoutEngine {
  layout(
    nodes: VisualNode[],
    edges: VisualEdge[],
    groups: VisualGroup[],
    options?: Partial<LayoutOptions>
  ): { nodes: VisualNode[]; edges: VisualEdge[]; groups: VisualGroup[]; viewport: Viewport } {
    const opts: LayoutOptions = {
      direction: "TB",
      rankSep: 100,
      nodeSep: 80,
      edgeSep: 20,
      align: "center",
      marginX: 100,
      marginY: 100,
      ...options,
    };

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));
    const iterations = 100;
    const repulsion = 5000;
    const attraction = 0.05;
    const damping = 0.9;

    // Initialize positions randomly but deterministically
    const seed = 12345;
    let random = seed;
    function nextRandom() {
      random = (random * 1664525 + 1013904223) % 4294967296;
      return random / 4294967296;
    }

    for (const node of nodes) {
      if (node.position.x === 0 && node.position.y === 0) {
        node.position.x = opts.marginX + nextRandom() * 600;
        node.position.y = opts.marginY + nextRandom() * 600;
      }
    }

    // Build edge lookup
    const edgePairs = edges.map((e) => ({
      source: nodeMap.get(e.sourceId)!,
      target: nodeMap.get(e.targetId)!,
    })).filter((p) => p.source && p.target);

    // Force-directed iterations
    for (let iter = 0; iter < iterations; iter++) {
      const forces = new Map<string, { x: number; y: number }>();

      // Repulsion between all nodes
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const n1 = nodes[i];
          const n2 = nodes[j];
          const dx = n1.position.x - n2.position.x;
          const dy = n1.position.y - n2.position.y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const force = repulsion / (dist * dist);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;

          const f1 = forces.get(n1.id) || { x: 0, y: 0 };
          f1.x += fx;
          f1.y += fy;
          forces.set(n1.id, f1);

          const f2 = forces.get(n2.id) || { x: 0, y: 0 };
          f2.x -= fx;
          f2.y -= fy;
          forces.set(n2.id, f2);
        }
      }

      // Attraction along edges
      for (const { source, target } of edgePairs) {
        const dx = target.position.x - source.position.x;
        const dy = target.position.y - source.position.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = attraction * dist;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;

        const f1 = forces.get(source.id) || { x: 0, y: 0 };
        f1.x += fx;
        f1.y += fy;
        forces.set(source.id, f1);

        const f2 = forces.get(target.id) || { x: 0, y: 0 };
        f2.x -= fx;
        f2.y -= fy;
        forces.set(target.id, f2);
      }

      // Apply forces
      for (const node of nodes) {
        const force = forces.get(node.id);
        if (force) {
          node.position.x += force.x * damping;
          node.position.y += force.y * damping;
        }
      }
    }

    // Apply grid snap with larger grid for force-directed
    for (const node of nodes) {
      const snapped = applyGridSnap(node.position, 40);
      node.position = snapped;
    }

    // Route edges as straight lines
    for (const edge of edges) {
      edge.waypoints = [];
    }

    return {
      nodes,
      edges,
      groups,
      viewport: createViewport(nodes, opts.marginX),
    };
  }
}

// ============================================================================
// Timeline Layout
// For: timeline (horizontal or vertical)
// ============================================================================

export class TimelineLayoutEngine implements LayoutEngine {
  layout(
    nodes: VisualNode[],
    edges: VisualEdge[],
    groups: VisualGroup[],
    options?: Partial<LayoutOptions>
  ): { nodes: VisualNode[]; edges: VisualEdge[]; groups: VisualGroup[]; viewport: Viewport } {
    const opts: LayoutOptions = {
      direction: "LR",
      rankSep: 150,
      nodeSep: 40,
      edgeSep: 20,
      align: "UL",
      marginX: 100,
      marginY: 100,
      ...options,
    };

    // Sort nodes by date from metadata
    const sortedNodes = [...nodes].sort((a, b) => {
      const dateA = a.metadata?.date && typeof a.metadata.date === "string" ? new Date(a.metadata.date).getTime() : 0;
      const dateB = b.metadata?.date && typeof b.metadata.date === "string" ? new Date(b.metadata.date).getTime() : 0;
      return dateA - dateB;
    });

    // Position along timeline
    for (let i = 0; i < sortedNodes.length; i++) {
      const node = sortedNodes[i];
      if (opts.direction === "LR") {
        node.position.x = opts.marginX + i * opts.rankSep;
        node.position.y = opts.marginY;
      } else if (opts.direction === "RL") {
        // Right-to-left: start from right and go left
        node.position.x = opts.marginX + (sortedNodes.length - 1 - i) * opts.rankSep;
        node.position.y = opts.marginY;
      } else if (opts.direction === "TB") {
        node.position.x = opts.marginX;
        node.position.y = opts.marginY + i * opts.rankSep;
      } else {
        // BT
        node.position.x = opts.marginX;
        node.position.y = opts.marginY + (sortedNodes.length - 1 - i) * opts.rankSep;
      }
    }

    // Apply grid snap
    for (const node of nodes) {
      const snapped = applyGridSnap(node.position, 20);
      node.position = snapped;
    }

    // Route edges as straight lines
    for (const edge of edges) {
      edge.waypoints = [];
    }

    return {
      nodes,
      edges,
      groups,
      viewport: createViewport(nodes, opts.marginX),
    };
  }
}

// ============================================================================
// Layout Engine Factory
// ============================================================================

export function createLayoutEngine(visualType: string): LayoutEngine {
  switch (visualType) {
    case "process":
    case "classification":
      return new HierarchicalLayoutEngine();
    case "concept-map":
      return new RadialLayoutEngine();
    case "comparison":
      return new GridLayoutEngine();
    case "timeline":
      return new TimelineLayoutEngine();
    case "scientific-structure":
    case "labelled-diagram":
      return new GridLayoutEngine();
    case "spatial-scene":
      return new ForceDirectedLayoutEngine();
    default:
      return new HierarchicalLayoutEngine();
  }
}

export const getLayoutEngine = createLayoutEngine;