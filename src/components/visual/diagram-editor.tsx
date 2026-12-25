"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { Diagram, VisualEdge, VisualNode } from "@/lib/visual/types";

interface DiagramEditorProps {
  initialDiagram: Diagram;
  diagramId?: string;
  onSaved?: (diagramId: string) => void;
  onDiagramChange?: (diagram: Diagram) => void;
}

type DragState =
  | { kind: "move"; id: string; startX: number; startY: number; original: Diagram }
  | { kind: "resize"; id: string; startX: number; startY: number; original: Diagram };

function cloneDiagram(diagram: Diagram): Diagram {
  return structuredClone(diagram);
}

export function createPhotosynthesisDiagram(): Diagram {
  const now = "2026-12-25T00:00:00.000Z";
  const nodes: VisualNode[] = [
    {
      id: "sunlight",
      type: "node",
      position: { x: 170, y: 180 },
      size: { width: 180, height: 96 },
      label: "Sunlight",
      sublabel: "Energy source",
      nodeType: "start-end",
      sourceRef: { documentId: "demo-document", pageNumber: 6, confidence: 0.9 },
    },
    {
      id: "chloroplast",
      type: "node",
      position: { x: 430, y: 180 },
      size: { width: 180, height: 96 },
      label: "Light reaction",
      sublabel: "Thylakoids",
      nodeType: "process-step",
      sourceRef: { documentId: "demo-document", pageNumber: 6, confidence: 0.9 },
    },
    {
      id: "glucose",
      type: "node",
      position: { x: 690, y: 180 },
      size: { width: 180, height: 96 },
      label: "Glucose",
      sublabel: "Stored chemical energy",
      nodeType: "process-step",
      sourceRef: { documentId: "demo-document", pageNumber: 6, confidence: 0.9 },
    },
  ];
  const edges: VisualEdge[] = [
    {
      id: "sunlight-to-light",
      type: "edge",
      sourceId: "sunlight",
      targetId: "chloroplast",
      label: "provides energy",
      edgeType: "flow",
      sourceRef: { documentId: "demo-document", pageNumber: 6, confidence: 0.9 },
    },
    {
      id: "light-to-glucose",
      type: "edge",
      sourceId: "chloroplast",
      targetId: "glucose",
      label: "produces",
      edgeType: "flow",
      sourceRef: { documentId: "demo-document", pageNumber: 6, confidence: 0.9 },
    },
  ];

  return {
    id: "photosynthesis-editor",
    metadata: {
      title: "Photosynthesis",
      description: "Light energy is converted into chemical energy.",
      visualType: "process",
      sourceDocumentId: "demo-document",
      createdAt: now,
      updatedAt: now,
      version: 1,
    },
    elements: [...nodes, ...edges],
    viewport: { x: 0, y: 0, zoom: 1, width: 860, height: 360 },
  };
}

export function DiagramEditor({ initialDiagram, diagramId, onSaved, onDiagramChange }: DiagramEditorProps) {
  const [diagram, setDiagram] = useState(() => cloneDiagram(initialDiagram));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [past, setPast] = useState<Diagram[]>([]);
  const [future, setFuture] = useState<Diagram[]>([]);
  const [savedId, setSavedId] = useState<string | undefined>(diagramId);
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [connectionFrom, setConnectionFrom] = useState<string | null>(null);
  const [versions, setVersions] = useState<Array<{ version_number: number; diagram: Diagram; label: string | null }>>([]);
  const [showVersions, setShowVersions] = useState(false);
  const dragRef = useRef<DragState | null>(null);
  const labelEditStartRef = useRef<Diagram | null>(null);
  const idCounterRef = useRef(0);

  useEffect(() => {
    onDiagramChange?.(cloneDiagram(diagram));
  }, [diagram, onDiagramChange]);

  const nodes = diagram.elements.filter((element): element is VisualNode => element.type === "node");
  const edges = diagram.elements.filter((element): element is VisualEdge => element.type === "edge");
  const selectedNode = nodes.find((node) => node.id === selectedId);

  function commit(next: Diagram) {
    setPast((items) => [...items.slice(-49), cloneDiagram(diagram)]);
    setFuture([]);
    setDiagram(next);
  }

  function undo() {
    if (!past.length) return;
    const previous = past[past.length - 1];
    setPast((items) => items.slice(0, -1));
    setFuture((items) => [cloneDiagram(diagram), ...items]);
    setDiagram(cloneDiagram(previous));
  }

  function redo() {
    if (!future.length) return;
    const next = future[0];
    setFuture((items) => items.slice(1));
    setPast((items) => [...items, cloneDiagram(diagram)]);
    setDiagram(cloneDiagram(next));
  }

  function handleNodeClick(nodeId: string) {
    if (connectionFrom) {
      if (connectionFrom !== nodeId) {
        const edge: VisualEdge = {
          id: `edge-${++idCounterRef.current}`,
          type: "edge",
          sourceId: connectionFrom,
          targetId: nodeId,
          label: "related to",
          edgeType: "association",
          sourceRef: { documentId: "demo-document", pageNumber: 6, confidence: 0.5 },
        };
        commit({ ...diagram, elements: [...diagram.elements, edge] });
      }
      setConnectionFrom(null);
      return;
    }
    setSelectedId(nodeId);
  }

  function addNode() {
    const node: VisualNode = {
      id: `node-${++idCounterRef.current}`,
      type: "node",
      position: { x: 420, y: 300 },
      size: { width: 180, height: 96 },
      label: "New concept",
      sublabel: "Student-added",
      nodeType: "concept",
      sourceRef: { documentId: "demo-document", pageNumber: 6, confidence: 0.5 },
    };
    commit({ ...diagram, elements: [...diagram.elements, node] });
    setSelectedId(node.id);
  }

  function deleteSelected() {
    if (!selectedId) return;
    commit({
      ...diagram,
      elements: diagram.elements.filter(
        (element) => element.id !== selectedId && !(element.type === "edge" && (element.sourceId === selectedId || element.targetId === selectedId)),
      ),
    });
    setSelectedId(null);
  }

  function beginDrag(event: React.PointerEvent, node: VisualNode, kind: "move" | "resize") {
    event.preventDefault();
    event.stopPropagation();
    setSelectedId(node.id);
    dragRef.current = {
      kind,
      id: node.id,
      startX: event.clientX,
      startY: event.clientY,
      original: cloneDiagram(diagram),
    };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    setDiagram((current) => ({
      ...current,
      elements: current.elements.map((element) =>
        element.id === drag.id && element.type === "node"
          ? drag.kind === "move"
            ? { ...element, position: { x: drag.original.elements.find((item) => item.id === drag.id && item.type === "node")?.type === "node"
                ? (drag.original.elements.find((item) => item.id === drag.id) as VisualNode).position.x + dx
                : element.position.x,
                y: (drag.original.elements.find((item) => item.id === drag.id) as VisualNode).position.y + dy } }
            : { ...element, size: {
                width: Math.max(120, (drag.original.elements.find((item) => item.id === drag.id) as VisualNode).size.width + dx),
                height: Math.max(72, (drag.original.elements.find((item) => item.id === drag.id) as VisualNode).size.height + dy),
              } }
          : element,
      ),
    }));
  }

  function handlePointerUp() {
    if (!dragRef.current) return;
    setPast((items) => [...items.slice(-49), cloneDiagram(dragRef.current!.original)]);
    setFuture([]);
    dragRef.current = null;
  }

  function updateSelectedLabel(value: string) {
    setDiagram((current) => ({
      ...current,
      elements: current.elements.map((element) =>
        element.id === selectedId && element.type === "node" ? { ...element, label: value } : element,
      ),
    }));
  }

  function finishLabelEdit() {
    if (!labelEditStartRef.current) return;
    setPast((items) => [...items.slice(-49), cloneDiagram(labelEditStartRef.current!)]);
    setFuture([]);
    labelEditStartRef.current = null;
  }

  function updateSelectedFill(value: string) {
    const next = {
      ...diagram,
      elements: diagram.elements.map((element) =>
        element.id === selectedId && element.type === "node"
          ? { ...element, style: { ...element.style, fill: value } }
          : element,
      ),
    };
    commit(next);
  }

  async function save() {
    setSaveStatus("saving");
    try {
      const response = await fetch(savedId ? `/api/diagrams/${savedId}` : "/api/diagrams", {
        method: savedId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: diagram.metadata.title,
          visualType: diagram.metadata.visualType,
          diagram,
          label: `Saved ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`,
        }),
      });
      if (!response.ok) throw new Error((await response.json()).error ?? "Could not save diagram.");
      const result = await response.json();
      const id = savedId ?? result.diagram.id;
      setSavedId(id);
      onSaved?.(id);
      setSaveStatus("saved");
    } catch {
      setSaveStatus("error");
    }
  }

  async function openVersions() {
    if (!savedId) return;
    const response = await fetch(`/api/diagrams/${savedId}/versions`);
    if (!response.ok) return;
    const result = await response.json();
    setVersions(result.versions);
    setShowVersions(true);
  }

  function recoverVersion(version: Diagram) {
    commit(cloneDiagram(version));
    setShowVersions(false);
  }

  return (
    <div className="flex h-full min-h-[440px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={undo} disabled={!past.length}>Undo</Button>
          <Button size="sm" variant="outline" onClick={redo} disabled={!future.length}>Redo</Button>
          <Button size="sm" variant="outline" onClick={addNode}>Add node</Button>
          <Button
            size="sm"
            variant={connectionFrom ? "secondary" : "outline"}
            onClick={() => setConnectionFrom(connectionFrom ? null : (selectedId ?? null))}
          >
            {connectionFrom ? "Choose target" : "Connect"}
          </Button>
          <Button size="sm" variant="danger" onClick={deleteSelected} disabled={!selectedId}>Delete</Button>
        </div>
        <div className="flex items-center gap-2">
          {savedId ? (
            <Button size="sm" variant="ghost" onClick={openVersions}>Versions</Button>
          ) : null}
          <Button size="sm" onClick={save} disabled={saveStatus === "saving"}>
            {saveStatus === "saving" ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {selectedNode ? (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface)] px-3 py-2 text-xs">
          <label className="flex items-center gap-2">
            <span className="font-medium">Label</span>
            <input
              className="h-8 w-52 rounded-md border border-[var(--vs-border)] bg-[var(--vs-bg)] px-2"
              value={selectedNode.label}
              onFocus={() => { labelEditStartRef.current = cloneDiagram(diagram); }}
              onChange={(event) => updateSelectedLabel(event.target.value)}
              onBlur={finishLabelEdit}
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="font-medium">Fill</span>
            <input
              type="color"
              aria-label="Node fill"
              value={selectedNode.style?.fill ?? "#2563eb"}
              onChange={(event) => updateSelectedFill(event.target.value)}
            />
          </label>
        </div>
      ) : null}

      {saveStatus === "saved" ? (
        <p className="text-xs text-[var(--vs-success)]">Saved as version {diagram.metadata.version}</p>
      ) : null}
      {saveStatus === "error" ? (
        <p className="text-xs text-[var(--vs-danger-text)]">Save failed. Check your session and try again.</p>
      ) : null}

      <div
        className="spatial-dot-grid relative flex-1 overflow-hidden rounded-md border border-[var(--vs-border)] bg-[var(--vs-bg)]"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 860 360" aria-label="Diagram connections">
          {edges.map((edge) => {
            const source = nodes.find((node) => node.id === edge.sourceId);
            const target = nodes.find((node) => node.id === edge.targetId);
            if (!source || !target) return null;
            const dx = target.position.x - source.position.x;
            const dy = target.position.y - source.position.y;
            const length = Math.sqrt(dx * dx + dy * dy) || 1;
            const sx = source.position.x + (dx / length) * source.size.width * 0.5;
            const sy = source.position.y + (dy / length) * source.size.height * 0.5;
            const tx = target.position.x - (dx / length) * target.size.width * 0.5;
            const ty = target.position.y - (dy / length) * target.size.height * 0.5;
            return (
              <g key={edge.id}>
                <line x1={sx} y1={sy} x2={tx} y2={ty} stroke="var(--vs-text-muted)" strokeWidth="2" markerEnd="url(#editor-arrow)" />
                {edge.label ? (
                  <text x={(sx + tx) / 2} y={(sy + ty) / 2 - 8} fill="var(--vs-text-muted)" fontSize="11" textAnchor="middle">
                    {edge.label}
                  </text>
                ) : null}
              </g>
            );
          })}
          <defs>
            <marker id="editor-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 z" fill="var(--vs-text-muted)" />
            </marker>
          </defs>
        </svg>

        {nodes.map((node) => (
          <div
            key={node.id}
            role="button"
            tabIndex={0}
            aria-label={node.label}
            className="absolute flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 px-3 text-center shadow-md"
            style={{
              left: node.position.x - node.size.width / 2,
              top: node.position.y - node.size.height / 2,
              width: node.size.width,
              height: node.size.height,
              backgroundColor: node.style?.fill ?? (selectedId === node.id ? "var(--vs-accent)" : "var(--vs-surface)"),
              borderColor: selectedId === node.id ? "var(--vs-accent)" : "var(--vs-border)",
              color: node.style?.fill ? "white" : "var(--vs-text)",
            }}
            onPointerDown={(event) => beginDrag(event, node, "move")}
            onClick={() => handleNodeClick(node.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") handleNodeClick(node.id);
              if (event.key === "Delete") deleteSelected();
            }}
          >
            {node.sublabel ? <span className="text-[10px] opacity-70">{node.sublabel}</span> : null}
            <span className="text-xs font-semibold break-words">{node.label}</span>
            {selectedId === node.id ? (
              <button
                type="button"
                aria-label="Resize node"
                className="absolute bottom-1 right-1 h-3 w-3 cursor-nwse-resize rounded-sm border border-[var(--vs-accent-foreground)] bg-[var(--vs-accent)]"
                onPointerDown={(event) => {
                  event.stopPropagation();
                  beginDrag(event, node, "resize");
                }}
              />
            ) : null}
          </div>
        ))}
      </div>

      {showVersions ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-6" role="dialog" aria-label="Saved versions">
          <div className="max-h-[70vh] w-full max-w-md overflow-auto rounded-lg border border-[var(--vs-border)] bg-[var(--vs-surface)] p-4 shadow-xl">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">Saved versions</h2>
              <Button size="sm" variant="ghost" onClick={() => setShowVersions(false)}>Close</Button>
            </div>
            <div className="space-y-2">
              {versions.map((version) => (
                <button
                  key={version.version_number}
                  type="button"
                  className="flex w-full items-center justify-between rounded-md border border-[var(--vs-border)] px-3 py-2 text-left text-xs hover:bg-[var(--vs-surface-muted)]"
                  onClick={() => recoverVersion(version.diagram)}
                >
                  <span>Version {version.version_number}</span>
                  <span className="text-[var(--vs-text-muted)]">{version.label ?? "Saved diagram"}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
