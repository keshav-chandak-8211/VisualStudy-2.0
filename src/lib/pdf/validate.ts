import { z } from "zod";

/**
 * Maximum allowed PDF file size in bytes (100 MB, matching the storage bucket limit).
 */
export const MAX_FILE_SIZE_BYTES = 104857600;

/**
 * Allowed MIME types for PDF uploads.
 */
export const ALLOWED_MIME_TYPES = ["application/pdf"];

/**
 * Schema for validating an uploaded file's metadata before storage and extraction.
 */
export const UploadFileSchema = z.object({
  name: z.string().min(1, "File name is required."),
  size: z
    .number()
    .positive("File is empty.")
    .max(MAX_FILE_SIZE_BYTES, `File exceeds ${MAX_FILE_SIZE_BYTES / 1048576} MB limit.`),
  type: z
    .string()
    .refine((t) => ALLOWED_MIME_TYPES.includes(t), "Only PDF files are supported."),
});

/**
 * Validated upload file metadata.
 */
export type ValidatedUploadFile = z.infer<typeof UploadFileSchema>;

/**
 * Validation result for an uploaded file.
 */
export interface UploadValidationResult {
  valid: boolean;
  file?: ValidatedUploadFile;
  error?: string;
}

/**
 * Validate a File's metadata (name, size, MIME type).
 * Does not inspect file contents — the server-side extraction step validates
 * that the file is actually a readable PDF.
 */
export function validateUploadFile(
  file: File,
  options?: { bypassSizeLimit?: boolean },
): UploadValidationResult {
  const schema = options?.bypassSizeLimit
    ? z.object({
        name: z.string().min(1, "File name is required."),
        size: z.number().positive("File is empty."),
        type: z
          .string()
          .refine((t) => ALLOWED_MIME_TYPES.includes(t), "Only PDF files are supported."),
      })
    : UploadFileSchema;

  const result = schema.safeParse({
    name: file.name,
    size: file.size,
    type: file.type,
  });

  if (!result.success) {
    return {
      valid: false,
      error: result.error.issues.map((i) => i.message).join("; "),
    };
  }

  return { valid: true, file: result.data };
}
