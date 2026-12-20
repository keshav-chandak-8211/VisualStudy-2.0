"use client";

import { useState } from "react";
import { PHOTOSYNTHESIS_CONTENT, PROTOTYPE_CHAPTERS, PROTOTYPE_WORKSPACES } from "./prototype-data";

type ViewMode = "workspace" | "dashboard" | "components";

export function ModularDeckPrototype({
  dark,
  onToggleTheme,
}: {
  dark: boolean;
  onToggleTheme: () => void;
}) {
  const [view, setView] = useState<ViewMode>("workspace");
  const [selectedTopic, setSelectedTopic] = useState("t-1");

  const palette = dark
    ? {
        bg: "#121615",
        card: "#1A201E",
        cardAlt: "#222A27",
        text: "#EAF0ED",
        muted: "#9BA8A2",
        border: "#2B3531",
        accent: "#2DD4BF",
        accentText: "#0F2924",
        accentSoft: "#18332E",
        successText: "#6EE7B7",
        successBg: "#132E24",
        warnText: "#FCD34D",
        warnBg: "#2C2513",
        missText: "#FCA5A5",
        missBg: "#311B1C",
      }
    : {
        bg: "#F1F5F3",
        card: "#FFFFFF",
        cardAlt: "#E7EEEB",
        text: "#14201C",
        muted: "#4F615A",
        border: "#D5E0DB",
        accent: "#0D9488",
        accentText: "#FFFFFF",
        accentSoft: "#E0F5F2",
        successText: "#047857",
        successBg: "#E6F7F0",
        warnText: "#B45309",
        warnBg: "#FEF3C7",
        missText: "#B91C1C",
        missBg: "#FEE2E2",
      };

  return (
    <div
      style={{ backgroundColor: palette.bg, color: palette.text, borderColor: palette.border }}
      className="rounded-xl border overflow-hidden"
    >
      {/* Top Segmented Navigation (No permanent left sidebar) */}
      <header
        style={{ backgroundColor: palette.card, borderColor: palette.border }}
        className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3"
      >
        <div className="flex items-center gap-3">
          <span style={{ color: palette.accent }} className="text-base font-bold tracking-tight">
            VisualStudy
          </span>
          <span style={{ color: palette.muted }} className="text-xs">
            Modular Study Deck
          </span>
        </div>

        <nav
          style={{ backgroundColor: palette.cardAlt }}
          className="flex items-center gap-1 rounded-lg p-1"
          aria-label="Primary modes"
        >
          {(["workspace", "dashboard", "components"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setView(tab)}
              style={{
                backgroundColor: view === tab ? palette.card : "transparent",
                color: view === tab ? palette.text : palette.muted,
              }}
              className="rounded-md px-3 py-1 text-xs font-medium"
            >
              {tab === "workspace" ? "Study Split" : tab === "dashboard" ? "Workspaces" : "UI Kit"}
            </button>
          ))}
        </nav>

        <button
          type="button"
          onClick={onToggleTheme}
          style={{ backgroundColor: palette.cardAlt, color: palette.text }}
          className="rounded-lg px-3 py-1.5 text-xs font-medium"
        >
          {dark ? "Light Sage" : "Dark Forest"}
        </button>
      </header>

      {view === "dashboard" && (
        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold">Study Workspaces</h2>
              <p style={{ color: palette.muted }} className="text-xs">
                Pick up where you left off or upload a new CBSE textbook
              </p>
            </div>
            <button
              type="button"
              style={{ backgroundColor: palette.accent, color: palette.accentText }}
              className="rounded-lg px-4 py-2 text-xs font-semibold"
            >
              + Add Textbook
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {PROTOTYPE_WORKSPACES.map((ws) => (
              <div
                key={ws.id}
                style={{ backgroundColor: palette.card, borderColor: palette.border }}
                className="rounded-xl border p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span
                    style={{ backgroundColor: palette.accentSoft, color: palette.accent }}
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
                  >
                    {ws.subject}
                  </span>
                  <span style={{ color: palette.muted }} className="text-xs">
                    {ws.lastStudied}
                  </span>
                </div>
                <h3 className="text-base font-semibold">{ws.title}</h3>
                <p style={{ color: palette.muted }} className="text-xs">
                  {ws.recentChapter}
                </p>
                <div className="space-y-1">
                  <div
                    className="flex justify-between text-[11px]"
                    style={{ color: palette.muted }}
                  >
                    <span>Coverage</span>
                    <span>{ws.coveragePercent}%</span>
                  </div>
                  <div
                    style={{ backgroundColor: palette.cardAlt }}
                    className="h-1.5 rounded-full overflow-hidden"
                  >
                    <div
                      style={{ width: `${ws.coveragePercent}%`, backgroundColor: palette.accent }}
                      className="h-full rounded-full"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setView("workspace")}
                  style={{ backgroundColor: palette.cardAlt, color: palette.text }}
                  className="w-full rounded-lg py-1.5 text-xs font-medium"
                >
                  Continue Studying
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {view === "workspace" && (
        <div className="p-5 space-y-4">
          {/* Horizontal Chapter & Topic Pill Bar */}
          <div
            style={{ backgroundColor: palette.card, borderColor: palette.border }}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2.5"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold">Ch. 6: Life Processes</span>
              <span style={{ color: palette.border }}>|</span>
              {PROTOTYPE_CHAPTERS[0].topics.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTopic(t.id)}
                  style={{
                    backgroundColor: selectedTopic === t.id ? palette.accentSoft : palette.cardAlt,
                    color: selectedTopic === t.id ? palette.accent : palette.muted,
                  }}
                  className="rounded-full px-3 py-1 text-xs font-medium"
                >
                  {t.title}
                </button>
              ))}
            </div>
            <span style={{ color: palette.muted }} className="text-xs">
              pp. 93–113
            </span>
          </div>

          {/* Balanced 50/50 Split-Pane Bento */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* Left Pane: Visual Representation */}
            <section
              style={{ backgroundColor: palette.card, borderColor: palette.border }}
              className="rounded-xl border p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Visual Representation</h3>
                <button
                  type="button"
                  style={{ backgroundColor: palette.accent, color: palette.accentText }}
                  className="rounded-lg px-2.5 py-1 text-xs font-semibold"
                >
                  Edit Visual
                </button>
              </div>
              <div
                style={{ backgroundColor: palette.cardAlt }}
                className="rounded-lg px-3 py-2 font-mono text-xs text-center"
              >
                {PHOTOSYNTHESIS_CONTENT.equation}
              </div>
              <div className="space-y-2">
                {PHOTOSYNTHESIS_CONTENT.stages.map((s) => (
                  <div
                    key={s.step}
                    style={{ borderColor: palette.border }}
                    className="rounded-lg border p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">{s.step}</span>
                      <span
                        style={{ backgroundColor: palette.accentSoft, color: palette.accent }}
                        className="rounded-full px-2 py-0.5 text-[10px] font-medium"
                      >
                        {s.tag}
                      </span>
                    </div>
                    <p style={{ color: palette.muted }} className="text-xs">
                      {s.detail}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Right Pane: Textbook Notes, Source & Recall CTA */}
            <section
              style={{ backgroundColor: palette.card, borderColor: palette.border }}
              className="rounded-xl border p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Textbook Notes & Coverage</h3>
                  <span
                    style={{ backgroundColor: palette.successBg, color: palette.successText }}
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                  >
                    ✓ Covered
                  </span>
                </div>
                <p style={{ color: palette.accent }} className="text-xs font-medium">
                  {PHOTOSYNTHESIS_CONTENT.sourceRef}
                </p>
                <p style={{ color: palette.muted }} className="text-sm leading-relaxed">
                  {PHOTOSYNTHESIS_CONTENT.sourceExcerpt}
                </p>
                <div
                  style={{ backgroundColor: palette.cardAlt }}
                  className="rounded-lg p-3 text-xs"
                >
                  <span className="font-semibold">Coverage Check: </span>
                  <span style={{ color: palette.muted }}>
                    {PHOTOSYNTHESIS_CONTENT.coverageNote}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  style={{ backgroundColor: palette.cardAlt, color: palette.text }}
                  className="flex-1 rounded-lg py-2 text-xs font-medium"
                >
                  Re-check Coverage
                </button>
                <button
                  type="button"
                  style={{ backgroundColor: palette.accent, color: palette.accentText }}
                  className="flex-1 rounded-lg py-2 text-xs font-semibold"
                >
                  Practice Active Recall
                </button>
              </div>
            </section>
          </div>
        </div>
      )}

      {view === "components" && (
        <div className="p-6 space-y-4">
          <h3 className="text-base font-semibold">Modular Study Deck — Component Tokens</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <div
              style={{ backgroundColor: palette.card, borderColor: palette.border }}
              className="rounded-xl border p-4 space-y-2"
            >
              <p style={{ color: palette.muted }} className="text-xs uppercase">
                Soft Tonal Surfaces
              </p>
              <p className="text-base font-semibold">Side-by-Side Exam Prep Layout</p>
              <p style={{ color: palette.muted }} className="text-xs">
                Replaces permanent sidebars with a compact pill bar so diagram and textbook notes
                share equal focus.
              </p>
            </div>
            <div
              style={{ backgroundColor: palette.card, borderColor: palette.border }}
              className="rounded-xl border p-4 space-y-3"
            >
              <p style={{ color: palette.muted }} className="text-xs uppercase">
                Controls & Badges
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  style={{ backgroundColor: palette.accent, color: palette.accentText }}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold"
                >
                  Primary
                </button>
                <button
                  type="button"
                  style={{ backgroundColor: palette.cardAlt, color: palette.text }}
                  className="rounded-lg px-3 py-1.5 text-xs font-medium"
                >
                  Tonal
                </button>
                <span
                  style={{ backgroundColor: palette.successBg, color: palette.successText }}
                  className="rounded-full px-2.5 py-1 text-xs font-medium"
                >
                  ✓ Covered
                </span>
                <span
                  style={{ backgroundColor: palette.missBg, color: palette.missText }}
                  className="rounded-full px-2.5 py-1 text-xs font-medium"
                >
                  ! Missing
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
