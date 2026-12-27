import { unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type { BacktestCreatePayload, BacktestDetail, BacktestTask } from "@/types/backtest";

export async function createBacktest(payload: BacktestCreatePayload): Promise<BacktestDetail> {
  return unwrap(await apiClient.post<ApiResponse<BacktestDetail>>("/backtests", payload, { signal: AbortSignal.timeout(240000) }));
}

export async function listBacktests(): Promise<BacktestTask[]> {
  return unwrap(await apiClient.get<ApiResponse<BacktestTask[]>>("/backtests"));
}

export async function getBacktest(taskId: number): Promise<BacktestDetail> {
  return unwrap(await apiClient.get<ApiResponse<BacktestDetail>>(`/backtests/${taskId}`));
}

export async function runBacktestAiReview(taskId: number): Promise<BacktestDetail> {
  return unwrap(await apiClient.post<ApiResponse<BacktestDetail>>(`/backtests/${taskId}/ai-review`, undefined, { signal: AbortSignal.timeout(90000) }));
}
