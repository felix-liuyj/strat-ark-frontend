import { expectOk, unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { BotRunMode } from "@/types/bots";
import type { ApiResponse } from "@/types/api";
import type {
  CancelOrderPayload,
  OpenOrder,
  TradeOverview,
  Position,
  Trade,
  TradeExport,
  TradeListFilters,
  TradeStats,
} from "@/types/trades";

export async function listTrades(filters: TradeListFilters = {}): Promise<Trade[]> {
  return unwrap(
    await apiClient.get<ApiResponse<Trade[]>>("/trades", {
      query: { query: filters.query, status_filter: filters.statusFilter, bots: filters.bots },
    }),
  );
}

export async function getTradeStats(): Promise<TradeStats> {
  return unwrap(await apiClient.get<ApiResponse<TradeStats>>("/trades/stats"));
}

export async function getTradeOverview(mode: BotRunMode): Promise<TradeOverview> {
  return unwrap(await apiClient.get<ApiResponse<TradeOverview>>("/trades/overview", { query: { run_mode: mode } }));
}

export async function exportTrades(mode: BotRunMode): Promise<TradeExport> {
  return unwrap(await apiClient.get<ApiResponse<TradeExport>>("/trades/export", { query: { run_mode: mode } }));
}

export async function listPositions(): Promise<Position[]> {
  return unwrap(await apiClient.get<ApiResponse<Position[]>>("/positions"));
}

export async function listOpenOrders(): Promise<OpenOrder[]> {
  return unwrap(await apiClient.get<ApiResponse<OpenOrder[]>>("/orders"));
}

export async function cancelOrder(orderRef: string, payload: CancelOrderPayload): Promise<void> {
  expectOk(await apiClient.post<ApiResponse<null>>(`/orders/${orderRef}/cancel`, payload));
}
