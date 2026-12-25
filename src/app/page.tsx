"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PROTOTYPE_WORKSPACES } from "@/components/prototypes/prototype-data";
import type { ProgressSummary } from "@/lib/progress/summary";

export default function DashboardPage() {
  const [progress, setProgress] = useState<ProgressSummary | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/progress")
      .then(async (response) => (response.ok ? response.json() : null))
      .then((result) => {
        if (!cancelled && result?.progress) setProgress(result.progress);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <AppShell
      contextLabel="Dashboard"
      headerActions={
        <Link href="/workspace">
          <Button size="sm">Open Study Canvas</Button>
        </Link>
      }
    >
      <div className="mx-auto w-full max-w-5xl space-y-6 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--vs-border)] pb-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Workspaces</h1>
            <p className="mt-0.5 text-xs text-[var(--vs-text-muted)]">
              Organize your CBSE textbooks and launch visual learning canvases.
            </p>
          </div>
          <Link href="/workspace">
            <Button size="sm" variant="secondary">
              + New Workspace
            </Button>
          </Link>
        </div>

        <section aria-label="Study workspaces" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PROTOTYPE_WORKSPACES.map((ws) => (
            <Card key={ws.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="accent">{ws.subject}</Badge>
                  <span className="text-[11px] tabular-nums text-[var(--vs-text-muted)]">
                    {ws.coveragePercent}% covered
                  </span>
                </div>
                <CardTitle className="mt-2 text-base">{ws.title}</CardTitle>
                <CardDescription>
                  {ws.recentChapter} · {ws.documentCount} PDFs
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-[var(--vs-text-muted)]">Last studied {ws.lastStudied}</p>
              </CardContent>
              <CardFooter>
                <Link href="/workspace" className="w-full">
                  <Button variant="secondary" size="sm" className="w-full">
                    Open Canvas
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </section>

        {progress ? (
          <section aria-label="Learning progress" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <CardDescription>Overall coverage</CardDescription>
                <CardTitle>{progress.coveragePercent}%</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Recall average</CardDescription>
                <CardTitle>{Math.round(progress.recallAverage * 100)}%</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Needs revision</CardDescription>
                <CardTitle>{progress.needsRevisionCount} chapters</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Study activity</CardDescription>
                <CardTitle>{progress.recallAttemptCount} recall attempts</CardTitle>
              </CardHeader>
            </Card>
          </section>
        ) : null}

        {progress?.chapters.length ? (
          <section aria-label="Chapter progress" className="space-y-2">
            <h2 className="text-sm font-semibold">Chapter progress</h2>
            {progress.chapters.map((chapter) => (
              <div key={chapter.documentId} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface)] px-4 py-3">
                <div>
                  <p className="text-xs font-semibold">{chapter.title}</p>
                  <p className="mt-1 text-[11px] text-[var(--vs-text-muted)]">
                    Coverage {chapter.coveragePercent}% · Recall {Math.round(chapter.recallAverage * 100)}%
                  </p>
                </div>
                <Badge variant={chapter.status === "needs-revision" ? "partial" : chapter.status === "processing" ? "accent" : "covered"}>
                  {chapter.status === "needs-revision" ? "Needs revision" : chapter.status}
                </Badge>
              </div>
            ))}
          </section>
        ) : null}
      </div>
    </AppShell>
  );
}
