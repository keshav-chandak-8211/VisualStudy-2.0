import { NextResponse } from "next/server";
import { signOutUser } from "@/lib/supabase/auth";

/**
 * POST /api/auth/logout — signs the current user out and clears the session cookie.
 */
export async function POST() {
  const { error } = await signOutUser();

  if (error) {
    return NextResponse.json({ error }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
