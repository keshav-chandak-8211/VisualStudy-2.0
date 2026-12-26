import { describe, expect, it } from "vitest";
import {
  ChapterSchema,
  SectionSchema,
  TopicSchema,
  ConceptSchema,
  ConceptRelationshipSchema,
  StructureExtractionResultSchema,
} from "@/lib/ai/types";

describe("AI Types - Zod Schemas", () => {
  describe("ChapterSchema", () => {
    it("validates a valid chapter", () => {
      const chapter = {
        chapterNumber: 1,
        title: "Introduction to Physics",
        pageNumber: 1,
        confidence: 0.9,
        sourceSpanStart: 1,
        sourceSpanEnd: 10,
      };
      const result = ChapterSchema.safeParse(chapter);
      expect(result.success).toBe(true);
    });

    it("rejects invalid confidence", () => {
      const chapter = {
        chapterNumber: 1,
        title: "Test",
        pageNumber: 1,
        confidence: 1.5,
      };
      const result = ChapterSchema.safeParse(chapter);
      expect(result.success).toBe(false);
    });

    it("rejects missing required fields", () => {
      const chapter = {
        title: "Test",
        pageNumber: 1,
      };
      const result = ChapterSchema.safeParse(chapter);
      expect(result.success).toBe(false);
    });
  });

  describe("SectionSchema", () => {
    it("validates a valid section", () => {
      const section = {
        sectionNumber: 1,
        title: "Newton's Laws",
        pageNumber: 2,
        confidence: 0.85,
        sourceSpanStart: 2,
        sourceSpanEnd: 5,
      };
      const result = SectionSchema.safeParse(section);
      expect(result.success).toBe(true);
    });
  });

  describe("TopicSchema", () => {
    it("validates a valid topic", () => {
      const topic = {
        topicNumber: 1,
        name: "First Law of Motion",
        description: "Inertia",
        pageNumber: 3,
        confidence: 0.8,
      };
      const result = TopicSchema.safeParse(topic);
      expect(result.success).toBe(true);
    });

    it("allows optional description", () => {
      const topic = {
        topicNumber: 1,
        name: "Test Topic",
        pageNumber: 3,
        confidence: 0.8,
      };
      const result = TopicSchema.safeParse(topic);
      expect(result.success).toBe(true);
    });
  });

  describe("ConceptSchema", () => {
    it("validates a definition concept", () => {
      const concept = {
        conceptNumber: 1,
        conceptType: "definition",
        title: "Definition of Force",
        content: "Force is a push or pull...",
        pageNumber: 4,
        confidence: 0.9,
      };
      const result = ConceptSchema.safeParse(concept);
      expect(result.success).toBe(true);
    });

    it("validates a process concept", () => {
      const concept = {
        conceptNumber: 2,
        conceptType: "process",
        title: "Scientific Method",
        content: "Observe, hypothesize, experiment...",
        pageNumber: 5,
        confidence: 0.85,
      };
      const result = ConceptSchema.safeParse(concept);
      expect(result.success).toBe(true);
    });

    it("validates a classification concept", () => {
      const concept = {
        conceptNumber: 3,
        conceptType: "classification",
        title: "Types of Forces",
        content: "Contact and non-contact forces...",
        pageNumber: 6,
        confidence: 0.8,
      };
      const result = ConceptSchema.safeParse(concept);
      expect(result.success).toBe(true);
    });

    it("validates a comparison concept", () => {
      const concept = {
        conceptNumber: 4,
        conceptType: "comparison",
        title: "Mass vs Weight",
        content: "Mass is constant, weight varies...",
        pageNumber: 7,
        confidence: 0.8,
      };
      const result = ConceptSchema.safeParse(concept);
      expect(result.success).toBe(true);
    });

    it("validates a relationship concept", () => {
      const concept = {
        conceptNumber: 5,
        conceptType: "relationship",
        title: "Force and Acceleration",
        content: "F=ma describes the relationship...",
        pageNumber: 8,
        confidence: 0.9,
      };
      const result = ConceptSchema.safeParse(concept);
      expect(result.success).toBe(true);
    });

    it("rejects invalid concept type", () => {
      const concept = {
        conceptNumber: 1,
        conceptType: "invalid_type",
        title: "Test",
        content: "Test",
        pageNumber: 1,
        confidence: 0.5,
      };
      const result = ConceptSchema.safeParse(concept);
      expect(result.success).toBe(false);
    });
  });

  describe("ConceptRelationshipSchema", () => {
    it("validates a valid relationship", () => {
      const rel = {
        sourceConceptNumber: 1,
        targetConceptNumber: 2,
        relationshipType: "causes",
        confidence: 0.7,
      };
      const result = ConceptRelationshipSchema.safeParse(rel);
      expect(result.success).toBe(true);
    });
  });

  describe("StructureExtractionResultSchema", () => {
    it("validates a full extraction result", () => {
      const result = {
        chapters: [
          { chapterNumber: 1, title: "Ch 1", pageNumber: 1, confidence: 0.9 },
        ],
        sections: [
          { sectionNumber: 1, title: "Sec 1", pageNumber: 1, confidence: 0.8 },
        ],
        topics: [
          { topicNumber: 1, name: "Topic 1", pageNumber: 1, confidence: 0.8 },
        ],
        concepts: [
          {
            conceptNumber: 1,
            conceptType: "definition",
            title: "Concept 1",
            content: "Content",
            pageNumber: 1,
            confidence: 0.8,
          },
        ],
        relationships: [
          {
            sourceConceptNumber: 1,
            targetConceptNumber: 1,
            relationshipType: "related",
            confidence: 0.5,
          },
        ],
      };
      const parsed = StructureExtractionResultSchema.safeParse(result);
      expect(parsed.success).toBe(true);
    });
  });
});