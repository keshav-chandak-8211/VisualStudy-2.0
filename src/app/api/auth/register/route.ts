import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { validateTransactionalEmailForEnvironment } from "@/lib/auth/email-testing";

interface RegisterBody {
  email: string;
  password: string;
  displayName: string;
}

/**
 * POST /api/auth/register — registers a new user with email, password, and display name.
 */
export async function POST(request: Request) {
  try {
    const body: RegisterBody = await request.json();

    if (!body.email || !body.password || !body.displayName) {
      return NextResponse.json(
        { error: "Email, password, and full name are required." },
        { status: 400 },
      );
    }

    if (body.password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 },
      );
    }

    const emailValidation = validateTransactionalEmailForEnvironment(body.email);
    if (!emailValidation.valid) {
      return NextResponse.json({ error: emailValidation.error }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.auth.signUp({
      email: body.email,
      password: body.password,
      options: {
        data: { display_name: body.displayName },
      },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    if (data.user) {
      // Create the profile row for the new user.
      await supabase.from("profiles").insert({
        id: data.user.id,
        display_name: body.displayName,
      });
    }

    return NextResponse.json({
      success: true,
      requiresEmailConfirmation: !data.session,
    });
  } catch {
    return NextResponse.json(
      { error: "An unexpected error occurred during registration." },
      { status: 500 },
    );
  }
}
