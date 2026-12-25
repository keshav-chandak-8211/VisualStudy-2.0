"use client";

import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { CollapsibleInspector } from "@/components/layout/collapsible-inspector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PHOTOSYNTHESIS_CONTENT, PROTOTYPE_CHAPTERS } from "@/components/prototypes/prototype-data";
import { DiagramEditor, createPhotosynthesisDiagram } from "@/components/visual/diagram-editor";

export default function WorkspacePage() {
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [editing, setEditing] = useState(false);

  const sourceContent = (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="text-[11px] font-semibold text-[var(--vs-accent)]">
          {PHOTOSYNTHESIS_CONTENT.sourceRef}
        </p>
        <h2 className="text-xs font-semibold">Original Textbook Excerpt</h2>
      </div>
      <p className="text-xs leading-relaxed text-[var(--vs-text-muted)]">
        {PHOTOSYNTHESIS_CONTENT.sourceExcerpt}
      </p>
      <div className="rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface-muted)] p-3 text-xs">
        <p className="font-semibold">Coverage Note</p>
        <p className="mt-1 text-[var(--vs-text-muted)]">{PHOTOSYNTHESIS_CONTENT.coverageNote}</p>
      </div>
    </div>
  );

  const coverageContent = (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold">Ch. 6: Life Processes</h2>
        <span className="text-[11px] text-[var(--vs-text-muted)]">
          {PROTOTYPE_CHAPTERS[0].pageRange}
        </span>
      </div>
      <ul className="space-y-2">
        {PROTOTYPE_CHAPTERS[0].topics.map((topic) => (
          <li
            key={topic.id}
            className="flex items-center justify-between gap-2 rounded-md border border-[var(--vs-border)] px-2.5 py-2 text-xs"
          >
            <span className="truncate">{topic.title}</span>
            <Badge variant={topic.status} className="shrink-0 capitalize">
              {topic.status === "partial" ? "Partial" : topic.status}
            </Badge>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <AppShell
      contextLabel="Ch. 6 · Photosynthesis"
      headerActions={
        <div className="flex items-center gap-2">
          <Link href="/upload">
            <Button variant="outline" size="sm">Upload PDF</Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            aria-expanded={inspectorOpen}
            onClick={() => setInspectorOpen((prev) => !prev)}
          >
            {inspectorOpen ? "Hide Inspector" : "Show Inspector"}
          </Button>
        </div>
      }
      inspector={
        <CollapsibleInspector
          open={inspectorOpen}
          onToggle={() => setInspectorOpen((prev) => !prev)}
          sourceContent={sourceContent}
          coverageContent={coverageContent}
        />
      }
    >
      <div className="spatial-dot-grid flex flex-1 flex-col justify-between gap-5 p-5">
        {/* Canvas Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface)] px-3 py-1.5 text-xs">
            <span className="font-semibold">Process Map:</span>
            <span>{PHOTOSYNTHESIS_CONTENT.topicTitle}</span>
            <Badge variant="covered">Covered</Badge>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface)] px-2.5 py-1 text-xs">
            <span className="px-1.5 font-medium tabular-nums text-[var(--vs-text-muted)]">
              100%
            </span>
            <span aria-hidden="true" className="text-[var(--vs-border)]">
              |
            </span>
            <button
              type="button"
              className="px-1.5 font-medium text-[var(--vs-accent)]"
              onClick={() => setEditing((current) => !current)}
            >
              {editing ? "View Diagram" : "Edit Nodes"}
            </button>
          </div>
        </div>

        {/* Visual Representation */}
        {editing ? (
          <section aria-label="Diagram editor" className="h-[440px] rounded-md">
            <DiagramEditor initialDiagram={createPhotosynthesisDiagram()} />
          </section>
        ) : (
          <section aria-label="Visual diagram" className="space-y-4">
            <div className="grid gap-3 md:grid-cols-3">
              {PHOTOSYNTHESIS_CONTENT.stages.map((stage) => (
                <div
                  key={stage.step}
                  className="space-y-2 rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-semibold text-[var(--vs-accent)]">{stage.step}</h2>
                    <Badge variant="accent">{stage.tag}</Badge>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--vs-text-muted)]">
                    {stage.detail}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface)] px-3 py-2 text-center font-mono text-xs">
              {PHOTOSYNTHESIS_CONTENT.equation}
            </div>
          </section>
        )}

        {/* Inline Textbook Reference Bar (always accessible even when inspector is collapsed) */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface)] px-4 py-2.5 text-xs">
          <div className="min-w-0">
            <span className="font-semibold">Source: </span>
            <span className="text-[var(--vs-text-muted)]">{PHOTOSYNTHESIS_CONTENT.sourceRef}</span>
          </div>
          {!inspectorOpen ? (
            <Button variant="secondary" size="sm" onClick={() => setInspectorOpen(true)}>
              Open Source &amp; Coverage
            </Button>
          ) : null}
        </div>
      </div>
    </AppShell>
  );
}
