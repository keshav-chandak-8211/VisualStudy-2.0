import { getCurrentUserRole } from "@/lib/supabase/auth";
import { MAX_FILE_SIZE_BYTES } from "@/lib/pdf/validate";
import type { UserRole } from "@/types/database";

/**
 * Standard usage quotas enforced for normal student accounts.
 * Admin/owner accounts bypass all limits and quotas.
 */
export const STUDENT_USAGE_LIMITS = {
  workspaces: 5,
  documents: 20,
  recall_sessions_daily: 20,
  file_size_bytes: MAX_FILE_SIZE_BYTES,
} as const;

export type QuotaResource = keyof typeof STUDENT_USAGE_LIMITS;

export interface UsageQuotaResult {
  allowed: boolean;
  isUnlimited: boolean;
  role: UserRole;
  limit: number | null;
  remaining: number | null;
  reason?: string;
}

const RESOURCE_LABELS: Record<QuotaResource, string> = {
  workspaces: "workspaces",
  documents: "uploaded documents",
  recall_sessions_daily: "daily active recall sessions",
  file_size_bytes: "PDF file size (bytes)",
};

/**
 * Evaluates a usage quota for the given server-verified role.
 * Admin accounts always bypass all student limits and plan restrictions.
 */
export function checkUsageQuota({
  role,
  resource,
  currentUsage,
}: {
  role: UserRole;
  resource: QuotaResource;
  currentUsage: number;
}): UsageQuotaResult {
  if (role === "admin") {
    return {
      allowed: true,
      isUnlimited: true,
      role: "admin",
      limit: null,
      remaining: null,
    };
  }

  const limit = STUDENT_USAGE_LIMITS[resource];
  const isSizeCheck = resource === "file_size_bytes";
  const allowed = isSizeCheck ? currentUsage <= limit : currentUsage < limit;
  const remaining = Math.max(0, limit - currentUsage);

  if (!allowed) {
    return {
      allowed: false,
      isUnlimited: false,
      role: "student",
      limit,
      remaining: 0,
      reason: `Student plan limit reached for ${RESOURCE_LABELS[resource]} (${limit}).`,
    };
  }

  return {
    allowed: true,
    isUnlimited: false,
    role: "student",
    limit,
    remaining,
  };
}

/**
 * Server-side quota enforcement helper.
 * Resolves the authenticated user's role on the server (never from client input).
 */
export async function enforceServerUsageQuota(
  resource: QuotaResource,
  currentUsage: number,
): Promise<UsageQuotaResult> {
  const role = await getCurrentUserRole();
  return checkUsageQuota({ role, resource, currentUsage });
}
