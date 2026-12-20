"use client";

import { useState } from "react";
import { PHOTOSYNTHESIS_CONTENT, PROTOTYPE_CHAPTERS, PROTOTYPE_WORKSPACES } from "./prototype-data";

type ViewMode = "workspace" | "dashboard" | "components";

export function EditorialNotebookPrototype({
  dark,
  onToggleTheme,
}: {
  dark: boolean;
  onToggleTheme: () => void;
}) {
  const [view, setView] = useState<ViewMode>("workspace");
  const [activeTopic, setActiveTopic] = useState("t-1");

  const palette = dark
    ? {
        bg: "#161513",
        surface: "#1E1C19",
        surfaceMuted: "#26231F",
        text: "#EDE8DF",
        muted: "#A69E91",
        border: "#322E28",
        accent: "#D97746",
        accentSoft: "#2D211A",
        successText: "#86C296",
        successBg: "#1B2920",
        warnText: "#E0B463",
        warnBg: "#2B2417",
        missText: "#DF847C",
        missBg: "#2E1C1B",
      }
    : {
        bg: "#FAF8F3",
        surface: "#FFFFFF",
        surfaceMuted: "#F2EFE7",
        text: "#1F1D1A",
        muted: "#655F56",
        border: "#E3DDD0",
        accent: "#B54D26",
        accentSoft: "#F7ECE6",
        successText: "#236339",
        successBg: "#EAF4ED",
        warnText: "#8A5B12",
        warnBg: "#FBF3E2",
        missText: "#9E332B",
        missBg: "#FCECEB",
      };

  const statusBadge = (status: "covered" | "partial" | "missing") => {
    if (status === "covered") {
      return { label: "Covered", bg: palette.successBg, fg: palette.successText, symbol: "✓" };
    }
    if (status === "partial") {
      return { label: "Partial", bg: palette.warnBg, fg: palette.warnText, symbol: "◐" };
    }
    return { label: "Missing", bg: palette.missBg, fg: palette.missText, symbol: "!" };
  };

  return (
    <div
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        borderColor: palette.border,
      }}
      className="rounded-lg border overflow-hidden transition-colors"
    >
      {/* Top Academic Bar */}
      <header
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
        className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3"
      >
        <div className="flex items-center gap-4">
          <span
            style={{ fontFamily: "Georgia, Cambria, serif", color: palette.accent }}
            className="text-lg font-bold tracking-tight"
          >
            VisualStudy
          </span>
          <span style={{ color: palette.border }}>/</span>
          <span style={{ color: palette.muted }} className="text-sm">
            Class 10 Biology · Ch. 6 Life Processes
          </span>
        </div>

        <div className="flex items-center gap-2">
          {(["workspace", "dashboard", "components"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setView(tab)}
              style={{
                backgroundColor: view === tab ? palette.accentSoft : "transparent",
                color: view === tab ? palette.accent : palette.muted,
                borderColor: view === tab ? palette.accent : palette.border,
              }}
              className="rounded border px-3 py-1 text-xs font-medium capitalize"
            >
              {tab === "workspace"
                ? "Learning Workspace"
                : tab === "dashboard"
                  ? "Dashboard"
                  : "UI Kit"}
            </button>
          ))}
          <button
            type="button"
            onClick={onToggleTheme}
            style={{ borderColor: palette.border, color: palette.text }}
            className="ml-2 rounded border px-3 py-1 text-xs font-medium"
          >
            {dark ? "Light Paper" : "Dark Slate"}
          </button>
        </div>
      </header>

      {view === "dashboard" && (
        <div className="p-6 space-y-6">
          <div
            className="flex flex-wrap items-end justify-between gap-4 border-b pb-4"
            style={{ borderColor: palette.border }}
          >
            <div>
              <p style={{ color: palette.muted }} className="text-xs uppercase tracking-widest">
                Study Notebooks
              </p>
              <h2
                style={{ fontFamily: "Georgia, Cambria, serif" }}
                className="mt-1 text-2xl font-semibold"
              >
                Your CBSE Science Workspaces
              </h2>
            </div>
            <button
              type="button"
              style={{ backgroundColor: palette.accent, color: "#FFFFFF" }}
              className="rounded px-4 py-2 text-sm font-medium"
            >
              + Upload Textbook PDF
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {PROTOTYPE_WORKSPACES.map((ws) => (
              <div
                key={ws.id}
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                className="rounded border p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p style={{ color: palette.muted }} className="text-xs">
                      {ws.subject} · {ws.documentCount} PDFs
                    </p>
                    <h3
                      style={{ fontFamily: "Georgia, Cambria, serif" }}
                      className="mt-0.5 text-lg font-semibold"
                    >
                      {ws.title}
                    </h3>
                  </div>
                  <span
                    style={{ backgroundColor: palette.accentSoft, color: palette.accent }}
                    className="rounded px-2 py-0.5 text-xs font-medium"
                  >
                    {ws.coveragePercent}% covered
                  </span>
                </div>
                <p style={{ color: palette.muted }} className="text-sm">
                  Last studied: {ws.recentChapter} ({ws.lastStudied})
                </p>
                <button
                  type="button"
                  onClick={() => setView("workspace")}
                  style={{ borderColor: palette.border, color: palette.text }}
                  className="w-full rounded border py-1.5 text-xs font-medium"
                >
                  Open Notebook →
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === "workspace" && (
        <div className="grid md:grid-cols-[240px_1fr]">
          {/* Left Chapter Rail */}
          <aside
            style={{ backgroundColor: palette.surfaceMuted, borderColor: palette.border }}
            className="border-b md:border-b-0 md:border-r p-4 space-y-4"
          >
            <p
              style={{ color: palette.muted }}
              className="text-xs font-semibold uppercase tracking-wider"
            >
              Textbook Chapters
            </p>
            {PROTOTYPE_CHAPTERS.map((ch) => (
              <div key={ch.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold">
                    Ch. {ch.number}: {ch.title}
                  </span>
                  <span style={{ color: palette.muted }} className="text-[11px]">
                    {ch.pageRange}
                  </span>
                </div>
                <ul className="space-y-1">
                  {ch.topics.map((t) => {
                    const badge = statusBadge(t.status);
                    const isSelected = activeTopic === t.id;
                    return (
                      <li key={t.id}>
                        <button
                          type="button"
                          onClick={() => setActiveTopic(t.id)}
                          style={{
                            backgroundColor: isSelected ? palette.surface : "transparent",
                            borderColor: isSelected ? palette.accent : "transparent",
                            color: isSelected ? palette.text : palette.muted,
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded border px-2.5 py-1.5 text-left text-xs"
                        >
                          <span className="truncate">{t.title}</span>
                          <span
                            style={{ backgroundColor: badge.bg, color: badge.fg }}
                            className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold"
                            title={badge.label}
                          >
                            {badge.symbol}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </aside>

          {/* Main Editorial Reading + Diagram Canvas */}
          <div className="p-6 space-y-5">
            <div
              className="flex flex-wrap items-start justify-between gap-3 border-b pb-4"
              style={{ borderColor: palette.border }}
            >
              <div>
                <p style={{ color: palette.accent }} className="text-xs font-medium">
                  {PHOTOSYNTHESIS_CONTENT.sourceRef}
                </p>
                <h2
                  style={{ fontFamily: "Georgia, Cambria, serif" }}
                  className="mt-1 text-2xl font-semibold"
                >
                  {PHOTOSYNTHESIS_CONTENT.topicTitle}
                </h2>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  style={{ borderColor: palette.border, color: palette.text }}
                  className="rounded border px-3 py-1.5 text-xs font-medium"
                >
                  Check Coverage
                </button>
                <button
                  type="button"
                  style={{ backgroundColor: palette.accent, color: "#FFFFFF" }}
                  className="rounded px-3 py-1.5 text-xs font-medium"
                >
                  Edit Diagram
                </button>
              </div>
            </div>

            {/* Process Diagram */}
            <div
              style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              className="rounded border p-5 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: palette.muted }}
                >
                  Sequential Process Visual · Photosynthesis
                </span>
                <span
                  style={{ backgroundColor: palette.successBg, color: palette.successText }}
                  className="rounded px-2 py-0.5 text-xs font-medium"
                >
                  ✓ Covered (3/3 events)
                </span>
              </div>

              <div
                style={{ backgroundColor: palette.surfaceMuted, borderColor: palette.border }}
                className="rounded border px-3 py-2 font-mono text-xs text-center"
              >
                {PHOTOSYNTHESIS_CONTENT.equation}
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                {PHOTOSYNTHESIS_CONTENT.stages.map((stage) => (
                  <div
                    key={stage.step}
                    style={{ backgroundColor: palette.bg, borderColor: palette.border }}
                    className="rounded border p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">{stage.step}</span>
                      <span
                        style={{ backgroundColor: palette.accentSoft, color: palette.accent }}
                        className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                      >
                        {stage.tag}
                      </span>
                    </div>
                    <p style={{ color: palette.muted }} className="text-xs leading-relaxed">
                      {stage.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Textbook Source Trace */}
            <div
              style={{ backgroundColor: palette.surfaceMuted, borderColor: palette.border }}
              className="rounded border p-4 space-y-1.5"
            >
              <p className="text-xs font-semibold">Original Textbook Excerpt (Source Trace)</p>
              <p
                style={{ color: palette.muted, fontFamily: "Georgia, Cambria, serif" }}
                className="text-sm italic leading-relaxed"
              >
                &ldquo;{PHOTOSYNTHESIS_CONTENT.sourceExcerpt}&rdquo;
              </p>
            </div>
          </div>
        </div>
      )}

      {view === "components" && (
        <div className="p-6 space-y-6">
          <h3 style={{ fontFamily: "Georgia, Cambria, serif" }} className="text-xl font-semibold">
            Editorial Notebook — Typography & Core Controls
          </h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div
              style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              className="rounded border p-4 space-y-2"
            >
              <p style={{ color: palette.muted }} className="text-xs uppercase">
                Typography Pair
              </p>
              <p
                style={{ fontFamily: "Georgia, Cambria, serif" }}
                className="text-xl font-semibold"
              >
                Serif Heading (Georgia / Cambria)
              </p>
              <p className="text-sm" style={{ color: palette.muted }}>
                Crisp sans-serif body text for explanations and high legibility during long study
                sessions.
              </p>
              <p className="font-mono text-xs" style={{ color: palette.accent }}>
                6CO₂ + 12H₂O → C₆H₁₂O₆ + 6O₂ + 6H₂O
              </p>
            </div>
            <div
              style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              className="rounded border p-4 space-y-3"
            >
              <p style={{ color: palette.muted }} className="text-xs uppercase">
                Buttons & Coverage Badges
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  style={{ backgroundColor: palette.accent, color: "#FFF" }}
                  className="rounded px-3 py-1.5 text-xs font-medium"
                >
                  Primary Action
                </button>
                <button
                  type="button"
                  style={{ borderColor: palette.border, color: palette.text }}
                  className="rounded border px-3 py-1.5 text-xs font-medium"
                >
                  Secondary
                </button>
                {(["covered", "partial", "missing"] as const).map((s) => {
                  const b = statusBadge(s);
                  return (
                    <span
                      key={s}
                      style={{ backgroundColor: b.bg, color: b.fg }}
                      className="rounded px-2.5 py-1 text-xs font-medium"
                    >
                      {b.symbol} {b.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
