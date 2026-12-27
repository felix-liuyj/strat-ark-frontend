import { unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  StrategyBacktestSubmit,
  StrategyCreatePayload,
  StrategyDetail,
  StrategyImportPayload,
  StrategyListItem,
  StrategyUpdatePayload,
  StrategyVersion,
} from "@/types/strategy";

export async function listStrategies(): Promise<StrategyListItem[]> {
  return unwrap(await apiClient.get<ApiResponse<StrategyListItem[]>>("/strategies"));
}

export async function createStrategy(payload: StrategyCreatePayload): Promise<StrategyDetail> {
  return unwrap(await apiClient.post<ApiResponse<StrategyDetail>>("/strategies", payload));
}

export async function importStrategy(payload: StrategyImportPayload): Promise<StrategyDetail> {
  return unwrap(await apiClient.post<ApiResponse<StrategyDetail>>("/strategies/import", payload));
}

export async function getStrategy(strategyId: number): Promise<StrategyDetail> {
  return unwrap(await apiClient.get<ApiResponse<StrategyDetail>>(`/strategies/${strategyId}`));
}

export async function listStrategyVersions(strategyId: number): Promise<StrategyVersion[]> {
  return unwrap(await apiClient.get<ApiResponse<StrategyVersion[]>>(`/strategies/${strategyId}/versions`));
}

export async function updateStrategy(strategyId: number, payload: StrategyUpdatePayload): Promise<StrategyDetail> {
  return unwrap(await apiClient.put<ApiResponse<StrategyDetail>>(`/strategies/${strategyId}`, payload));
}

export async function submitStrategyBacktest(strategyId: number): Promise<StrategyBacktestSubmit> {
  return unwrap(await apiClient.post<ApiResponse<StrategyBacktestSubmit>>(`/strategies/${strategyId}/backtest`, undefined, { signal: AbortSignal.timeout(240000) }));
}
