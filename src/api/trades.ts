import { expectOk, unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  OpenOrder,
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

export async function exportTrades(): Promise<TradeExport> {
  return unwrap(await apiClient.get<ApiResponse<TradeExport>>("/trades/export"));
}

export async function listPositions(): Promise<Position[]> {
  return unwrap(await apiClient.get<ApiResponse<Position[]>>("/positions"));
}

export async function listOpenOrders(): Promise<OpenOrder[]> {
  return unwrap(await apiClient.get<ApiResponse<OpenOrder[]>>("/orders"));
}

export async function cancelOrder(orderRef: string, reason?: string | null): Promise<void> {
  expectOk(await apiClient.post<ApiResponse<null>>(`/orders/${orderRef}/cancel`, { reason }));
}
