import { describe, expect, it, vi, beforeEach, type Mock } from "vitest";
import { Buffer } from "node:buffer";

vi.mock("@/lib/supabase/storage", () => ({
  uploadDocument: vi.fn(),
}));
vi.mock("@/lib/db/documents", () => ({
  createDocument: vi.fn(),
  getDocument: vi.fn(),
  getDocumentByStoragePath: vi.fn(),
  updateDocument: vi.fn(),
}));
vi.mock("@/lib/db/processing-jobs", () => ({
  createProcessingJob: vi.fn(),
  getProcessingJobByDocumentAndStage: vi.fn(),
  updateProcessingJob: vi.fn(),
}));
vi.mock("@/lib/pdf/extract", () => ({
  extractPdfText: vi.fn(),
  persistExtractedPages: vi.fn(),
  readAllPersistedPages: vi.fn(),
}));
vi.mock("@/lib/db/document-chapters", () => ({
  bulkInsertDocumentChapters: vi.fn(),
}));
vi.mock("@/lib/db/document-sections", () => ({
  bulkInsertDocumentSections: vi.fn(),
}));
vi.mock("@/lib/db/document-topics", () => ({
  bulkInsertDocumentTopics: vi.fn(),
}));
vi.mock("@/lib/db/document-concepts", () => ({
  bulkInsertDocumentConcepts: vi.fn(),
}));
vi.mock("@/lib/db/document-concept-relationships", () => ({
  bulkInsertDocumentConceptRelationships: vi.fn(),
}));
vi.mock("@/lib/ai", () => ({
  getAIProvider: vi.fn(() => ({
    name: "mock",
    extractStructure: vi.fn().mockResolvedValue({
      chapters: [],
      sections: [],
      topics: [],
      concepts: [],
      relationships: [],
    }),
  })),
}));

import { processDocument } from "@/lib/pdf/pipeline";
import { uploadDocument } from "@/lib/supabase/storage";
import {
  createDocument,
  getDocument,
  getDocumentByStoragePath,
  updateDocument,
} from "@/lib/db/documents";
import {
  createProcessingJob,
  getProcessingJobByDocumentAndStage,
  updateProcessingJob,
} from "@/lib/db/processing-jobs";
import {
  extractPdfText,
  persistExtractedPages,
  readAllPersistedPages,
} from "@/lib/pdf/extract";
import { bulkInsertDocumentChapters } from "@/lib/db/document-chapters";
import { bulkInsertDocumentSections } from "@/lib/db/document-sections";
import { bulkInsertDocumentTopics } from "@/lib/db/document-topics";
import { bulkInsertDocumentConcepts } from "@/lib/db/document-concepts";
import { bulkInsertDocumentConceptRelationships } from "@/lib/db/document-concept-relationships";
import { getAIProvider } from "@/lib/ai";

const mockReadAllPersistedPages = vi.mocked(readAllPersistedPages) as Mock;
const mockBulkInsertChapters = vi.mocked(bulkInsertDocumentChapters) as Mock;
const mockBulkInsertSections = vi.mocked(bulkInsertDocumentSections) as Mock;
const mockBulkInsertTopics = vi.mocked(bulkInsertDocumentTopics) as Mock;
const mockBulkInsertConcepts = vi.mocked(bulkInsertDocumentConcepts) as Mock;
const mockBulkInsertRelationships = vi.mocked(
  bulkInsertDocumentConceptRelationships,
) as Mock;
const mockGetAIProvider = vi.mocked(getAIProvider) as Mock;

const userId = "user-1";
const workspaceId = "ws-1";
const documentId = "doc-1";
const jobId = "job-1";

const file = new File([Buffer.from("dummy pdf")], "doc.pdf", {
  type: "application/pdf",
});

const mockUpload = vi.mocked(uploadDocument) as Mock;
const mockGetDocument = vi.mocked(getDocument) as Mock;
const mockGetDocumentByStoragePath = vi.mocked(getDocumentByStoragePath) as Mock;
const mockCreateDocument = vi.mocked(createDocument) as Mock;
const mockUpdateDocument = vi.mocked(updateDocument) as Mock;
const mockCreateJob = vi.mocked(createProcessingJob) as Mock;
const mockGetJobByDocAndStage = vi.mocked(getProcessingJobByDocumentAndStage) as Mock;
const mockUpdateJob = vi.mocked(updateProcessingJob) as Mock;
const mockExtractPdfText = vi.mocked(extractPdfText) as Mock;
const mockPersistExtractedPages = vi.mocked(persistExtractedPages) as Mock;

const installDefaults = () => {
  mockUpload.mockResolvedValue({
    path: `${userId}/${documentId}.pdf`,
    error: null,
  });
  // First call: no existing document (create new)
  // Subsequent calls: document exists with page_count
  mockGetDocument.mockResolvedValue({
    data: { id: documentId, page_count: 2 },
    error: null,
  });
  mockGetDocumentByStoragePath.mockResolvedValue({ data: null, error: null });
  mockCreateDocument.mockResolvedValue({ data: { id: documentId }, error: null });
  mockGetJobByDocAndStage.mockResolvedValue({
    data: null,
    error: null,
  });
  mockCreateJob.mockResolvedValue({ data: { id: jobId }, error: null });
  mockUpdateJob.mockResolvedValue({ data: {}, error: null });
  mockUpdateDocument.mockResolvedValue({ data: {}, error: null });
  mockExtractPdfText.mockResolvedValue({
    pageCount: 2,
    pages: [
      { pageNumber: 1, text: "page one", charCount: 9 },
      { pageNumber: 2, text: "page two", charCount: 9 },
    ],
    fullText: "[page 1]\npage one\n\n[page 2]\npage two",
  });
  mockPersistExtractedPages.mockResolvedValue({ success: true, persisted: 2 });
  mockReadAllPersistedPages.mockResolvedValue({
    fullText: "test text",
    pages: [],
    error: undefined,
  });
  mockBulkInsertChapters.mockResolvedValue({ data: [], error: null });
  mockBulkInsertSections.mockResolvedValue({ data: [], error: null });
  mockBulkInsertTopics.mockResolvedValue({ data: [], error: null });
  mockBulkInsertConcepts.mockResolvedValue({ data: [], error: null });
  mockBulkInsertRelationships.mockResolvedValue({ data: [], error: null });
  mockGetAIProvider.mockReturnValue({
    name: "mock",
    extractStructure: vi.fn().mockResolvedValue({
      chapters: [],
      sections: [],
      topics: [],
      concepts: [],
      relationships: [],
    }),
  });
};

describe("processDocument", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    installDefaults();
  });

  it("runs the full extract pipeline and marks the document ready", async () => {
    const result = await processDocument({
      userId,
      workspaceId,
      file,
      title: "Doc",
    });

    expect(result).toEqual({ success: true, documentId });
    expect(result.documentId).toBe(documentId);
    expect(mockUpload).toHaveBeenCalledTimes(1);
    expect(mockCreateDocument).toHaveBeenCalledWith(
      userId,
      workspaceId,
      "Doc",
      expect.any(String),
      "application/pdf",
      expect.any(Number),
    );
    expect(mockExtractPdfText).toHaveBeenCalledTimes(1);
    expect(mockPersistExtractedPages).toHaveBeenCalledTimes(1);
    expect(mockUpdateDocument).toHaveBeenCalledWith(userId, documentId, {
      page_count: 2,
    });
    expect(mockUpdateDocument).toHaveBeenCalledWith(userId, documentId, {
      status: "ready",
    });
  });

  it("preserves source pages and maps extracted relationships to persisted concept IDs", async () => {
    mockReadAllPersistedPages.mockResolvedValue({
      fullText: "[page 2]\nNutrition leads to energy for life processes.",
      pages: [{ pageNumber: 2, text: "Nutrition leads to energy for life processes." }],
      error: undefined,
    });
    mockBulkInsertConcepts.mockResolvedValue({
      data: [
        { concept_number: 1, id: "concept-uuid-1" },
        { concept_number: 2, id: "concept-uuid-2" },
      ],
      error: null,
    });
    mockGetAIProvider.mockReturnValue({
      name: "mock",
      extractStructure: vi.fn().mockResolvedValue({
        chapters: [],
        sections: [],
        topics: [],
        concepts: [
          {
            conceptNumber: 1,
            conceptType: "process",
            title: "Nutrition",
            content: "Nutrition leads to energy for life processes.",
            pageNumber: 2,
            confidence: 0.4,
            sourceSpanStart: 2,
            sourceSpanEnd: 2,
          },
          {
            conceptNumber: 2,
            conceptType: "relationship",
            title: "Energy",
            content: "Energy supports life processes.",
            pageNumber: 2,
            confidence: 0.4,
            sourceSpanStart: 2,
            sourceSpanEnd: 2,
          },
        ],
        relationships: [
          {
            sourceConceptNumber: 1,
            targetConceptNumber: 2,
            relationshipType: "leads-to",
            confidence: 0.4,
            sourceSpanStart: 2,
            sourceSpanEnd: 2,
          },
        ],
      }),
    });

    const result = await processDocument({
      userId,
      workspaceId,
      file,
      title: "NCERT chapter",
    });

    expect(result.success).toBe(true);
    expect(mockBulkInsertConcepts).toHaveBeenCalledWith(
      userId,
      documentId,
      expect.arrayContaining([
        expect.objectContaining({
          title: "Nutrition",
          page_number: 2,
          source_span_start: 2,
          source_span_end: 2,
        }),
      ]),
    );
    expect(mockBulkInsertRelationships).toHaveBeenCalledWith(userId, documentId, [
      {
        source_concept_id: "concept-uuid-1",
        target_concept_id: "concept-uuid-2",
        relationship_type: "leads-to",
        confidence: 0.4,
        source_span_start: 2,
        source_span_end: 2,
      },
    ]);
  });

  it("skips already-completed stages (idempotent resume)", async () => {
    mockGetJobByDocAndStage.mockResolvedValueOnce({
      data: { id: jobId, status: "completed" },
      error: null,
    });

    const result = await processDocument({
      userId,
      workspaceId,
      file,
      title: "Doc",
    });

    expect(result).toEqual({ success: true, documentId });
    expect(mockExtractPdfText).not.toHaveBeenCalled();
  });

  it("marks the document failed and returns the error when extraction fails", async () => {
    mockExtractPdfText.mockRejectedValue(new Error("corrupt pdf"));

    const result = await processDocument({
      userId,
      workspaceId,
      file,
      title: "Doc",
    });

    expect(result.success).toBe(false);
    expect(result.error).toBe("corrupt pdf");
    expect(mockUpdateDocument).toHaveBeenCalledWith(userId, documentId, {
      status: "failed",
    });
    expect(mockUpdateJob).toHaveBeenCalledWith(userId, jobId, {
      status: "failed",
      error_message: "corrupt pdf",
    });
  });
});
