import { describe, expect, it } from "vitest";
import { validateUploadFile, MAX_FILE_SIZE_BYTES } from "@/lib/pdf/validate";

describe("validateUploadFile", () => {
  it("accepts a valid PDF under the size limit", () => {
    const file = new File(["dummy pdf content"], "document.pdf", {
      type: "application/pdf",
    });
    const result = validateUploadFile(file);
    expect(result.valid).toBe(true);
    expect(result.file).toBeDefined();
    expect(result.error).toBeUndefined();
  });

  it("rejects non-PDF MIME types", () => {
    const file = new File(["text"], "notes.txt", { type: "text/plain" });
    const result = validateUploadFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Only PDF files are supported");
  });

  it("rejects empty files", () => {
    const file = new File([], "empty.pdf", { type: "application/pdf" });
    const result = validateUploadFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("empty");
  });

  it("rejects files without a name", () => {
    const file = new File(["x"], "", { type: "application/pdf" });
    const result = validateUploadFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("name");
  });

  it("exposes the 100 MB size limit constant", () => {
    expect(MAX_FILE_SIZE_BYTES).toBe(104857600);
  });
});
