"use client";

import { useState } from "react";
import { PHOTOSYNTHESIS_CONTENT, PROTOTYPE_CHAPTERS, PROTOTYPE_WORKSPACES } from "./prototype-data";

type ViewMode = "workspace" | "dashboard" | "components";

export function SpatialStudioPrototype({
  dark,
  onToggleTheme,
}: {
  dark: boolean;
  onToggleTheme: () => void;
}) {
  const [view, setView] = useState<ViewMode>("workspace");
  const [inspectorTab, setInspectorTab] = useState<"source" | "coverage">("source");

  const palette = dark
    ? {
        bg: "#0E1116",
        panel: "#161B22",
        rail: "#11151C",
        text: "#E6EDF3",
        muted: "#8B949E",
        border: "#2A313C",
        accent: "#3B82F6",
        accentSoft: "#17253B",
        dot: "#222934",
        successText: "#4ADE80",
        successBg: "#132A1E",
        warnText: "#FBBF24",
        warnBg: "#2B2212",
        missText: "#F87171",
        missBg: "#2E1719",
      }
    : {
        bg: "#F5F7FA",
        panel: "#FFFFFF",
        rail: "#EDF0F5",
        text: "#111827",
        muted: "#4B5563",
        border: "#D8DEE6",
        accent: "#2563EB",
        accentSoft: "#E8F0FE",
        dot: "#D3DAE4",
        successText: "#15803D",
        successBg: "#E8F7EE",
        warnText: "#B45309",
        warnBg: "#FEF3C7",
        missText: "#B91C1C",
        missBg: "#FEE2E2",
      };

  return (
    <div
      style={{ backgroundColor: palette.bg, color: palette.text, borderColor: palette.border }}
      className="rounded-lg border overflow-hidden"
    >
      {/* Compact Studio Topbar */}
      <header
        style={{ backgroundColor: palette.panel, borderColor: palette.border }}
        className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5"
      >
        <div className="flex items-center gap-3">
          <div
            style={{ backgroundColor: palette.accent, color: "#FFF" }}
            className="flex h-6 w-6 items-center justify-center rounded text-xs font-bold"
          >
            VS
          </div>
          <span className="text-sm font-semibold tracking-tight">Spatial Studio</span>
          <span
            style={{ backgroundColor: palette.accentSoft, color: palette.accent }}
            className="rounded px-2 py-0.5 text-[11px] font-medium"
          >
            Ch. 6 · Photosynthesis
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {(["workspace", "dashboard", "components"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setView(tab)}
              style={{
                backgroundColor: view === tab ? palette.accent : "transparent",
                color: view === tab ? "#FFFFFF" : palette.muted,
              }}
              className="rounded px-2.5 py-1 text-xs font-medium"
            >
              {tab === "workspace" ? "Canvas" : tab === "dashboard" ? "Workspaces" : "UI Kit"}
            </button>
          ))}
          <button
            type="button"
            onClick={onToggleTheme}
            style={{ borderColor: palette.border, color: palette.text }}
            className="ml-2 rounded border px-2.5 py-1 text-xs font-medium"
          >
            {dark ? "Light Canvas" : "Dark Canvas"}
          </button>
        </div>
      </header>

      {view === "dashboard" && (
        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Workspaces</h2>
              <p style={{ color: palette.muted }} className="text-xs">
                Select a study workspace to launch the visual canvas
              </p>
            </div>
            <button
              type="button"
              style={{ backgroundColor: palette.accent, color: "#FFF" }}
              className="rounded px-3.5 py-1.5 text-xs font-semibold"
            >
              + New Workspace
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {PROTOTYPE_WORKSPACES.map((ws) => (
              <div
                key={ws.id}
                style={{ backgroundColor: palette.panel, borderColor: palette.border }}
                className="rounded-md border p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span
                    style={{ color: palette.accent }}
                    className="text-[11px] font-semibold uppercase"
                  >
                    {ws.subject}
                  </span>
                  <span style={{ color: palette.muted }} className="text-[11px] tabular-nums">
                    {ws.coveragePercent}%
                  </span>
                </div>
                <h3 className="text-sm font-semibold">{ws.title}</h3>
                <p style={{ color: palette.muted }} className="text-xs">
                  {ws.recentChapter} · {ws.documentCount} docs
                </p>
                <button
                  type="button"
                  onClick={() => setView("workspace")}
                  style={{ backgroundColor: palette.accentSoft, color: palette.accent }}
                  className="w-full rounded py-1.5 text-xs font-medium"
                >
                  Open Canvas
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === "workspace" && (
        <div className="grid md:grid-cols-[56px_1fr_270px] min-h-[420px]">
          {/* Slim Icon Command Rail */}
          <nav
            style={{ backgroundColor: palette.rail, borderColor: palette.border }}
            className="flex md:flex-col items-center justify-start gap-2 border-b md:border-b-0 md:border-r p-2"
            aria-label="Workspace sections"
          >
            {[
              { icon: "▤", label: "Chapters" },
              { icon: "◈", label: "Visuals" },
              { icon: "✓", label: "Coverage" },
              { icon: "↺", label: "Recall" },
            ].map((item, idx) => (
              <button
                key={item.label}
                type="button"
                title={item.label}
                style={{
                  backgroundColor: idx === 1 ? palette.accentSoft : "transparent",
                  color: idx === 1 ? palette.accent : palette.muted,
                }}
                className="flex h-9 w-9 items-center justify-center rounded text-sm font-semibold"
              >
                {item.icon}
              </button>
            ))}
          </nav>

          {/* Dot-Grid Spatial Canvas */}
          <div
            style={{
              backgroundImage: `radial-gradient(${palette.dot} 1px, transparent 1px)`,
              backgroundSize: "18px 18px",
            }}
            className="p-5 flex flex-col justify-between gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                style={{ backgroundColor: palette.panel, borderColor: palette.border }}
                className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs"
              >
                <span className="font-semibold">Process Map:</span>
                <span>{PHOTOSYNTHESIS_CONTENT.topicTitle}</span>
              </div>
              <div
                style={{ backgroundColor: palette.panel, borderColor: palette.border }}
                className="inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs"
              >
                <button type="button" className="px-1.5 py-0.5 font-medium">
                  100%
                </button>
                <span style={{ color: palette.border }}>|</span>
                <button
                  type="button"
                  style={{ color: palette.accent }}
                  className="px-1.5 py-0.5 font-medium"
                >
                  Edit Nodes
                </button>
              </div>
            </div>

            {/* Connected Spatial Flow */}
            <div className="grid gap-3 md:grid-cols-3 items-stretch">
              {PHOTOSYNTHESIS_CONTENT.stages.map((s) => (
                <div
                  key={s.step}
                  style={{ backgroundColor: palette.panel, borderColor: palette.border }}
                  className="rounded-md border p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span style={{ color: palette.accent }} className="text-xs font-semibold">
                      {s.step}
                    </span>
                    <span
                      style={{ backgroundColor: palette.accentSoft, color: palette.accent }}
                      className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                    >
                      {s.tag}
                    </span>
                  </div>
                  <p style={{ color: palette.muted }} className="text-xs leading-relaxed">
                    {s.detail}
                  </p>
                </div>
              ))}
            </div>

            <div
              style={{ backgroundColor: palette.panel, borderColor: palette.border }}
              className="rounded-md border px-3 py-2 font-mono text-xs text-center"
            >
              {PHOTOSYNTHESIS_CONTENT.equation}
            </div>
          </div>

          {/* Right Docked Inspector Drawer */}
          <aside
            style={{ backgroundColor: palette.panel, borderColor: palette.border }}
            className="border-t md:border-t-0 md:border-l p-4 space-y-4"
          >
            <div className="flex gap-1 rounded p-0.5" style={{ backgroundColor: palette.rail }}>
              <button
                type="button"
                onClick={() => setInspectorTab("source")}
                style={{
                  backgroundColor: inspectorTab === "source" ? palette.panel : "transparent",
                  color: inspectorTab === "source" ? palette.text : palette.muted,
                }}
                className="flex-1 rounded py-1 text-xs font-medium"
              >
                Source Trace
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab("coverage")}
                style={{
                  backgroundColor: inspectorTab === "coverage" ? palette.panel : "transparent",
                  color: inspectorTab === "coverage" ? palette.text : palette.muted,
                }}
                className="flex-1 rounded py-1 text-xs font-medium"
              >
                Coverage
              </button>
            </div>

            {inspectorTab === "source" ? (
              <div className="space-y-2.5">
                <p style={{ color: palette.accent }} className="text-[11px] font-semibold">
                  {PHOTOSYNTHESIS_CONTENT.sourceRef}
                </p>
                <p style={{ color: palette.muted }} className="text-xs leading-relaxed">
                  {PHOTOSYNTHESIS_CONTENT.sourceExcerpt}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {PROTOTYPE_CHAPTERS[0].topics.map((t) => (
                  <div
                    key={t.id}
                    style={{ borderColor: palette.border }}
                    className="flex items-center justify-between gap-2 rounded border px-2.5 py-1.5 text-xs"
                  >
                    <span className="truncate">{t.title}</span>
                    <span
                      style={{
                        backgroundColor:
                          t.status === "covered"
                            ? palette.successBg
                            : t.status === "partial"
                              ? palette.warnBg
                              : palette.missBg,
                        color:
                          t.status === "covered"
                            ? palette.successText
                            : t.status === "partial"
                              ? palette.warnText
                              : palette.missText,
                      }}
                      className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold capitalize"
                    >
                      {t.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}

      {view === "components" && (
        <div className="p-6 space-y-4">
          <h3 className="text-base font-semibold">Spatial Studio — Precision Controls</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div
              style={{ backgroundColor: palette.panel, borderColor: palette.border }}
              className="rounded-md border p-4 space-y-2"
            >
              <p style={{ color: palette.muted }} className="text-xs uppercase">
                Geometric Sans & Tabular Metadata
              </p>
              <p className="text-lg font-semibold tracking-tight">Clean Tool-Grade Hierarchy</p>
              <p style={{ color: palette.muted }} className="text-xs">
                Maximizes diagram canvas area while keeping source references docked on demand.
              </p>
            </div>
            <div
              style={{ backgroundColor: palette.panel, borderColor: palette.border }}
              className="rounded-md border p-4 space-y-3"
            >
              <p style={{ color: palette.muted }} className="text-xs uppercase">
                Action & Status Tokens
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  style={{ backgroundColor: palette.accent, color: "#FFF" }}
                  className="rounded px-3 py-1.5 text-xs font-medium"
                >
                  Generate Visual
                </button>
                <button
                  type="button"
                  style={{ borderColor: palette.border }}
                  className="rounded border px-3 py-1.5 text-xs font-medium"
                >
                  Inspect Source
                </button>
                <span
                  style={{ backgroundColor: palette.successBg, color: palette.successText }}
                  className="rounded px-2.5 py-1 text-xs font-medium"
                >
                  ✓ Covered
                </span>
                <span
                  style={{ backgroundColor: palette.warnBg, color: palette.warnText }}
                  className="rounded px-2.5 py-1 text-xs font-medium"
                >
                  ◐ Partial
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
