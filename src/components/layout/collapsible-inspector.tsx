"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

export type InspectorTab = "source" | "coverage";

interface CollapsibleInspectorProps {
  open: boolean;
  onToggle: () => void;
  sourceContent: ReactNode;
  coverageContent: ReactNode;
}

export function CollapsibleInspector({
  open,
  onToggle,
  sourceContent,
  coverageContent,
}: CollapsibleInspectorProps) {
  const [activeTab, setActiveTab] = useState<InspectorTab>("source");

  if (!open) {
    return null;
  }

  return (
    <aside
      aria-label="Study inspector"
      className="flex w-full shrink-0 flex-col border-t border-[var(--vs-border)] bg-[var(--vs-surface)] md:w-72 md:border-t-0 md:border-l"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[var(--vs-border)] px-3 py-2">
        <div
          role="tablist"
          aria-label="Inspector sections"
          className="flex flex-1 gap-1 rounded-md bg-[var(--vs-surface-muted)] p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "source"}
            onClick={() => setActiveTab("source")}
            className={`flex-1 rounded px-2 py-1 text-xs font-medium transition-colors ${
              activeTab === "source"
                ? "bg-[var(--vs-surface)] text-[var(--vs-text)]"
                : "text-[var(--vs-text-muted)] hover:text-[var(--vs-text)]"
            }`}
          >
            Source Trace
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "coverage"}
            onClick={() => setActiveTab("coverage")}
            className={`flex-1 rounded px-2 py-1 text-xs font-medium transition-colors ${
              activeTab === "coverage"
                ? "bg-[var(--vs-surface)] text-[var(--vs-text)]"
                : "text-[var(--vs-text-muted)] hover:text-[var(--vs-text)]"
            }`}
          >
            Coverage
          </button>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          aria-label="Collapse inspector"
          title="Collapse inspector"
          className="h-7 w-7 px-0"
        >
          ✕
        </Button>
      </div>

      <div role="tabpanel" className="flex-1 overflow-y-auto p-4">
        {activeTab === "source" ? sourceContent : coverageContent}
      </div>
    </aside>
  );
}
