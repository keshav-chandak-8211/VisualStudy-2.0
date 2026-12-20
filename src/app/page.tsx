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

export default function DashboardPage() {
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
      </div>
    </AppShell>
  );
}
