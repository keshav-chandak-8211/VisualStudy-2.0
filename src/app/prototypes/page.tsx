"use client";

import { useState } from "react";
import { EditorialNotebookPrototype } from "@/components/prototypes/editorial-notebook";
import { ModularDeckPrototype } from "@/components/prototypes/modular-deck";
import { SpatialStudioPrototype } from "@/components/prototypes/spatial-studio";

export default function PrototypesPage() {
  const [dark, setDark] = useState(false);

  return (
    <main
      className={`min-h-screen px-4 py-8 md:px-8 transition-colors ${
        dark ? "bg-zinc-950 text-zinc-100" : "bg-zinc-100 text-zinc-900"
      }`}
    >
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-300 dark:border-zinc-800 pb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Milestone M1 · Design Exploration
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">
              VisualStudy 2.0 — Visual Direction Prototypes
            </h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Interactive prototypes for Dashboard, Learning Workspace, Navigation, Light/Dark
              themes, and Core Components.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setDark((prev) => !prev)}
            className={`rounded-md border px-4 py-2 text-sm font-medium ${
              dark
                ? "border-zinc-700 bg-zinc-900 text-zinc-100"
                : "border-zinc-300 bg-white text-zinc-900"
            }`}
          >
            {dark ? "Switch All to Light Mode" : "Switch All to Dark Mode"}
          </button>
        </header>

        <section id="direction-a" className="space-y-3">
          <div>
            <h2 className="text-lg font-semibold">
              Direction A — Editorial Notebook (Warm Academic Paper & Ink)
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Left chapter tree + warm paper reading/diagram split, serif headings, hairline rules.
            </p>
          </div>
          <EditorialNotebookPrototype dark={dark} onToggleTheme={() => setDark((d) => !d)} />
        </section>

        <section id="direction-b" className="space-y-3">
          <div>
            <h2 className="text-lg font-semibold">
              Direction B — Spatial Studio (Precision Canvas-First Workspace)
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Slim icon command rail + full-bleed dot-grid diagram canvas + docked right inspector.
            </p>
          </div>
          <SpatialStudioPrototype dark={dark} onToggleTheme={() => setDark((d) => !d)} />
        </section>

        <section id="direction-c" className="space-y-3">
          <div>
            <h2 className="text-lg font-semibold">
              Direction C — Modular Study Deck (Structured Split-Pane Bento)
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Top segmented nav + horizontal chapter/topic pill bar + 50/50 diagram & textbook
              split.
            </p>
          </div>
          <ModularDeckPrototype dark={dark} onToggleTheme={() => setDark((d) => !d)} />
        </section>
      </div>
    </main>
  );
}
