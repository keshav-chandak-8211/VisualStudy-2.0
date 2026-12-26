// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import { checkUsageQuota, STUDENT_USAGE_LIMITS } from "@/lib/auth/usage-limits";
import { MAX_FILE_SIZE_BYTES, validateUploadFile } from "@/lib/pdf/validate";

const mockGetUser = vi.fn();
const mockFrom = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createServerSupabaseClient: vi.fn(async () => ({
    auth: {
      getUser: mockGetUser,
    },
    from: mockFrom,
  })),
}));

const mockListWorkspaces = vi.fn();
const mockCreateWorkspace = vi.fn();
const mockGetWorkspace = vi.fn();
vi.mock("@/lib/db/workspaces", () => ({
  listWorkspaces: (...args: unknown[]) => mockListWorkspaces(...args),
  createWorkspace: (...args: unknown[]) => mockCreateWorkspace(...args),
  getWorkspace: (...args: unknown[]) => mockGetWorkspace(...args),
}));

const mockListDocuments = vi.fn();
vi.mock("@/lib/db/documents", () => ({
  listDocuments: (...args: unknown[]) => mockListDocuments(...args),
}));

const mockProcessDocument = vi.fn();
vi.mock("@/lib/pdf/pipeline", () => ({
  processDocument: (...args: unknown[]) => mockProcessDocument(...args),
}));

vi.mock("@/lib/db/learning-activity", () => ({
  recordLearningActivity: vi.fn(async () => ({ data: null, error: null })),
}));

import { getCurrentUserRole, isAdmin, requireAdmin } from "@/lib/supabase/auth";
import { POST as createWorkspaceRoute } from "@/app/api/workspaces/route";
import { POST as uploadDocumentRoute } from "@/app/api/documents/upload/route";

describe("Admin role and usage quota enforcement", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("enforces student usage limits and allows unlimited usage for admin", () => {
    const studentAtLimit = checkUsageQuota({
      role: "student",
      resource: "workspaces",
      currentUsage: STUDENT_USAGE_LIMITS.workspaces,
    });
    expect(studentAtLimit.allowed).toBe(false);
    expect(studentAtLimit.isUnlimited).toBe(false);
    expect(studentAtLimit.limit).toBe(STUDENT_USAGE_LIMITS.workspaces);

    const adminAboveLimit = checkUsageQuota({
      role: "admin",
      resource: "workspaces",
      currentUsage: STUDENT_USAGE_LIMITS.workspaces + 500,
    });
    expect(adminAboveLimit.allowed).toBe(true);
    expect(adminAboveLimit.isUnlimited).toBe(true);
    expect(adminAboveLimit.limit).toBeNull();
    expect(adminAboveLimit.remaining).toBeNull();
  });

  it("allows admin upload size bypass while preserving student 100 MB limit and PDF check", () => {
    const oversizedPdf = {
      name: "large-textbook.pdf",
      size: MAX_FILE_SIZE_BYTES + 1024,
      type: "application/pdf",
    } as File;

    expect(validateUploadFile(oversizedPdf).valid).toBe(false);
    expect(validateUploadFile(oversizedPdf, { bypassSizeLimit: true }).valid).toBe(true);

    const nonPdf = {
      name: "script.exe",
      size: 1024,
      type: "application/octet-stream",
    } as File;
    expect(validateUploadFile(nonPdf, { bypassSizeLimit: true }).valid).toBe(false);
  });

  it("never trusts user_metadata for admin role and resolves role from profiles/app_metadata", async () => {
    mockGetUser.mockResolvedValue({
      data: {
        user: {
          id: "user-1",
          app_metadata: {},
          user_metadata: { role: "admin" },
        },
      },
      error: null,
    });
    mockFrom.mockReturnValue({
      select: () => ({
        eq: () => ({
          single: async () => ({ data: { role: "student" }, error: null }),
        }),
      }),
    });

    expect(await getCurrentUserRole()).toBe("student");
    expect(await isAdmin()).toBe(false);
    expect(await requireAdmin()).toBeNull();

    mockFrom.mockReturnValue({
      select: () => ({
        eq: () => ({
          single: async () => ({ data: { role: "admin" }, error: null }),
        }),
      }),
    });

    expect(await getCurrentUserRole()).toBe("admin");
    expect(await isAdmin()).toBe(true);
    expect((await requireAdmin())?.id).toBe("user-1");
  });

  it("blocks student workspace creation at quota and allows admin bypass", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1", app_metadata: {} } },
      error: null,
    });
    mockListWorkspaces.mockResolvedValue({
      data: Array.from({ length: STUDENT_USAGE_LIMITS.workspaces }, (_, i) => ({ id: `ws-${i}` })),
      error: null,
    });
    mockCreateWorkspace.mockResolvedValue({
      data: { id: "ws-new", title: "Extra Workspace" },
      error: null,
    });

    // Student blocked at limit
    mockFrom.mockReturnValue({
      select: () => ({
        eq: () => ({
          single: async () => ({ data: { role: "student" }, error: null }),
        }),
      }),
    });
    const studentRes = await createWorkspaceRoute(
      new Request("http://localhost/api/workspaces", {
        method: "POST",
        body: JSON.stringify({ title: "Extra Workspace" }),
      }),
    );
    expect(studentRes.status).toBe(403);
    expect(mockCreateWorkspace).not.toHaveBeenCalled();

    // Admin bypasses limit
    mockFrom.mockReturnValue({
      select: () => ({
        eq: () => ({
          single: async () => ({ data: { role: "admin" }, error: null }),
        }),
      }),
    });
    const adminRes = await createWorkspaceRoute(
      new Request("http://localhost/api/workspaces", {
        method: "POST",
        body: JSON.stringify({ title: "Extra Workspace" }),
      }),
    );
    expect(adminRes.status).toBe(201);
    expect(mockCreateWorkspace).toHaveBeenCalledTimes(1);
  });

  it("blocks student document upload at quota and allows admin bypass", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-1", app_metadata: {} } },
      error: null,
    });
    mockGetWorkspace.mockResolvedValue({ data: { id: "ws-1" }, error: null });
    mockListDocuments.mockResolvedValue({
      data: Array.from({ length: STUDENT_USAGE_LIMITS.documents }, (_, i) => ({ id: `doc-${i}` })),
      error: null,
    });
    mockProcessDocument.mockResolvedValue({ success: true, documentId: "doc-new" });

    const makeUploadRequest = () => {
      const formData = new FormData();
      formData.append("file", new File(["%PDF-1.4"], "notes.pdf", { type: "application/pdf" }));
      formData.append("workspaceId", "ws-1");
      formData.append("title", "Notes");
      return new Request("http://localhost/api/documents/upload", {
        method: "POST",
        body: formData,
      });
    };

    // Student blocked at document limit
    mockFrom.mockReturnValue({
      select: () => ({
        eq: () => ({
          single: async () => ({ data: { role: "student" }, error: null }),
        }),
      }),
    });
    const studentRes = await uploadDocumentRoute(makeUploadRequest());
    expect(studentRes.status).toBe(403);
    expect(mockProcessDocument).not.toHaveBeenCalled();

    // Admin bypasses document limit and size limit
    mockFrom.mockReturnValue({
      select: () => ({
        eq: () => ({
          single: async () => ({ data: { role: "admin" }, error: null }),
        }),
      }),
    });
    const adminRes = await uploadDocumentRoute(makeUploadRequest());
    expect(adminRes.status).toBe(200);
    expect(mockProcessDocument).toHaveBeenCalledWith(
      expect.objectContaining({ bypassSizeLimit: true }),
    );
  });
});
