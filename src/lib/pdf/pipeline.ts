import { uploadDocument } from "@/lib/supabase/storage";
import { validateUploadFile } from "@/lib/pdf/validate";
import {
  extractPdfText,
  persistExtractedPages,
  readAllPersistedPages,
} from "@/lib/pdf/extract";
import {
  createDocument,
  updateDocument,
  getDocument,
  getDocumentByStoragePath,
} from "@/lib/db/documents";
import {
  createProcessingJob,
  updateProcessingJob,
  getProcessingJobByDocumentAndStage,
} from "@/lib/db/processing-jobs";
import {
  bulkInsertDocumentChapters,
} from "@/lib/db/document-chapters";
import {
  bulkInsertDocumentSections,
} from "@/lib/db/document-sections";
import {
  bulkInsertDocumentTopics,
} from "@/lib/db/document-topics";
import {
  bulkInsertDocumentConcepts,
  type ConceptType,
} from "@/lib/db/document-concepts";
import {
  bulkInsertDocumentConceptRelationships,
} from "@/lib/db/document-concept-relationships";
import { getAIProvider } from "@/lib/ai";
import { StructureExtractionResultSchema } from "@/lib/ai/types";
import type { ProcessingStage } from "@/types/database";

const STAGES: ProcessingStage[] = ["extract", "structure", "analyze"];

/**
 * Convert AI camelCase chapter to DB snake_case.
 */
function toDbChapter(c: {
  chapterNumber: number;
  title: string;
  pageNumber: number;
  confidence: number;
  sourceSpanStart?: number;
  sourceSpanEnd?: number;
}) {
  return {
    chapter_number: c.chapterNumber,
    title: c.title,
    page_number: c.pageNumber,
    confidence: c.confidence,
    source_span_start: c.sourceSpanStart ?? null,
    source_span_end: c.sourceSpanEnd ?? null,
  };
}

/**
 * Convert AI camelCase section to DB snake_case.
 */
function toDbSection(s: {
  sectionNumber: number;
  title: string;
  pageNumber: number;
  confidence: number;
  sourceSpanStart?: number;
  sourceSpanEnd?: number;
}) {
  return {
    section_number: s.sectionNumber,
    title: s.title,
    page_number: s.pageNumber,
    confidence: s.confidence,
    source_span_start: s.sourceSpanStart ?? null,
    source_span_end: s.sourceSpanEnd ?? null,
  };
}

/**
 * Convert AI camelCase topic to DB snake_case.
 */
function toDbTopic(t: {
  topicNumber: number;
  name: string;
  description?: string;
  pageNumber: number;
  confidence: number;
  sourceSpanStart?: number;
  sourceSpanEnd?: number;
}) {
  return {
    topic_number: t.topicNumber,
    name: t.name,
    description: t.description ?? null,
    page_number: t.pageNumber,
    confidence: t.confidence,
    source_span_start: t.sourceSpanStart ?? null,
    source_span_end: t.sourceSpanEnd ?? null,
  };
}

/**
 * Convert AI camelCase concept to DB snake_case.
 */
function toDbConcept(c: {
  conceptNumber: number;
  conceptType: string;
  title: string;
  content: string;
  pageNumber: number;
  confidence: number;
  sourceSpanStart?: number;
  sourceSpanEnd?: number;
}) {
  return {
    concept_number: c.conceptNumber,
    concept_type: c.conceptType as ConceptType,
    title: c.title,
    content: c.content,
    page_number: c.pageNumber,
    confidence: c.confidence,
    source_span_start: c.sourceSpanStart ?? null,
    source_span_end: c.sourceSpanEnd ?? null,
  };
}

/**
 * Processes an uploaded PDF through the ingestion pipeline.
 *
 * The pipeline is resumable and idempotent:
 * - If a job already exists for a document+stage, it is reused (resumed).
 * - Re-running a completed stage does not duplicate results.
 * - Failures increment the attempt count and record the error message.
 *
 * Returns the document record and the final processing status.
 */
export async function processDocument({
  userId,
  workspaceId,
  file,
  title,
  bypassSizeLimit,
}: {
  userId: string;
  workspaceId: string;
  file: File;
  title: string;
  bypassSizeLimit?: boolean;
}): Promise<{
  success: boolean;
  documentId?: string;
  error?: string;
}> {
  // 1. Validate the uploaded file.
  const validation = validateUploadFile(file, { bypassSizeLimit });
  if (!validation.valid || !validation.file) {
    return { success: false, error: validation.error ?? "Invalid file." };
  }

  // 2. Upload the original PDF to private storage.
  const uploadResult = await uploadDocument(file, userId);
  if (uploadResult.error || !uploadResult.path) {
    return {
      success: false,
      error: uploadResult.error ?? "Failed to store document.",
    };
  }

  // 3. Create (or reuse) the document record.
  const { data: existingDocData } = await getDocumentByStoragePath(userId, uploadResult.path);
  let documentId = existingDocData?.id;

  if (!documentId) {
    const docResult = await createDocument(
      userId,
      workspaceId,
      title,
      uploadResult.path,
      validation.file.type,
      validation.file.size,
    );
    if (docResult.error || !docResult.data) {
      return {
        success: false,
        error: docResult.error ?? "Failed to create document record.",
      };
    }
    documentId = docResult.data.id;
  }

  await updateDocument(userId, documentId, { status: "processing" });

  // 4. Run each pipeline stage. Resume from the last incomplete stage.
  for (const stage of STAGES) {
    const existingJob = await getProcessingJobByDocumentAndStage(
      userId,
      documentId,
      stage,
    );

    if (existingJob.data && existingJob.data.status === "completed") {
      continue; // Already done — skip (idempotent).
    }

    const jobId = existingJob.data?.id
      ? existingJob.data.id
      : (await createProcessingJob(userId, documentId, stage)).data?.id;

    if (!jobId) {
      return { success: false, documentId, error: "Failed to create processing job." };
    }

    const attemptNumber = (existingJob.data?.attempt_count ?? 0) + 1;

    try {
      await updateProcessingJob(userId, jobId, {
        status: "running",
        attempt_count: attemptNumber,
        started_at: new Date().toISOString(),
      });

      if (stage === "extract") {
        // Read the stored PDF buffer and extract text per page.
        const buffer = await file.arrayBuffer();
        const extraction = await extractPdfText(
          Buffer.from(buffer) as unknown as Uint8Array,
        );

        // Persist extracted pages to storage + DB.
        const persist = await persistExtractedPages({
          userId,
          documentId,
          pages: extraction.pages,
        });
        if (!persist.success) {
          throw new Error(persist.error ?? "Failed to persist extracted pages.");
        }

        // Update document metadata.
        await updateDocument(userId, documentId, {
          page_count: extraction.pageCount,
        });
      } else if (stage === "structure") {
        // Read all extracted pages and run structure extraction.
        const doc = await getDocument(userId, documentId);
        if (!doc.data || !doc.data.page_count) {
          throw new Error("Document not found or page count not set.");
        }

        const { fullText, error: readError } = await readAllPersistedPages({
          userId,
          documentId,
          pageCount: doc.data.page_count,
        });

        if (readError || !fullText) {
          throw new Error(readError ?? "Failed to read extracted pages.");
        }

        // Run AI structure extraction.
        const aiProvider = getAIProvider();
        const structureResult = await aiProvider.extractStructure(fullText, doc.data.page_count);

        // Validate with Zod schema.
        const validated = StructureExtractionResultSchema.safeParse(structureResult);
        if (!validated.success) {
          throw new Error(`AI output validation failed: ${validated.error.message}`);
        }

        const result = validated.data;

        // Persist chapters, sections, topics.
        if (result.chapters.length > 0) {
          const chaptersResult = await bulkInsertDocumentChapters(
            userId,
            documentId,
            result.chapters.map(toDbChapter)
          );
          if (chaptersResult.error) {
            throw new Error(`Failed to persist chapters: ${chaptersResult.error}`);
          }
        }

        if (result.sections.length > 0) {
          const sectionsResult = await bulkInsertDocumentSections(
            userId,
            documentId,
            result.sections.map(toDbSection)
          );
          if (sectionsResult.error) {
            throw new Error(`Failed to persist sections: ${sectionsResult.error}`);
          }
        }

        if (result.topics.length > 0) {
          const topicsResult = await bulkInsertDocumentTopics(
            userId,
            documentId,
            result.topics.map(toDbTopic)
          );
          if (topicsResult.error) {
            throw new Error(`Failed to persist topics: ${topicsResult.error}`);
          }
        }
      } else if (stage === "analyze") {
        // Read all extracted pages and run concept/relationship extraction.
        const doc = await getDocument(userId, documentId);
        if (!doc.data || !doc.data.page_count) {
          throw new Error("Document not found or page count not set.");
        }

        const { fullText, error: readError } = await readAllPersistedPages({
          userId,
          documentId,
          pageCount: doc.data.page_count,
        });

        if (readError || !fullText) {
          throw new Error(readError ?? "Failed to read extracted pages.");
        }

        // Run AI concept extraction.
        const aiProvider = getAIProvider();
        const structureResult = await aiProvider.extractStructure(fullText, doc.data.page_count);

        // Validate with Zod schema.
        const validated = StructureExtractionResultSchema.safeParse(structureResult);
        if (!validated.success) {
          throw new Error(`AI output validation failed: ${validated.error.message}`);
        }

        const result = validated.data;

        // Persist concepts and relationships.
        if (result.concepts.length > 0) {
          const conceptsResult = await bulkInsertDocumentConcepts(
            userId,
            documentId,
            result.concepts.map(toDbConcept)
          );
          if (conceptsResult.error) {
            throw new Error(`Failed to persist concepts: ${conceptsResult.error}`);
          }

          if (result.relationships.length > 0) {
            const conceptIdByNumber = new Map(
              (conceptsResult.data ?? []).map((concept) => [
                concept.concept_number,
                concept.id,
              ]),
            );
            const relationshipRows = result.relationships
              .map((relationship) => {
                const sourceId = conceptIdByNumber.get(relationship.sourceConceptNumber);
                const targetId = conceptIdByNumber.get(relationship.targetConceptNumber);
                if (!sourceId || !targetId) return null;
                return {
                  source_concept_id: sourceId,
                  target_concept_id: targetId,
                  relationship_type: relationship.relationshipType,
                  confidence: relationship.confidence,
                  source_span_start: relationship.sourceSpanStart ?? null,
                  source_span_end: relationship.sourceSpanEnd ?? null,
                };
              })
              .filter((relationship): relationship is NonNullable<typeof relationship> => relationship !== null);

            if (relationshipRows.length > 0) {
              const relationshipsResult = await bulkInsertDocumentConceptRelationships(
                userId,
                documentId,
                relationshipRows,
              );
              if (relationshipsResult.error) {
                throw new Error(`Failed to persist concept relationships: ${relationshipsResult.error}`);
              }
            }
          }
        }
      }

      await updateProcessingJob(userId, jobId, {
        status: "completed",
        completed_at: new Date().toISOString(),
        error_message: null,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      await updateProcessingJob(userId, jobId, {
        status: "failed",
        error_message: errorMessage,
      });
      await updateDocument(userId, documentId, { status: "failed" });
      return { success: false, documentId, error: errorMessage };
    }
  }

  await updateDocument(userId, documentId, { status: "ready" });
  return { success: true, documentId };
}