"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, LoadingState } from "@/components/ui/state-view";

export default function UploadPDF() {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [workspaceId, setWorkspaceId] = useState<string | null>(null);
  const [workspaceLoading, setWorkspaceLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function ensureWorkspace() {
      try {
        const listResponse = await fetch("/api/workspaces");
        const listJson = await listResponse.json();
        if (!listResponse.ok) throw new Error(listJson.error ?? "Could not load workspaces.");
        const existing = listJson.workspaces?.[0];
        if (existing) {
          if (!cancelled) setWorkspaceId(existing.id);
          return;
        }
        const createResponse = await fetch("/api/workspaces", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: "Class 10 Science",
            subject: "CBSE Science",
            description: "NCERT and chapter-wise study material",
          }),
        });
        const createJson = await createResponse.json();
        if (!createResponse.ok) throw new Error(createJson.error ?? "Could not create workspace.");
        if (!cancelled) setWorkspaceId(createJson.workspace.id);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not prepare workspace.");
      } finally {
        if (!cancelled) setWorkspaceLoading(false);
      }
    }
    void ensureWorkspace();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!workspaceId) {
      setError("A workspace is required before uploading.");
      return;
    }

    setIsUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("workspaceId", workspaceId);
    formData.append("title", file.name.replace(/\.pdf$/i, ""));

    try {
      const response = await fetch("/api/documents/upload", {
        method: "POST",
        body: formData,
      });

      const rawBody = await response.text();
      let json: { success?: boolean; error?: string; documentId?: string } = {};
      try {
        json = rawBody ? JSON.parse(rawBody) : {};
      } catch {
        throw new Error(
          `Upload failed (HTTP ${response.status}). The server returned an unexpected response; please try again.`
        );
      }

      if (!response.ok || !json.success) {
        setError(json.error ?? "Upload failed.");
        setIsUploading(false);
        return;
      }

      setDocumentId(json.documentId ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
      setIsUploading(false);
    } finally {
      if (!documentId) setIsUploading(false);
    }
  };

  if (documentId) {
    return (
      <div className="flex flex-col items-center justify-center rounded-md border border-[var(--vs-border)] bg-[var(--vs-surface)] p-8 text-center">
        <span aria-hidden="true" className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--vs-success-bg)] text-xs font-bold text-[var(--vs-success-text)]">
          ✓
        </span>
        <h3 className="text-sm font-semibold">Upload complete</h3>
        <p className="mt-1 max-w-sm text-xs text-[var(--vs-text-muted)]">
          Your PDF has been uploaded and processing has started.
        </p>
      </div>
    );
  }

  if (workspaceLoading) {
    return <LoadingState title="Preparing workspace" description="Loading your CBSE Science workspace..." />;
  }

  return (
    <div className="space-y-4">
      <form onSubmit={(e) => e.preventDefault()}>
        <label className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-[var(--vs-text-muted)]">
            PDF file
          </span>
          <input
            type="file"
            accept=".pdf"
            onChange={handleUpload}
            disabled={isUploading}
            className="block w-full text-sm text-[var(--vs-text)] file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-[var(--vs-accent-soft)] file:text-[var(--vs-accent)] hover:file:bg-[var(--vs-accent)]"
          />
        </label>
      </form>

      {isUploading ? (
        <LoadingState title="Uploading PDF" description="Extracting text and processing pages..." />
      ) : error ? (
        <ErrorState title="Upload failed" description={error} onAction={() => setError(null)} />
      ) : (
        <EmptyState
          title="Upload a textbook PDF"
          description="Select a PDF to extract its text and begin building visual learning material."
          actionLabel="Choose PDF"
          onAction={() => {
            const input = document.querySelector('input[type="file"]');
            if (input) (input as HTMLInputElement).click();
          }}
        />
      )}

      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={isUploading || !workspaceId}>
          View Documents
        </Button>
      </div>
    </div>
  );
}
