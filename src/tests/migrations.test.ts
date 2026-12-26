// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const migrationPath = "supabase/migrations/000001_initial_schema.sql";
const migrationSql = readFileSync(migrationPath, "utf8");

describe("Initial schema migration reproducibility", () => {
  it("creates the core M2 tables", () => {
    for (const table of [
      "profiles",
      "workspaces",
      "documents",
      "processing_jobs",
    ]) {
      expect(migrationSql).toContain(`create table ${table}`);
    }
  });

  it("enables Row Level Security on every table", () => {
    for (const table of [
      "profiles",
      "workspaces",
      "documents",
      "processing_jobs",
    ]) {
      expect(migrationSql).toContain(`alter table ${table} enable row level security`);
    }
  });

  it("defines RLS policies scoped to auth.uid()", () => {
    expect(migrationSql).toContain("using (auth.uid() = user_id)");
    expect(migrationSql).toContain("using (auth.uid() = id)");
  });

  it("uses with check to prevent ownership escalation on insert", () => {
    expect(migrationSql).toContain("with check (auth.uid() = user_id)");
    expect(migrationSql).toContain("with check (auth.uid() = id)");
  });

  it("includes updated_at triggers on all tables", () => {
    expect(migrationSql).toContain("execute function moddatetime (updated_at)");
    expect(migrationSql).toContain("create function moddatetime() returns trigger");
  });

  it("includes indexes for common lookup patterns", () => {
    expect(migrationSql).toContain("create index workspaces_user_id_idx");
    expect(migrationSql).toContain("create index documents_workspace_id_idx");
    expect(migrationSql).toContain("create index processing_jobs_document_id_idx");
  });

  it("does not reference Drizzle ORM (D-019)", () => {
    // The word "Drizzle" appears only in a comment explaining the decision.
    // Assert no actual Drizzle ORM imports, config, or client usage exists.
    expect(migrationSql).not.toMatch(/from ["']drizzle-orm["']/);
    expect(migrationSql).not.toMatch(/import.*drizzle/i);
    expect(migrationSql).not.toMatch(/drizzleKit|drizzle-kit/i);
  });

  it("is reproducible (idempotent extension and trigger creation)", () => {
    expect(migrationSql).toContain("create extension if not exists pgcrypto");
    expect(migrationSql).toContain("create function moddatetime()");
  });
});

describe("M7 diagram editor migration", () => {
  const sql = readFileSync("supabase/migrations/000005_diagram_editor.sql", "utf8");

  it("creates diagram and version tables", () => {
    expect(sql).toContain("create table diagrams");
    expect(sql).toContain("create table diagram_versions");
  });

  it("enforces user ownership with RLS", () => {
    expect(sql).toContain("alter table diagrams enable row level security");
    expect(sql).toContain("alter table diagram_versions enable row level security");
    expect(sql).toContain("using (auth.uid() = user_id)");
    expect(sql).toContain("with check (auth.uid() = user_id)");
  });

  it("supports source document and workspace associations", () => {
    expect(sql).toContain("workspace_id uuid references workspaces");
    expect(sql).toContain("document_id uuid references documents");
  });

  it("tracks immutable version numbers", () => {
    expect(sql).toContain("unique (diagram_id, version_number)");
    expect(sql).toContain("current_version integer");
  });
});

describe("M8 coverage migration", () => {
  const sql = readFileSync("supabase/migrations/000006_coverage_verification.sql", "utf8");

  it("creates report and evidence tables", () => {
    expect(sql).toContain("create table coverage_reports");
    expect(sql).toContain("create table coverage_findings");
  });

  it("enforces RLS for users", () => {
    expect(sql).toContain("alter table coverage_reports enable row level security");
    expect(sql).toContain("alter table coverage_findings enable row level security");
    expect(sql).toContain("using (auth.uid() = user_id)");
    expect(sql).toContain("with check (auth.uid() = user_id)");
  });

  it("stores timestamps, stale state, and report versions", () => {
    expect(sql).toContain("report_version integer");
    expect(sql).toContain("stale boolean");
    expect(sql).toContain("created_at timestamptz");
    expect(sql).toContain("updated_at timestamptz");
  });
});

describe("Live verification support migrations", () => {
  it("creates profiles automatically for auth users", () => {
    const sql = readFileSync("supabase/migrations/000007_profile_on_signup.sql", "utf8");
    expect(sql).toContain("create or replace function public.handle_new_auth_user()");
    expect(sql).toContain("after insert on auth.users");
  });

  it("allows extracted text in the documents storage bucket", () => {
    const sql = readFileSync(
      "supabase/migrations/000008_allow_extracted_text_storage.sql",
      "utf8",
    );
    expect(sql).toContain("text/plain");
  });
});

describe("M9 active recall migration", () => {
  const sql = readFileSync("supabase/migrations/000009_active_recall.sql", "utf8");

  it("creates recall sessions and attempts", () => {
    expect(sql).toContain("create table recall_sessions");
    expect(sql).toContain("create table recall_attempts");
  });

  it("stores question and answer evidence", () => {
    expect(sql).toContain("missing_points jsonb");
    expect(sql).toContain("source_ref jsonb");
    expect(sql).toContain("attempt_number integer");
  });

  it("enables RLS for recall ownership", () => {
    expect(sql).toContain("alter table recall_sessions enable row level security");
    expect(sql).toContain("alter table recall_attempts enable row level security");
    expect(sql).toContain("using (auth.uid() = user_id)");
  });
});

describe("M10 progress migration", () => {
  const sql = readFileSync(
    "supabase/migrations/000010_progress_learning_activity.sql",
    "utf8",
  );

  it("creates progress and activity tables", () => {
    expect(sql).toContain("create table learning_activity");
    expect(sql).toContain("create table chapter_progress");
  });

  it("stores bounded progress metrics", () => {
    expect(sql).toContain("coverage_percent integer");
    expect(sql).toContain("recall_average real");
    expect(sql).toContain("needs-revision");
  });

  it("enables RLS for progress ownership", () => {
    expect(sql).toContain("alter table learning_activity enable row level security");
    expect(sql).toContain("alter table chapter_progress enable row level security");
    expect(sql).toContain("using (auth.uid() = user_id)");
  });
});

describe("Cross-table RLS hardening migration", () => {
  const sql = readFileSync(
    "supabase/migrations/000011_cross_table_rls_hardening.sql",
    "utf8",
  );

  it("checks workspace ownership for documents", () => {
    expect(sql).toContain("where workspaces.id = documents.workspace_id");
  });

  it("checks document ownership for processing and educational data", () => {
    expect(sql).toContain("where documents.id = processing_jobs.document_id");
    expect(sql).toContain("where documents.id = document_concepts.document_id");
  });

  it("checks parent ownership for diagrams, reports, recalls, and activity", () => {
    expect(sql).toContain("where diagrams.id = diagram_versions.diagram_id");
    expect(sql).toContain("where coverage_reports.id = coverage_findings.report_id");
    expect(sql).toContain("where recall_sessions.id = recall_attempts.session_id");
    expect(sql).toContain("where documents.id = learning_activity.document_id");
  });
});

describe("Local auth email testing configuration", () => {
  const sql = readFileSync("supabase/config.toml", "utf8");

  it("enables local Inbucket mail capture", () => {
    expect(sql).toContain("[inbucket]");
    expect(sql).toContain("enabled = true");
  });

  it("keeps hosted confirmation behavior configurable", () => {
    expect(sql).toContain("[auth.email]");
    expect(sql).toContain("enable_confirmations = true");
  });
});

describe("Admin role and privilege escalation guard migration", () => {
  const sql = readFileSync(
    "supabase/migrations/000012_admin_role_and_quotas.sql",
    "utf8",
  );

  it("adds constrained role column defaulting to student", () => {
    expect(sql).toContain("add column if not exists role text not null default 'student'");
    expect(sql).toContain("check (role in ('student', 'admin'))");
  });

  it("blocks authenticated client role escalation via trigger", () => {
    expect(sql).toContain("prevent_client_role_escalation");
    expect(sql).toContain("before insert or update on public.profiles");
    expect(sql).toContain("Only database administrators may change account roles");
  });
});
