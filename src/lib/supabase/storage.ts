import { createServerSupabaseClient } from "./server";
import { createBrowserSupabaseClient } from "./client";
import { createHash } from "node:crypto";

const STORAGE_BUCKET = "documents";

/**
 * Returns the name of the private documents storage bucket.
 */
export function getStorageBucket() {
  return STORAGE_BUCKET;
}

/**
 * Server-side: uploads a file to the user's private folder in the documents
 * bucket. The object path is scoped to the authenticated user's ID so users
 * cannot read or overwrite each other's files (RLS enforces this as well).
 *
 * @param file - File to upload.
 * @param userId - Authenticated user ID (never accepted from the client).
 * @returns The public/storage path of the uploaded object, or an error.
 */
export async function uploadDocument(
  file: File,
  userId: string
): Promise<{ path: string | null; error: string | null }> {
  const supabase = await createServerSupabaseClient();
  const fileExt = file.name.split(".").pop() ?? "bin";
  const bytes = Buffer.from(await file.arrayBuffer());
  const hash = createHash("sha256").update(bytes).digest("hex");
  const fileName = `pdf_${hash}.${fileExt}`;
  const path = `${userId}/${fileName}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    const duplicate =
      error.message.toLowerCase().includes("already exists") ||
      error.message.toLowerCase().includes("duplicate");
    if (duplicate) return { path, error: null };
    return { path: null, error: error.message };
  }

  return { path, error: null };
}

/**
 * Server-side: generates a signed URL for a user's private document so the
 * user can download/view it temporarily. RLS ensures only the owner can
 * generate a signed URL for their own path.
 *
 * @param path - Storage path of the object (must belong to the caller).
 * @param userId - Authenticated user ID (ownership guard).
 * @param expiresIn - Seconds until the signed URL expires.
 * @returns The signed URL, or an error.
 */
export async function getDocumentSignedUrl(
  path: string,
  userId: string,
  expiresIn = 3600
): Promise<{ url: string | null; error: string | null }> {
  // Ownership guard: the path must start with the user's ID prefix.
  if (!path.startsWith(`${userId}/`)) {
    return { url: null, error: "Access denied: document does not belong to you." };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .createSignedUrl(path, expiresIn);

  if (error || !data?.signedUrl) {
    return { url: null, error: error?.message ?? "Failed to generate signed URL." };
  }

  return { url: data.signedUrl, error: null };
}

/**
 * Server-side: deletes a document from storage. Enforces ownership via the
 * path prefix before attempting deletion.
 *
 * @param path - Storage path of the object.
 * @param userId - Authenticated user ID (ownership guard).
 * @returns Success or error.
 */
export async function deleteDocument(
  path: string,
  userId: string
): Promise<{ success: boolean; error: string | null }> {
  if (!path.startsWith(`${userId}/`)) {
    return { success: false, error: "Access denied: document does not belong to you." };
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.storage.from(STORAGE_BUCKET).remove([path]);

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, error: null };
}

/**
 * Browser-side: returns a Supabase client configured for storage operations
 * using public credentials and RLS.
 */
export function getBrowserStorageClient() {
  return createBrowserSupabaseClient();
}

/**
 * Returns the full storage URL for a bucket object (public bucket only).
 * For private buckets, use getDocumentSignedUrl instead.
 */
export function getStoragePublicUrl(path: string): string {
  return `${STORAGE_BUCKET}/${path}`;
}
