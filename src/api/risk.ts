import { unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  RiskEvent,
  RiskEventResolvePayload,
  RiskEventCreatePayload,
  RiskLevelCard,
  RiskOverview,
  RiskRule,
  RiskRuleCreatePayload,
  RiskRulesBulkPayload,
  RiskRuleUpdatePayload,
} from "@/types/risk";

export async function getRiskOverview(): Promise<RiskOverview> {
  return unwrap(await apiClient.get<ApiResponse<RiskOverview>>("/risk/overview"));
}

export async function listRiskLevels(): Promise<RiskLevelCard[]> {
  return unwrap(await apiClient.get<ApiResponse<RiskLevelCard[]>>("/risk/levels"));
}

export async function listRiskRules(): Promise<RiskRule[]> {
  return unwrap(await apiClient.get<ApiResponse<RiskRule[]>>("/risk/rules"));
}

export async function createRiskRule(payload: RiskRuleCreatePayload): Promise<RiskRule> {
  return unwrap(await apiClient.post<ApiResponse<RiskRule>>("/risk/rules", payload));
}

export async function bulkUpdateRiskRules(payload: RiskRulesBulkPayload): Promise<RiskRule[]> {
  return unwrap(await apiClient.put<ApiResponse<RiskRule[]>>("/risk/rules/bulk", payload));
}

export async function updateRiskRule(ruleId: number, payload: RiskRuleUpdatePayload): Promise<RiskRule> {
  return unwrap(await apiClient.put<ApiResponse<RiskRule>>(`/risk/rules/${ruleId}`, payload));
}

export async function listRiskEvents(): Promise<RiskEvent[]> {
  return unwrap(await apiClient.get<ApiResponse<RiskEvent[]>>("/risk/events"));
}

export async function createRiskEvent(payload: RiskEventCreatePayload): Promise<RiskEvent> {
  return unwrap(await apiClient.post<ApiResponse<RiskEvent>>("/risk/events", payload));
}

export async function resolveRiskEvent(id: number, payload: RiskEventResolvePayload): Promise<RiskEvent> {
  return unwrap(await apiClient.put<ApiResponse<RiskEvent>>(`/risk/events/${id}/resolution`, payload));
}
