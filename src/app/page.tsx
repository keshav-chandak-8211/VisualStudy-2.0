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
import type { ProgressSummary } from "@/lib/progress/summary";

interface WorkspaceRecord {
  id: string;
  title: string;
  subject: string;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export default function DashboardPage() {
  const [progress, setProgress] = useState<ProgressSummary | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceRecord[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [workspaceTitle, setWorkspaceTitle] = useState("");
  const [workspaceSubject, setWorkspaceSubject] = useState("CBSE Science");
  const [workspaceError, setWorkspaceError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/progress")
      .then(async (response) => (response.ok ? response.json() : null))
      .then((result) => {
        if (!cancelled && result?.progress) setProgress(result.progress);
      })
      .catch(() => undefined);
    void fetch("/api/workspaces")
      .then(async (response) => (response.ok ? response.json() : null))
      .then((result) => {
        if (!cancelled && result?.workspaces) setWorkspaces(result.workspaces);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  async function createWorkspace() {
    setWorkspaceError(null);
    const response = await fetch("/api/workspaces", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: workspaceTitle.trim(), subject: workspaceSubject.trim() }),
    });
    const result = await response.json();
    if (!response.ok) {
      setWorkspaceError(result.error ?? "Could not create workspace.");
      return;
    }
    setWorkspaces((items) => [result.workspace, ...items]);
    setWorkspaceTitle("");
    setCreateOpen(false);
  }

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
          <Button size="sm" variant="secondary" onClick={() => setCreateOpen(true)}>
            + New Workspace
          </Button>
        </div>

        {createOpen ? (
          <div className="rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface)] p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs">
                <span className="font-medium">Workspace name</span>
                <input
                  value={workspaceTitle}
                  onChange={(event) => setWorkspaceTitle(event.target.value)}
                  className="w-full rounded-md border border-[var(--vs-border)] bg-[var(--vs-bg)] px-3 py-2"
                  placeholder="Class 10 Science"
                />
              </label>
              <label className="space-y-1 text-xs">
                <span className="font-medium">Subject</span>
                <input
                  value={workspaceSubject}
                  onChange={(event) => setWorkspaceSubject(event.target.value)}
                  className="w-full rounded-md border border-[var(--vs-border)] bg-[var(--vs-bg)] px-3 py-2"
                />
              </label>
            </div>
            {workspaceError ? <p className="mt-2 text-xs text-[var(--vs-danger-text)]">{workspaceError}</p> : null}
            <div className="mt-3 flex justify-end gap-2">
              <Button size="sm" variant="ghost" onClick={() => setCreateOpen(false)}>Cancel</Button>
              <Button size="sm" onClick={createWorkspace} disabled={!workspaceTitle.trim()}>Create</Button>
            </div>
          </div>
        ) : null}

        <section aria-label="Study workspaces" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {workspaces.map((ws) => (
            <Card key={ws.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="accent">{ws.subject}</Badge>
                </div>
                <CardTitle className="mt-2 text-base">{ws.title}</CardTitle>
                <CardDescription>{ws.description ?? "CBSE study workspace"}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-[var(--vs-text-muted)]">
                  Updated {new Date(ws.updated_at).toLocaleDateString()}
                </p>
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
          {workspaces.length === 0 ? (
            <Card className="sm:col-span-2 lg:col-span-3">
              <CardHeader>
                <CardTitle>No workspaces yet</CardTitle>
                <CardDescription>Create one to organize your first CBSE textbook.</CardDescription>
              </CardHeader>
            </Card>
          ) : null}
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
