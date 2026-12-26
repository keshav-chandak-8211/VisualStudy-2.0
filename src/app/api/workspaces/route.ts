import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/supabase/auth";
import { enforceServerUsageQuota } from "@/lib/auth/usage-limits";
import { createWorkspace, listWorkspaces } from "@/lib/db/workspaces";

/**
 * GET /api/workspaces — lists all workspaces owned by the authenticated user.
 */
export async function GET() {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const result = await listWorkspaces(user.id);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }

  return NextResponse.json({ workspaces: result.data });
}

export async function POST(request: Request) {
  const user = await requireAuth();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json();
  const title = typeof body.title === "string" ? body.title.trim() : "";
  if (!title) {
    return NextResponse.json({ error: "Workspace title is required." }, { status: 400 });
  }
  const existing = await listWorkspaces(user.id);
  if (existing.error) {
    return NextResponse.json({ error: existing.error }, { status: 500 });
  }
  const quota = await enforceServerUsageQuota("workspaces", existing.data.length);
  if (!quota.allowed) {
    return NextResponse.json({ error: quota.reason, code: "QUOTA_EXCEEDED" }, { status: 403 });
  }

  const subject = typeof body.subject === "string" ? body.subject.trim() : "CBSE Science";
  const description = typeof body.description === "string" ? body.description : null;
  const result = await createWorkspace(user.id, title, subject, description);
  if (result.error) {
    return NextResponse.json({ error: result.error }, { status: 500 });
  }
  return NextResponse.json({ workspace: result.data }, { status: 201 });
}
