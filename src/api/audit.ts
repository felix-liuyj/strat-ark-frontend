import { unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  AuditChainVerify,
  AuditEntry,
  AuditExport,
  AuditExportPayload,
  AuditKpi,
  AuditList,
  AuditListFilters,
} from "@/types/audit";

export async function listAuditLogs(filters: AuditListFilters = {}): Promise<AuditList> {
  return unwrap(
    await apiClient.get<ApiResponse<AuditList>>("/audit-logs", {
      query: {
        category: filters.category,
        role: filters.role,
        start_time: filters.startTime,
        end_time: filters.endTime,
        page_no: filters.pageNo,
        page_size: filters.pageSize,
      },
    }),
  );
}

export async function getAuditKpi(): Promise<AuditKpi> {
  return unwrap(await apiClient.get<ApiResponse<AuditKpi>>("/audit-logs/kpi"));
}

export async function verifyAuditChain(): Promise<AuditChainVerify> {
  return unwrap(await apiClient.get<ApiResponse<AuditChainVerify>>("/audit-logs/verify-chain"));
}

export async function exportAuditLogs(payload: AuditExportPayload): Promise<AuditExport> {
  return unwrap(await apiClient.post<ApiResponse<AuditExport>>("/audit-logs/export", payload));
}

export async function getAuditEntry(entryId: number): Promise<AuditEntry> {
  return unwrap(await apiClient.get<ApiResponse<AuditEntry>>(`/audit-logs/${entryId}`));
}
