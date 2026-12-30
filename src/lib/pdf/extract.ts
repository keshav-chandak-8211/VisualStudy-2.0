// Use the legacy pdfjs-dist build: the modern build requires browser APIs
// (DOMMatrix) that do not exist in the Node.js serverless runtime and throws
// "DOMMatrix is not defined" at module load there.
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist/legacy/build/pdf.mjs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  createDocumentPage,
  deleteDocumentPages,
  getDocumentPage,
} from "@/lib/db/document-pages";

/**
 * Result of extracting text from a single PDF page.
 */
export interface ExtractedPage {
  pageNumber: number;
  text: string;
  charCount: number;
}

/**
 * Result of full PDF extraction.
 */
export interface ExtractionResult {
  pageCount: number;
  pages: ExtractedPage[];
  fullText: string;
}

/**
 * Extract text from a PDF buffer, preserving page order and references.
 *
 * Each page's text is returned separately with its 1-based page number so
 * downstream stages can reference source pages exactly.
 *
 * Throws InvalidPDFException (or a wrapped error) if the buffer is not a
 * readable PDF.
 */
export async function extractPdfText(buffer: Buffer | Uint8Array): Promise<ExtractionResult> {
  GlobalWorkerOptions.workerSrc = pathToFileURL(
    path.join(
      process.cwd(),
      "node_modules",
      "pdfjs-dist",
      "legacy",
      "build",
      "pdf.worker.mjs",
    ),
  ).href;

  // pdfjs-dist rejects Node Buffer instances; it requires a plain Uint8Array.
  const data =
    buffer.constructor === Uint8Array ? buffer : Uint8Array.from(buffer);
  const pdf = await getDocument({ data }).promise;

  try {
    const pages: ExtractedPage[] = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();

      let text = "";
      for (const item of content.items) {
        if (!("str" in item)) continue;
        text += item.str;
        text += item.hasEOL ? "\n" : " ";
      }
      text = text.replace(/[ \t]+\n/g, "\n").trim();

      pages.push({ pageNumber, text, charCount: text.length });
      page.cleanup();
    }

    const fullText = pages.map((p) => `[page ${p.pageNumber}]\n${p.text}`).join("\n\n");

    return {
      pageCount: pages.length,
      pages,
      fullText,
    };
  } finally {
    await pdf.destroy();
  }
}

/**
 * Persist extracted pages to storage and the document_pages table.
 *
 * Each page is stored as a separate text artifact under
 * `{userId}/{documentId}/pages/page_{pageNumber}.txt` in the private
 * documents bucket. The document_pages table records the storage path and
 * character count per page.
 */
export async function persistExtractedPages({
  userId,
  documentId,
  pages,
}: {
  userId: string;
  documentId: string;
  pages: ExtractedPage[];
}): Promise<{ success: boolean; error?: string; persisted: number }> {
  const supabase = await createServerSupabaseClient();

  // Remove any previously persisted pages for this document (idempotent re-run).
  await deleteDocumentPages(userId, documentId);

  let persisted = 0;
  for (const page of pages) {
    const path = `${userId}/${documentId}/pages/page_${page.pageNumber}.txt`;
    const content = page.text;

    // Upload as a text artifact so it can be re-read without re-parsing the PDF.
    const { error: uploadError } = await supabase.storage
      .from("documents")
      .upload(path, new Blob([content], { type: "text/plain" }), {
        cacheControl: "3600",
        upsert: true,
      });

    if (uploadError) {
      return { success: false, error: uploadError.message, persisted };
    }

    const { error: dbError } = await createDocumentPage(
      userId,
      documentId,
      page.pageNumber,
      path,
      page.charCount,
    );

    if (dbError) {
      return { success: false, error: dbError, persisted };
    }

    persisted += 1;
  }

  return { success: true, persisted };
}

/**
 * Read back a previously persisted page's text from storage.
 */
export async function readPersistedPage({
  userId,
  documentId,
  pageNumber,
}: {
  userId: string;
  documentId: string;
  pageNumber: number;
}): Promise<{ text: string | null; error?: string }> {
  const { data: page } = await getDocumentPage(documentId, pageNumber, userId);

  if (!page) {
    return { text: null, error: "Page record not found" };
  }

  // Ownership guard via storage path prefix.
  if (!page.storage_path.startsWith(`${userId}/`)) {
    return { text: null, error: "Access denied" };
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.storage
    .from("documents")
    .download(page.storage_path);

  if (error || !data) {
    return { text: null, error: error?.message ?? "Failed to read page" };
  }

  const text = await data.text();
  return { text, error: undefined };
}

/**
 * Read all persisted pages for a document and combine into full text.
 */
export async function readAllPersistedPages({
  userId,
  documentId,
  pageCount,
}: {
  userId: string;
  documentId: string;
  pageCount: number;
}): Promise<{ fullText: string; pages: { pageNumber: number; text: string }[]; error?: string }> {
  const pages: { pageNumber: number; text: string }[] = [];
  let fullText = "";

  for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
    const result = await readPersistedPage({ userId, documentId, pageNumber: pageNum });
    if (result.error || !result.text) {
      return {
        fullText: "",
        pages: [],
        error: result.error ?? `Page ${pageNum} could not be read.`,
      };
    }
    pages.push({ pageNumber: pageNum, text: result.text });
    fullText += `[page ${pageNum}]\n${result.text}\n\n`;
  }

  return { fullText: fullText.trim(), pages };
}
