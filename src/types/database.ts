export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type DocumentStatus = "uploaded" | "queued" | "processing" | "ready" | "failed";

export type ProcessingStage =
  | "upload"
  | "extract"
  | "structure"
  | "analyze"
  | "generate"
  | "coverage";

export type ProcessingJobStatus = "pending" | "running" | "completed" | "failed";

export type VisualType =
  | "process"
  | "classification"
  | "comparison"
  | "concept-map"
  | "timeline"
  | "scientific-structure"
  | "labelled-diagram"
  | "spatial-scene";

export type CoverageStatus = "covered" | "partial" | "missing";

export type RecallQuestionType =
  | "definition"
  | "concept"
  | "process"
  | "relationship"
  | "diagram-reconstruction";

export type UserRole = "student" | "admin";

export type LearningActivityType = "upload" | "visual-edit" | "coverage-check" | "recall";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string | null;
          role: UserRole;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string | null;
          role?: UserRole;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      workspaces: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          subject: string;
          description: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          subject?: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          subject?: string;
          description?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      documents: {
        Row: {
          id: string;
          workspace_id: string;
          user_id: string;
          title: string;
          storage_path: string;
          mime_type: string;
          file_size_bytes: number;
          page_count: number | null;
          status: DocumentStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          user_id: string;
          title: string;
          storage_path: string;
          mime_type?: string;
          file_size_bytes: number;
          page_count?: number | null;
          status?: DocumentStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          user_id?: string;
          title?: string;
          storage_path?: string;
          mime_type?: string;
          file_size_bytes?: number;
          page_count?: number | null;
          status?: DocumentStatus;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "documents_workspace_id_fkey";
            columns: ["workspace_id"];
            isOneToOne: false;
            referencedRelation: "workspaces";
            referencedColumns: ["id"];
          },
        ];
      };
      processing_jobs: {
        Row: {
          id: string;
          document_id: string;
          user_id: string;
          stage: ProcessingStage;
          status: ProcessingJobStatus;
          attempt_count: number;
          error_message: string | null;
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          user_id: string;
          stage: ProcessingStage;
          status?: ProcessingJobStatus;
          attempt_count?: number;
          error_message?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          user_id?: string;
          stage?: ProcessingStage;
          status?: ProcessingJobStatus;
          attempt_count?: number;
          error_message?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "processing_jobs_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
        ];
      };
      document_pages: {
        Row: {
          id: string;
          document_id: string;
          user_id: string;
          page_number: number;
          storage_path: string;
          char_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          user_id: string;
          page_number: number;
          storage_path: string;
          char_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          user_id?: string;
          page_number?: number;
          storage_path?: string;
          char_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "document_pages_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
        ];
      };
      processing_job_pages: {
        Row: {
          id: string;
          processing_job_id: string;
          page_number: number;
          status: ProcessingJobStatus;
          attempt_count: number;
          error_message: string | null;
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          processing_job_id: string;
          page_number: number;
          status?: ProcessingJobStatus;
          attempt_count?: number;
          error_message?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          processing_job_id?: string;
          page_number?: number;
          status?: ProcessingJobStatus;
          attempt_count?: number;
          error_message?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "processing_job_pages_processing_job_id_fkey";
            columns: ["processing_job_id"];
            isOneToOne: false;
            referencedRelation: "processing_jobs";
            referencedColumns: ["id"];
          },
        ];
      };
      document_chapters: {
        Row: {
          id: string;
          document_id: string;
          user_id: string;
          chapter_number: number;
          title: string;
          page_number: number;
          confidence: number;
          source_span_start: number | null;
          source_span_end: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          user_id: string;
          chapter_number: number;
          title: string;
          page_number: number;
          confidence?: number;
          source_span_start?: number | null;
          source_span_end?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          user_id?: string;
          chapter_number?: number;
          title?: string;
          page_number?: number;
          confidence?: number;
          source_span_start?: number | null;
          source_span_end?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "document_chapters_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
        ];
      };
      document_sections: {
        Row: {
          id: string;
          document_id: string;
          chapter_id: string | null;
          user_id: string;
          section_number: number;
          title: string;
          page_number: number;
          confidence: number;
          source_span_start: number | null;
          source_span_end: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          chapter_id?: string | null;
          user_id: string;
          section_number: number;
          title: string;
          page_number: number;
          confidence?: number;
          source_span_start?: number | null;
          source_span_end?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          chapter_id?: string | null;
          user_id?: string;
          section_number?: number;
          title?: string;
          page_number?: number;
          confidence?: number;
          source_span_start?: number | null;
          source_span_end?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "document_sections_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "document_sections_chapter_id_fkey";
            columns: ["chapter_id"];
            isOneToOne: false;
            referencedRelation: "document_chapters";
            referencedColumns: ["id"];
          },
        ];
      };
      document_topics: {
        Row: {
          id: string;
          document_id: string;
          section_id: string | null;
          user_id: string;
          topic_number: number;
          name: string;
          description: string | null;
          page_number: number;
          confidence: number;
          source_span_start: number | null;
          source_span_end: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          section_id?: string | null;
          user_id: string;
          topic_number: number;
          name: string;
          description?: string | null;
          page_number: number;
          confidence?: number;
          source_span_start?: number | null;
          source_span_end?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          section_id?: string | null;
          user_id?: string;
          topic_number?: number;
          name?: string;
          description?: string | null;
          page_number?: number;
          confidence?: number;
          source_span_start?: number | null;
          source_span_end?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "document_topics_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "document_topics_section_id_fkey";
            columns: ["section_id"];
            isOneToOne: false;
            referencedRelation: "document_sections";
            referencedColumns: ["id"];
          },
        ];
      };
      document_concepts: {
        Row: {
          id: string;
          document_id: string;
          topic_id: string | null;
          user_id: string;
          concept_number: number;
          concept_type: string;
          title: string;
          content: string;
          page_number: number;
          confidence: number;
          source_span_start: number | null;
          source_span_end: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          topic_id?: string | null;
          user_id: string;
          concept_number: number;
          concept_type: string;
          title: string;
          content: string;
          page_number: number;
          confidence?: number;
          source_span_start?: number | null;
          source_span_end?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          topic_id?: string | null;
          user_id?: string;
          concept_number?: number;
          concept_type?: string;
          title?: string;
          content?: string;
          page_number?: number;
          confidence?: number;
          source_span_start?: number | null;
          source_span_end?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "document_concepts_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "document_concepts_topic_id_fkey";
            columns: ["topic_id"];
            isOneToOne: false;
            referencedRelation: "document_topics";
            referencedColumns: ["id"];
          },
        ];
      };
      document_concept_relationships: {
        Row: {
          id: string;
          document_id: string;
          source_concept_id: string | null;
          target_concept_id: string | null;
          relationship_type: string;
          confidence: number;
          source_span_start: number | null;
          source_span_end: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          document_id: string;
          source_concept_id?: string | null;
          target_concept_id?: string | null;
          relationship_type: string;
          confidence?: number;
          source_span_start?: number | null;
          source_span_end?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          document_id?: string;
          source_concept_id?: string | null;
          target_concept_id?: string | null;
          relationship_type?: string;
          confidence?: number;
          source_span_start?: number | null;
          source_span_end?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "document_concept_relationships_document_id_fkey";
            columns: ["document_id"];
            isOneToOne: false;
            referencedRelation: "documents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "document_concept_relationships_source_concept_id_fkey";
            columns: ["source_concept_id"];
            isOneToOne: false;
            referencedRelation: "document_concepts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "document_concept_relationships_target_concept_id_fkey";
            columns: ["target_concept_id"];
            isOneToOne: false;
            referencedRelation: "document_concepts";
            referencedColumns: ["id"];
          },
        ];
      };
      diagrams: {
        Row: {
          id: string;
          user_id: string;
          workspace_id: string | null;
          document_id: string | null;
          title: string;
          visual_type: VisualType;
          diagram: Json;
          current_version: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          workspace_id?: string | null;
          document_id?: string | null;
          title: string;
          visual_type: VisualType;
          diagram: Json;
          current_version?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          workspace_id?: string | null;
          document_id?: string | null;
          title?: string;
          visual_type?: VisualType;
          diagram?: Json;
          current_version?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      diagram_versions: {
        Row: {
          id: string;
          diagram_id: string;
          user_id: string;
          version_number: number;
          label: string | null;
          diagram: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          diagram_id: string;
          user_id: string;
          version_number: number;
          label?: string | null;
          diagram: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          diagram_id?: string;
          user_id?: string;
          version_number?: number;
          label?: string | null;
          diagram?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      coverage_reports: {
        Row: {
          id: string;
          user_id: string;
          workspace_id: string | null;
          document_id: string | null;
          diagram_id: string | null;
          diagram_version: number;
          report_version: number;
          status: CoverageStatus;
          covered_count: number;
          partial_count: number;
          missing_count: number;
          summary: string;
          stale: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          workspace_id?: string | null;
          document_id?: string | null;
          diagram_id?: string | null;
          diagram_version: number;
          report_version?: number;
          status: CoverageStatus;
          covered_count: number;
          partial_count: number;
          missing_count: number;
          summary: string;
          stale?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          workspace_id?: string | null;
          document_id?: string | null;
          diagram_id?: string | null;
          diagram_version?: number;
          report_version?: number;
          status?: CoverageStatus;
          covered_count?: number;
          partial_count?: number;
          missing_count?: number;
          summary?: string;
          stale?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      coverage_findings: {
        Row: {
          id: string;
          report_id: string;
          user_id: string;
          concept_id: string | null;
          concept_title: string;
          status: CoverageStatus;
          explanation: string;
          missing_details: Json;
          evidence: Json;
          source_ref: Json;
          score: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          report_id: string;
          user_id: string;
          concept_id?: string | null;
          concept_title: string;
          status: CoverageStatus;
          explanation: string;
          missing_details: Json;
          evidence: Json;
          source_ref: Json;
          score: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          report_id?: string;
          user_id?: string;
          concept_id?: string | null;
          concept_title?: string;
          status?: CoverageStatus;
          explanation?: string;
          missing_details?: Json;
          evidence?: Json;
          source_ref?: Json;
          score?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      recall_sessions: {
        Row: {
          id: string;
          user_id: string;
          workspace_id: string | null;
          document_id: string | null;
          status: "active" | "completed";
          question_count: number;
          average_score: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          workspace_id?: string | null;
          document_id?: string | null;
          status?: "active" | "completed";
          question_count?: number;
          average_score?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          workspace_id?: string | null;
          document_id?: string | null;
          status?: "active" | "completed";
          question_count?: number;
          average_score?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      recall_attempts: {
        Row: {
          id: string;
          session_id: string;
          user_id: string;
          concept_id: string | null;
          question_type: RecallQuestionType;
          prompt: string;
          expected_answer: string;
          answer: string;
          missing_points: Json;
          feedback: string;
          score: number;
          correct: boolean;
          source_ref: Json;
          attempt_number: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          user_id: string;
          concept_id?: string | null;
          question_type: RecallQuestionType;
          prompt: string;
          expected_answer: string;
          answer: string;
          missing_points: Json;
          feedback: string;
          score: number;
          correct: boolean;
          source_ref: Json;
          attempt_number?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          session_id?: string;
          user_id?: string;
          concept_id?: string | null;
          question_type?: RecallQuestionType;
          prompt?: string;
          expected_answer?: string;
          answer?: string;
          missing_points?: Json;
          feedback?: string;
          score?: number;
          correct?: boolean;
          source_ref?: Json;
          attempt_number?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      learning_activity: {
        Row: {
          id: string;
          user_id: string;
          workspace_id: string | null;
          document_id: string | null;
          activity_type: LearningActivityType;
          title: string;
          detail: string | null;
          occurred_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          workspace_id?: string | null;
          document_id?: string | null;
          activity_type: LearningActivityType;
          title: string;
          detail?: string | null;
          occurred_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          workspace_id?: string | null;
          document_id?: string | null;
          activity_type?: LearningActivityType;
          title?: string;
          detail?: string | null;
          occurred_at?: string;
        };
        Relationships: [];
      };
      chapter_progress: {
        Row: {
          id: string;
          user_id: string;
          workspace_id: string | null;
          document_id: string;
          chapter_id: string | null;
          chapter_status: "processing" | "ready" | "needs-revision";
          coverage_percent: number;
          recall_average: number;
          recall_attempt_count: number;
          last_activity_at: string | null;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          workspace_id?: string | null;
          document_id: string;
          chapter_id?: string | null;
          chapter_status?: "processing" | "ready" | "needs-revision";
          coverage_percent?: number;
          recall_average?: number;
          recall_attempt_count?: number;
          last_activity_at?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          workspace_id?: string | null;
          document_id?: string;
          chapter_id?: string | null;
          chapter_status?: "processing" | "ready" | "needs-revision";
          coverage_percent?: number;
          recall_average?: number;
          recall_attempt_count?: number;
          last_activity_at?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
