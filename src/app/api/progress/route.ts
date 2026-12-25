import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/supabase/auth";
import { getProgressSummary } from "@/lib/db/progress";

export async function GET() {
  const user = await requireAuth();
  if (!user) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const result = await getProgressSummary(user.id);
  if (result.error) return NextResponse.json({ error: result.error }, { status: 500 });
  return NextResponse.json({ progress: result.data });
}
