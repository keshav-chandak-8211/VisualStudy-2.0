// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const migrationSql = readFileSync("supabase/migrations/000002_storage_bucket.sql", "utf8");

describe("Storage bucket migration", () => {
  it("creates the private documents bucket", () => {
    expect(migrationSql).toContain("insert into storage.buckets");
    expect(migrationSql).toContain("'documents'");
    expect(migrationSql).toContain("false"); // public = false (private bucket)
  });

  it("uses Supabase-managed RLS on storage.objects", () => {
    expect(migrationSql).not.toContain("alter table storage.objects enable row level security");
    expect(migrationSql).toContain("on storage.objects");
  });

  it("defines RLS policies for upload, select, update, delete", () => {
    expect(migrationSql).toContain("documents_storage_upload");
    expect(migrationSql).toContain("documents_storage_select");
    expect(migrationSql).toContain("documents_storage_update");
    expect(migrationSql).toContain("documents_storage_delete");
  });

  it("enforces user ownership via auth.uid() folder prefix", () => {
    expect(migrationSql).toContain("auth.uid()");
    expect(migrationSql).toContain("storage.foldername(name)");
  });

  it("limits file size to 100 MB", () => {
    expect(migrationSql).toContain("104857600");
  });

  it("allows extracted text artifacts in the private bucket", () => {
    const migrationSql = readFileSync(
      "supabase/migrations/000008_allow_extracted_text_storage.sql",
      "utf8",
    );
    expect(migrationSql).toContain("text/plain");
  });
});
