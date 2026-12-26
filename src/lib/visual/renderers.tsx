import React from "react";
import {
  Diagram,
  VisualNode,
  VisualEdge,
  VisualGroup,
  VisualLabel,
  VisualImage,
  VisualAnnotation,
  VisualElement,
  Position,
  Style,
  Viewport,
} from "./types";

/**
 * Base rendering utilities using Spatial Studio design tokens.
 * All components use CSS custom properties (--vs-*) for theming.
 */

// ============================================================================
// Design Token Constants
// ============================================================================

export const VisualDesignTokens = {
  // Colors
  colors: {
    bgPrimary: "var(--vs-bg-primary, #ffffff)",
    bgSecondary: "var(--vs-bg-secondary, #f8fafc)",
    bgTertiary: "var(--vs-bg-tertiary, #f1f5f9)",
    fgPrimary: "var(--vs-fg-primary, #0f172a)",
    fgSecondary: "var(--vs-fg-secondary, #475569)",
    fgMuted: "var(--vs-fg-muted, #94a3b8)",
    accentPrimary: "var(--vs-accent-primary, #2563eb)",
    accentSecondary: "var(--vs-accent-secondary, #0d9488)",
    accentTertiary: "var(--vs-accent-tertiary, #7c3aed)",
    borderPrimary: "var(--vs-border-primary, #e2e8f0)",
    borderSecondary: "var(--vs-border-secondary, #cbd5e1)",
    focusRing: "var(--vs-focus-ring, #2563eb)",
    success: "var(--vs-success, #16a34a)",
    warning: "var(--vs-warning, #f59e0b)",
    error: "var(--vs-error, #dc2626)",
    nodeProcess: "var(--vs-node-process, #2563eb)",
    nodeClassification: "var(--vs-node-classification, #0d9488)",
    nodeComparison: "var(--vs-node-comparison, #7c3aed)",
    nodeConcept: "var(--vs-node-concept, #ea580c)",
    nodeEvent: "var(--vs-node-event, #dc2626)",
    nodeStructure: "var(--vs-node-structure, #0891b2)",
    nodeEntity: "var(--vs-node-entity, #65a30d)",
    nodeLabel: "var(--vs-node-label, #9333ea)",
  },

  // Spacing
  spacing: {
    xs: "var(--vs-space-xs, 4px)",
    sm: "var(--vs-space-sm, 8px)",
    md: "var(--vs-space-md, 16px)",
    lg: "var(--vs-space-lg, 24px)",
    xl: "var(--vs-space-xl, 32px)",
  },

  // Border radius
  radius: {
    sm: "var(--vs-radius-sm, 4px)",
    md: "var(--vs-radius-md, 8px)",
    lg: "var(--vs-radius-lg, 12px)",
    full: "var(--vs-radius-full, 9999px)",
  },

  // Shadows
  shadows: {
    sm: "var(--vs-shadow-sm, 0 1px 2px 0 rgb(0 0 0 / 0.05))",
    md: "var(--vs-shadow-md, 0 4px 6px -1px rgb(0 0 0 / 0.1))",
    lg: "var(--vs-shadow-lg, 0 10px 15px -3px rgb(0 0 0 / 0.1))",
  },

  // Typography
  typography: {
    fontSans: "var(--vs-font-sans, system-ui, -apple-system, sans-serif)",
    fontMono: "var(--vs-font-mono, ui-monospace, SFMono-Regular, monospace)",
    textXs: "var(--vs-text-xs, 0.75rem)",
    textSm: "var(--vs-text-sm, 0.875rem)",
    textBase: "var(--vs-text-base, 1rem)",
    textLg: "var(--vs-text-lg, 1.125rem)",
    textXl: "var(--vs-text-xl, 1.25rem)",
  },

  // Transitions
  transitions: {
    fast: "var(--vs-transition-fast, 150ms ease)",
    normal: "var(--vs-transition-normal, 200ms ease)",
    slow: "var(--vs-transition-slow, 300ms ease)",
  },
} as const;

// ============================================================================
// Utility Functions
// ============================================================================

export function getNodeColor(nodeType: VisualNode["nodeType"]): string {
  const colorMap: Record<Exclude<VisualNode["nodeType"], undefined>, string> = {
    "process-step": VisualDesignTokens.colors.nodeProcess,
    category: VisualDesignTokens.colors.nodeClassification,
    concept: VisualDesignTokens.colors.nodeConcept,
    event: VisualDesignTokens.colors.nodeEvent,
    "structure-part": VisualDesignTokens.colors.nodeStructure,
    entity: VisualDesignTokens.colors.nodeEntity,
    item: VisualDesignTokens.colors.nodeComparison,
    label: VisualDesignTokens.colors.nodeLabel,
    decision: VisualDesignTokens.colors.accentTertiary,
    "start-end": VisualDesignTokens.colors.success,
  };
  if (!nodeType) return VisualDesignTokens.colors.accentPrimary;
  return colorMap[nodeType] || VisualDesignTokens.colors.accentPrimary;
}

export function getEdgeColor(edgeType: VisualEdge["edgeType"]): string {
  const colorMap: Record<Exclude<VisualEdge["edgeType"], undefined>, string> = {
    flow: VisualDesignTokens.colors.nodeProcess,
    hierarchy: VisualDesignTokens.colors.nodeClassification,
    association: VisualDesignTokens.colors.nodeConcept,
    "part-of": VisualDesignTokens.colors.nodeStructure,
    causes: VisualDesignTokens.colors.nodeEvent,
    comparison: VisualDesignTokens.colors.nodeComparison,
    spatial: VisualDesignTokens.colors.nodeEntity,
    dependency: VisualDesignTokens.colors.warning,
    "leads-to": VisualDesignTokens.colors.accentSecondary,
  };
  if (!edgeType) return VisualDesignTokens.colors.fgSecondary;
  return colorMap[edgeType] || VisualDesignTokens.colors.fgSecondary;
}

export function applyStyle(element: React.CSSProperties, style?: Style): React.CSSProperties {
  if (!style) return element;
  return {
    ...element,
    ...(style.fill && { backgroundColor: style.fill }),
    ...(style.stroke && { borderColor: style.stroke }),
    ...(style.strokeWidth && { borderWidth: style.strokeWidth }),
    ...(style.strokeDasharray && { borderStyle: style.strokeDasharray.includes(",") ? "dashed" : "solid" }),
    ...(style.opacity !== undefined && { opacity: style.opacity }),
    ...(style.fontSize && { fontSize: style.fontSize }),
    ...(style.fontWeight && { fontWeight: style.fontWeight }),
    ...(style.fontFamily && { fontFamily: style.fontFamily }),
    ...(style.textAlign && { textAlign: style.textAlign }),
  };
}

// ============================================================================
// SVG Path Utilities
// ============================================================================

export function getEdgePath(
  source: Position,
  target: Position,
  edgeType: VisualEdge["edgeType"],
  waypoints?: Position[]
): string {
  if (waypoints && waypoints.length > 0) {
    // Waypoint-based path
    let path = `M ${source.x} ${source.y}`;
    for (const wp of waypoints) {
      path += ` L ${wp.x} ${wp.y}`;
    }
    path += ` L ${target.x} ${target.y}`;
    return path;
  }

  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const distance = Math.sqrt(dx * dx + dy * dy);

  switch (edgeType) {
    case "flow":
    case "hierarchy": {
      // Curved orthogonal path
      const midX = source.x + dx / 2;
      return `M ${source.x} ${source.y} C ${midX} ${source.y}, ${midX} ${target.y}, ${target.x} ${target.y}`;
    }
    case "causes": {
      // Slight curve for causality
      const curveX = source.x + dx * 0.3;
      const curveY = source.y + dy * 0.5;
      return `M ${source.x} ${source.y} Q ${curveX} ${curveY}, ${target.x} ${target.y}`;
    }
    case "spatial": {
      // Dotted line for spatial
      return `M ${source.x} ${source.y} L ${target.x} ${target.y}`;
    }
    default: {
      // Straight line with slight curve for association
      const midX = source.x + dx / 2;
      const midY = source.y + dy / 2;
      const perpX = -dy / (distance || 1) * 20;
      const perpY = dx / (distance || 1) * 20;
      return `M ${source.x} ${source.y} Q ${midX + perpX} ${midY + perpY}, ${target.x} ${target.y}`;
    }
  }
}

export function getArrowhead(edgeType: VisualEdge["edgeType"]): string {
  switch (edgeType) {
    case "flow":
    case "hierarchy":
    case "causes":
      return "triangle";
    case "comparison":
      return "diamond";
    case "part-of":
      return "circle";
    default:
      return "none";
  }
}


// ============================================================================
// React Components
// ============================================================================

interface DiagramRendererProps {
  diagram: Diagram;
  viewport?: Viewport;
  onElementClick?: (element: VisualElement) => void;
  onElementHover?: (element: VisualElement | null) => void;
  selectedElementIds?: Set<string>;
  showSourceRefs?: boolean;
  className?: string;
}

export function DiagramRenderer({
  diagram,
  viewport = { x: 0, y: 0, zoom: 1, width: 800, height: 600 },
  onElementClick,
  onElementHover,
  selectedElementIds = new Set(),
  showSourceRefs = false,
  className = "",
}: DiagramRendererProps) {
  const transform = `translate(${-viewport.x * viewport.zoom}px, ${-viewport.y * viewport.zoom}px) scale(${viewport.zoom})`;
  const svgWidth = diagram.viewport?.width || 1600;
  const svgHeight = diagram.viewport?.height || 1200;

  return (
    <div
      className={`vs-diagram-renderer ${className}`}
      style={{
        width: viewport.width,
        height: viewport.height,
        overflow: "hidden",
        backgroundColor: VisualDesignTokens.colors.bgPrimary,
        position: "relative",
        fontFamily: VisualDesignTokens.typography.fontSans,
      }}
    >
      <div
        style={{
          transform,
          transformOrigin: "0 0",
          position: "absolute",
          top: 0,
          left: 0,
        }}
      >
        <svg
          width={svgWidth}
          height={svgHeight}
          style={{
            overflow: "visible",
            backgroundColor: "transparent",
          }}
        >
          {/* Definitions for markers */}
          <defs>
            <marker
              id="arrow-triangle"
              markerWidth="10"
              markerHeight="10"
              refX="8"
              refY="3"
              orient="auto"
              markerUnits="strokeWidth"
            >
              <path d="M0,0 L0,6 L9,3 z" fill="currentColor" />
            </marker>
            <marker
              id="arrow-diamond"
              markerWidth="10"
              markerHeight="10"
              refX="8"
              refY="5"
              orient="auto"
              markerUnits="strokeWidth"
            >
              <path d="M0,5 L5,0 L10,5 L5,10 z" fill="currentColor" />
            </marker>
            <marker
              id="arrow-circle"
              markerWidth="10"
              markerHeight="10"
              refX="8"
              refY="5"
              orient="auto"
              markerUnits="strokeWidth"
            >
              <circle cx="5" cy="5" r="4" fill="currentColor" />
            </marker>
          </defs>

          {/* Groups (rendered first, behind nodes) */}
          {diagram.elements
            .filter((e): e is VisualGroup => e.type === "group")
            .map((group) => (
              <GroupRenderer
                key={group.id}
                group={group}
                diagram={diagram}
                onClick={onElementClick}
                onHover={onElementHover}
                isSelected={selectedElementIds.has(group.id)}
              />
            ))}

          {/* Edges */}
          {diagram.elements
            .filter((e): e is VisualEdge => e.type === "edge")
            .map((edge) => (
              <EdgeRenderer
                key={edge.id}
                edge={edge}
                diagram={diagram}
                onClick={onElementClick}
                onHover={onElementHover}
                isSelected={selectedElementIds.has(edge.id)}
              />
            ))}

          {/* Nodes */}
          {diagram.elements
            .filter((e): e is VisualNode => e.type === "node")
            .map((node) => (
              <NodeRenderer
                key={node.id}
                node={node}
                onClick={onElementClick}
                onHover={onElementHover}
                isSelected={selectedElementIds.has(node.id)}
                showSourceRef={showSourceRefs}
              />
            ))}

          {/* Images */}
          {diagram.elements
            .filter((e): e is VisualImage => e.type === "image")
            .map((image) => (
              <ImageRenderer
                key={image.id}
                image={image}
                onClick={onElementClick}
                onHover={onElementHover}
                isSelected={selectedElementIds.has(image.id)}
              />
            ))}

          {/* Labels */}
          {diagram.elements
            .filter((e): e is VisualLabel => e.type === "label")
            .map((label) => (
              <LabelRenderer
                key={label.id}
                label={label}
                onClick={onElementClick}
                onHover={onElementHover}
              />
            ))}

          {/* Annotations */}
          {diagram.elements
            .filter((e): e is VisualAnnotation => e.type === "annotation")
            .map((annotation) => (
              <AnnotationRenderer
                key={annotation.id}
                annotation={annotation}
                onClick={onElementClick}
                onHover={onElementHover}
              />
            ))}
        </svg>
      </div>

      {/* Viewport indicator */}
      <div
        style={{
          position: "absolute",
          bottom: 12,
          right: 12,
          padding: "4px 8px",
          backgroundColor: VisualDesignTokens.colors.bgSecondary,
          border: `1px solid ${VisualDesignTokens.colors.borderPrimary}`,
          borderRadius: VisualDesignTokens.radius.sm,
          fontSize: VisualDesignTokens.typography.textXs,
          color: VisualDesignTokens.colors.fgSecondary,
          pointerEvents: "none",
        }}
      >
        {Math.round(viewport.zoom * 100)}%
      </div>
    </div>
  );
}

// ============================================================================
// Individual Element Renderers
// ============================================================================

interface NodeRendererProps {
  node: VisualNode;
  onClick?: (element: VisualElement) => void;
  onHover?: (element: VisualElement | null) => void;
  isSelected: boolean;
  showSourceRef: boolean;
}

function NodeRenderer({ node, onClick, onHover, isSelected, showSourceRef }: NodeRendererProps) {
  const color = getNodeColor(node.nodeType);

  const nodeStyle: React.CSSProperties = {
    position: "absolute",
    left: node.position.x - node.size.width / 2,
    top: node.position.y - node.size.height / 2,
    width: node.size.width,
    height: node.size.height,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: VisualDesignTokens.spacing.sm,
    borderRadius: VisualDesignTokens.radius.md,
    backgroundColor: isSelected ? color : "white",
    border: `2px solid ${isSelected ? color : VisualDesignTokens.colors.borderPrimary}`,
    boxShadow: isSelected ? VisualDesignTokens.shadows.lg : VisualDesignTokens.shadows.md,
    color: isSelected ? "white" : VisualDesignTokens.colors.fgPrimary,
    cursor: onClick ? "pointer" : "default",
    transition: VisualDesignTokens.transitions.fast,
    zIndex: 10,
    textAlign: "center",
    fontSize: VisualDesignTokens.typography.textSm,
    lineHeight: 1.3,
    overflow: "hidden",
  };

  // Apply custom style
  const finalStyle = applyStyle(nodeStyle, node.style);

  const handleMouseEnter = () => onHover?.(node);
  const handleMouseLeave = () => onHover?.(null);
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick?.(node);
  };

  return (
    <foreignObject
      x={node.position.x - node.size.width / 2}
      y={node.position.y - node.size.height / 2}
      width={node.size.width}
      height={node.size.height}
      style={{ pointerEvents: onClick ? "auto" : "none" }}
    >
      <div
        style={finalStyle}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={handleClick}
        data-node-id={node.id}
        data-node-type={node.nodeType}
      >
        {node.sublabel && (
          <div
            style={{
              fontSize: VisualDesignTokens.typography.textXs,
              opacity: isSelected ? 0.8 : 0.6,
              marginBottom: 2,
              fontWeight: 500,
            }}
          >
            {node.sublabel}
          </div>
        )}
        <div style={{ fontWeight: 600, wordBreak: "break-word" }}>{node.label}</div>
        {showSourceRef && node.sourceRef && (
          <div
            style={{
              fontSize: VisualDesignTokens.typography.textXs,
              opacity: 0.5,
              marginTop: 4,
              fontFamily: VisualDesignTokens.typography.fontMono,
            }}
          >
            p.{node.sourceRef.pageNumber}
          </div>
        )}
      </div>
    </foreignObject>
  );
}

interface EdgeRendererProps {
  edge: VisualEdge;
  diagram: Diagram;
  onClick?: (element: VisualElement) => void;
  onHover?: (element: VisualElement | null) => void;
  isSelected: boolean;
}

function EdgeRenderer({ edge, diagram, onClick, onHover, isSelected }: EdgeRendererProps) {
  const sourceNode = diagram.elements.find(
    (e): e is VisualNode => e.type === "node" && e.id === edge.sourceId
  );
  const targetNode = diagram.elements.find(
    (e): e is VisualNode => e.type === "node" && e.id === edge.targetId
  );

  if (!sourceNode || !targetNode) return null;

  const sourcePos = getEdgeConnectionPoint(sourceNode, targetNode.position);
  const targetPos = getEdgeConnectionPoint(targetNode, sourceNode.position);

  const path = getEdgePath(sourcePos, targetPos, edge.edgeType, edge.waypoints);
  const color = getEdgeColor(edge.edgeType);
  const strokeWidth = isSelected ? 3 : 2;
  const opacity = isSelected ? 1 : 0.7;

  const handleMouseEnter = () => onHover?.(edge);
  const handleMouseLeave = () => onHover?.(null);
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick?.(edge);
  };

  const markerId = `arrow-${getArrowhead(edge.edgeType)}`;

  return (
    <g
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      data-edge-id={edge.id}
      data-edge-type={edge.edgeType}
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      <path
        d={path}
        stroke={color}
        strokeWidth={strokeWidth}
        fill="none"
        opacity={opacity}
        strokeDasharray={edge.edgeType === "spatial" ? "5,5" : "none"}
        markerEnd={`url(#${markerId})`}
        style={{
          transition: VisualDesignTokens.transitions.fast,
        }}
      />
      {edge.label && (
        <text
          x={(sourcePos.x + targetPos.x) / 2}
          y={(sourcePos.y + targetPos.y) / 2 - 8}
          textAnchor="middle"
          dominantBaseline="middle"
          fill={color}
          fontSize={VisualDesignTokens.typography.textXs}
          fontFamily={VisualDesignTokens.typography.fontSans}
          pointerEvents="none"
        >
          {edge.label}
        </text>
      )}
    </g>
  );
}

function getEdgeConnectionPoint(node: VisualNode, otherPos: Position): Position {
  const dx = otherPos.x - node.position.x;
  const dy = otherPos.y - node.position.y;
  const angle = Math.atan2(dy, dx);

  // Rectangular node bounds
  const halfW = node.size.width / 2;
  const halfH = node.size.height / 2;

  // Find intersection with rectangle
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);

  let t: number;
  if (Math.abs(cos) < 0.001) {
    t = halfH / Math.abs(sin);
  } else if (Math.abs(sin) < 0.001) {
    t = halfW / Math.abs(cos);
  } else {
    const tX = halfW / Math.abs(cos);
    const tY = halfH / Math.abs(sin);
    t = Math.min(tX, tY);
  }

  return {
    x: node.position.x + cos * t,
    y: node.position.y + sin * t,
  };
}

interface GroupRendererProps {
  group: VisualGroup;
  diagram: Diagram;
  onClick?: (element: VisualElement) => void;
  onHover?: (element: VisualElement | null) => void;
  isSelected: boolean;
}

function GroupRenderer({ group, diagram, onClick, onHover, isSelected }: GroupRendererProps) {
  const childNodes = group.childIds
    .map((id) => diagram.elements.find((e): e is VisualNode => e.type === "node" && e.id === id))
    .filter((n): n is VisualNode => n !== undefined);

  if (childNodes.length === 0) return null;

  // Calculate bounds from children
  let minX = Infinity,
    minY = Infinity,
    maxX = -Infinity,
    maxY = -Infinity;

  for (const node of childNodes) {
    minX = Math.min(minX, node.position.x - node.size.width / 2);
    minY = Math.min(minY, node.position.y - node.size.height / 2);
    maxX = Math.max(maxX, node.position.x + node.size.width / 2);
    maxY = Math.max(maxY, node.position.y + node.size.height / 2);
  }

  const padding = 20;
  const bounds = {
    x: minX - padding,
    y: minY - padding,
    width: maxX - minX + padding * 2,
    height: maxY - minY + padding * 2,
  };

  const handleMouseEnter = () => onHover?.(group);
  const handleMouseLeave = () => onHover?.(null);
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick?.(group);
  };

  return (
    <g
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      data-group-id={group.id}
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      <rect
        x={bounds.x}
        y={bounds.y}
        width={bounds.width}
        height={bounds.height}
        rx={VisualDesignTokens.radius.lg}
        ry={VisualDesignTokens.radius.lg}
        fill={VisualDesignTokens.colors.bgTertiary}
        stroke={isSelected ? VisualDesignTokens.colors.accentPrimary : VisualDesignTokens.colors.borderSecondary}
        strokeWidth={isSelected ? 2 : 1}
        strokeDasharray={group.groupType === "phase" ? "5,5" : "none"}
        opacity={0.5}
        pointerEvents="none"
      />
      <text
        x={bounds.x + 12}
        y={bounds.y + 20}
        fill={VisualDesignTokens.colors.fgSecondary}
        fontSize={VisualDesignTokens.typography.textSm}
        fontWeight={600}
        fontFamily={VisualDesignTokens.typography.fontSans}
        pointerEvents="none"
      >
        {group.label}
      </text>
    </g>
  );
}

interface ImageRendererProps {
  image: VisualImage;
  onClick?: (element: VisualElement) => void;
  onHover?: (element: VisualElement | null) => void;
  isSelected: boolean;
}

function ImageRenderer({ image, onClick, onHover, isSelected }: ImageRendererProps) {
  const handleMouseEnter = () => onHover?.(image);
  const handleMouseLeave = () => onHover?.(null);
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick?.(image);
  };

  return (
    <g
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      data-image-id={image.id}
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      <image
        x={image.position.x - image.size.width / 2}
        y={image.position.y - image.size.height / 2}
        width={image.size.width}
        height={image.size.height}
        href={image.src}
        preserveAspectRatio="xMidYMid meet"
        style={{
          borderRadius: VisualDesignTokens.radius.md,
          boxShadow: isSelected ? VisualDesignTokens.shadows.lg : VisualDesignTokens.shadows.md,
          border: isSelected ? `2px solid ${VisualDesignTokens.colors.accentPrimary}` : "none",
        }}
      />
      {image.alt && (
        <text
          x={image.position.x}
          y={image.position.y + image.size.height / 2 + 16}
          textAnchor="middle"
          fill={VisualDesignTokens.colors.fgMuted}
          fontSize={VisualDesignTokens.typography.textXs}
          fontFamily={VisualDesignTokens.typography.fontSans}
          pointerEvents="none"
        >
          {image.alt}
        </text>
      )}
    </g>
  );
}

interface LabelRendererProps {
  label: VisualLabel;
  onClick?: (element: VisualElement) => void;
  onHover?: (element: VisualElement | null) => void;
}

function LabelRenderer({ label, onClick, onHover }: LabelRendererProps) {
  const handleMouseEnter = () => onHover?.(label);
  const handleMouseLeave = () => onHover?.(null);
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick?.(label);
  };

  return (
    <text
      x={label.position.x}
      y={label.position.y}
      textAnchor={label.style?.textAlign === "center" ? "middle" : "start"}
      dominantBaseline="middle"
      fill={label.style?.fill || VisualDesignTokens.colors.fgPrimary}
      fontSize={label.style?.fontSize || VisualDesignTokens.typography.textBase}
      fontWeight={label.style?.fontWeight || 500}
      fontFamily={label.style?.fontFamily || VisualDesignTokens.typography.fontSans}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      data-label-id={label.id}
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      {label.text}
    </text>
  );
}

interface AnnotationRendererProps {
  annotation: VisualAnnotation;
  onClick?: (element: VisualElement) => void;
  onHover?: (element: VisualElement | null) => void;
}

function AnnotationRenderer({ annotation, onClick, onHover }: AnnotationRendererProps) {
  const handleMouseEnter = () => onHover?.(annotation);
  const handleMouseLeave = () => onHover?.(null);
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick?.(annotation);
  };

  const bgColor =
    annotation.annotationType === "note"
      ? VisualDesignTokens.colors.accentSecondary
      : annotation.annotationType === "warning"
        ? VisualDesignTokens.colors.warning
        : VisualDesignTokens.colors.accentTertiary;

  return (
    <g
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      data-annotation-id={annotation.id}
      style={{ cursor: onClick ? "pointer" : "default" }}
    >
      <foreignObject
        x={annotation.position.x}
        y={annotation.position.y}
        width={200}
        height={80}
      >
        <div
          style={{
            backgroundColor: bgColor,
            color: "white",
            padding: VisualDesignTokens.spacing.sm,
            borderRadius: VisualDesignTokens.radius.md,
            fontSize: VisualDesignTokens.typography.textXs,
            fontFamily: VisualDesignTokens.typography.fontSans,
            boxShadow: VisualDesignTokens.shadows.md,
            maxWidth: 200,
            wordBreak: "break-word",
          }}
        >
          <strong>{annotation.annotationType.toUpperCase()}: </strong>
          {annotation.text}
        </div>
      </foreignObject>
    </g>
  );
}

// ============================================================================
// Specialized Diagram Renderers
// ============================================================================

export function ProcessDiagramRenderer(props: DiagramRendererProps) {
  return <DiagramRenderer {...props} />;
}

export function ClassificationDiagramRenderer(props: DiagramRendererProps) {
  return <DiagramRenderer {...props} />;
}

export function ComparisonDiagramRenderer(props: DiagramRendererProps) {
  return <DiagramRenderer {...props} />;
}

export function ConceptMapDiagramRenderer(props: DiagramRendererProps) {
  return <DiagramRenderer {...props} />;
}

export function TimelineDiagramRenderer(props: DiagramRendererProps) {
  return <DiagramRenderer {...props} />;
}

export function LabelledDiagramRenderer(props: DiagramRendererProps) {
  return <DiagramRenderer {...props} />;
}

export function SpatialSceneDiagramRenderer(props: DiagramRendererProps) {
  return <DiagramRenderer {...props} />;
}

export function ScientificStructureDiagramRenderer(props: DiagramRendererProps) {
  return <DiagramRenderer {...props} />;
}

// ============================================================================
// Diagram Renderer Map
// ============================================================================

export const DiagramRendererMap: Record<string, React.ComponentType<DiagramRendererProps>> = {
  process: ProcessDiagramRenderer,
  classification: ClassificationDiagramRenderer,
  comparison: ComparisonDiagramRenderer,
  "concept-map": ConceptMapDiagramRenderer,
  timeline: TimelineDiagramRenderer,
  "scientific-structure": ScientificStructureDiagramRenderer,
  "labelled-diagram": LabelledDiagramRenderer,
  "spatial-scene": SpatialSceneDiagramRenderer,
};

export function getDiagramRenderer(visualType: string): React.ComponentType<DiagramRendererProps> {
  return DiagramRendererMap[visualType] || DiagramRenderer;
}