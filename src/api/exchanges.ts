import { expectOk, unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  ExchangeAccount,
  ExchangeBalance,
  ExchangeConnectionTestPayload,
  ExchangeConnectionTestResult,
  ExchangeCreatePayload,
  ExchangePermissionDetail,
  ExchangeUpdatePayload,
} from "@/types/exchanges";

export async function listExchanges(): Promise<ExchangeAccount[]> {
  return unwrap(await apiClient.get<ApiResponse<ExchangeAccount[]>>("/exchanges"));
}

export async function createExchange(payload: ExchangeCreatePayload): Promise<ExchangeAccount> {
  return unwrap(await apiClient.post<ApiResponse<ExchangeAccount>>("/exchanges", payload));
}

export async function testExchangeCredentials(payload: ExchangeConnectionTestPayload): Promise<ExchangeConnectionTestResult> {
  return unwrap(await apiClient.post<ApiResponse<ExchangeConnectionTestResult>>("/exchanges/test", payload));
}

export async function updateExchange(exchangeId: number, payload: ExchangeUpdatePayload): Promise<ExchangeAccount> {
  return unwrap(await apiClient.put<ApiResponse<ExchangeAccount>>(`/exchanges/${exchangeId}`, payload));
}

export async function deleteExchange(exchangeId: number): Promise<void> {
  expectOk(await apiClient.delete<ApiResponse<null>>(`/exchanges/${exchangeId}`));
}

export async function testExchangeConnection(exchangeId: number): Promise<ExchangeConnectionTestResult> {
  return unwrap(await apiClient.post<ApiResponse<ExchangeConnectionTestResult>>(`/exchanges/${exchangeId}/test`));
}

export async function syncExchangeBalance(exchangeId: number): Promise<ExchangeBalance> {
  return unwrap(await apiClient.post<ApiResponse<ExchangeBalance>>(`/exchanges/${exchangeId}/sync-balance`));
}

export async function getExchangePermissions(exchangeId: number): Promise<ExchangePermissionDetail> {
  return unwrap(await apiClient.get<ApiResponse<ExchangePermissionDetail>>(`/exchanges/${exchangeId}/permissions`));
}

export async function setDefaultExchange(exchangeId: number): Promise<ExchangeAccount> {
  return unwrap(await apiClient.post<ApiResponse<ExchangeAccount>>(`/exchanges/${exchangeId}/set-default`));
}
