import { createServerSupabaseClient } from "./server";
import type { UserRole } from "@/types/database";

/**
 * Returns the authenticated user for the current request, or null if no
 * valid session exists.
 */
export async function getCurrentUser() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) return null;
  return user;
}

/**
 * Returns the authenticated user, or null if no valid session exists.
 * Route handlers should translate a null user into a 401 response.
 */
export async function requireAuth() {
  return getCurrentUser();
}

/**
 * Returns true when the current request has an authenticated session.
 */
export async function isAuthenticated() {
  const user = await getCurrentUser();
  return Boolean(user);
}

/**
 * Signs the current user out and clears the session cookie.
 */
export async function signOutUser() {
  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) return { error: error.message };
  return { error: null };
}

/**
 * Returns the authenticated user's profile row, or null.
 */
export async function getCurrentProfile() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error || !data) return null;
  return data;
}

/**
 * Resolves the authenticated user's role strictly on the server.
 * Checks Supabase server-verified app_metadata first, then public.profiles.role.
 * Never trusts client-provided headers, body fields, or user_metadata.
 */
export async function getCurrentUserRole(): Promise<UserRole> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return "student";

  if (user.app_metadata?.role === "admin") {
    return "admin";
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!error && data?.role === "admin") {
    return "admin";
  }

  return "student";
}

/**
 * Returns true only when the server-verified user has the admin role.
 */
export async function isAdmin(): Promise<boolean> {
  return (await getCurrentUserRole()) === "admin";
}

/**
 * Returns the authenticated user only when they hold the server-verified admin role.
 */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) return null;
  const admin = await isAdmin();
  return admin ? user : null;
}
