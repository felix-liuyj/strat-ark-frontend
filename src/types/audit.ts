/** 审计域契约类型（管理员），对齐 responses/audit.py 与 forms/audit.py。 */
import type { Pagination } from "@/types/api";

export type AuditActorType = "admin" | "system" | "user";
export type AuditCategory =
  | "auth"
  | "bot"
  | "strategy"
  | "signal"
  | "risk"
  | "engine"
  | "exchange"
  | "subscription"
  | "settings"
  | "system";
export type AuditStatus = "success" | "failed";

export interface AuditEntry {
  id: number;
  actor: string;
  actorId: string | null;
  actorType: string;
  action: string;
  category: string;
  resource: string;
  resourceId: string | null;
  message: string;
  details: Record<string, unknown>;
  status: string;
  errorMessage: string | null;
  endpoint: string | null;
  method: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  prevSignature: string | null;
  signature: string | null;
  createdAt: string;
}

export type AuditList = Pagination<AuditEntry>;

export interface AuditKpi {
  total: number;
  successCount: number;
  blockedCount: number;
  adminCount: number;
  systemCount: number;
  categoryCounts: Record<string, number>;
}

export interface AuditChainVerify {
  valid: boolean;
  checked: number;
  brokenAtId: number | null;
  message: string;
}

export interface AuditExport {
  exported: number;
  format: string;
  items: AuditEntry[];
}

export interface AuditListFilters {
  category?: AuditCategory;
  role?: AuditActorType;
  startTime?: string;
  endTime?: string;
  pageNo?: number;
  pageSize?: number;
}

export interface AuditExportPayload {
  category?: AuditCategory | null;
  role?: AuditActorType | null;
  startTime?: string | null;
  endTime?: string | null;
}
