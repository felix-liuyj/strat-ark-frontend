import { unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  AgentReport,
  AgentReportSummary,
  AgentReportType,
  BacktestReviewPayload,
  MarketAnalysisPayload,
  SignalReviewPayload,
} from "@/types/ai";

export async function runMarketAnalysis(payload: MarketAnalysisPayload): Promise<AgentReport> {
  return unwrap(await apiClient.post<ApiResponse<AgentReport>>("/ai/market-analysis", payload, { signal: AbortSignal.timeout(90000) }));
}

export async function runSignalReview(payload: SignalReviewPayload): Promise<AgentReport> {
  return unwrap(await apiClient.post<ApiResponse<AgentReport>>("/ai/signal-review", payload, { signal: AbortSignal.timeout(90000) }));
}

export async function runBacktestReview(payload: BacktestReviewPayload): Promise<AgentReport> {
  return unwrap(await apiClient.post<ApiResponse<AgentReport>>("/ai/backtest-review", payload, { signal: AbortSignal.timeout(90000) }));
}

export async function listReports(reportType?: AgentReportType): Promise<AgentReportSummary[]> {
  return unwrap(
    await apiClient.get<ApiResponse<AgentReportSummary[]>>("/ai/reports", { query: { report_type: reportType } }),
  );
}

export async function getReport(reportId: number): Promise<AgentReport> {
  return unwrap(await apiClient.get<ApiResponse<AgentReport>>(`/ai/reports/${reportId}`));
}
