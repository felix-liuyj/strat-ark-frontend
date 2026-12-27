import { expectOk, unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  CandleTimeframe,
  HeatmapCell,
  MarketDetail,
  MarketOverview,
  MarketTicker,
  MarketTypeFilter,
  TopMovers,
  WatchlistSymbol,
} from "@/types/market";

const NO_AUTH = { skipAuth: true } as const;

export async function getMarketOverview(): Promise<MarketOverview> {
  return unwrap(await apiClient.get<ApiResponse<MarketOverview>>("/market/overview", NO_AUTH));
}

export async function listTickers(marketType?: MarketTypeFilter): Promise<MarketTicker[]> {
  return unwrap(
    await apiClient.get<ApiResponse<MarketTicker[]>>("/market/tickers", { ...NO_AUTH, query: { market_type: marketType } }),
  );
}

export async function getTopMovers(limit = 3): Promise<TopMovers> {
  return unwrap(await apiClient.get<ApiResponse<TopMovers>>("/market/movers", { ...NO_AUTH, query: { limit } }));
}

export async function getHeatmap(): Promise<HeatmapCell[]> {
  return unwrap(await apiClient.get<ApiResponse<HeatmapCell[]>>("/market/heatmap", NO_AUTH));
}

// 只缓存公开行情。清空后，之前的请求不能再写回缓存。
const details = new Map<string, { data: MarketDetail; expiry: number }>();
const pending = new Map<string, Promise<MarketDetail>>();

export function clearMarketCache(): void {
  details.clear();
  pending.clear();
}

export async function getMarketDetail(symbol: string, timeframe?: CandleTimeframe, marketType = "spot"): Promise<MarketDetail> {
  const key = JSON.stringify([marketType, symbol, timeframe]);
  const entry = details.get(key);
  if (entry && entry.expiry > Date.now()) return entry.data;
  const inflight = pending.get(key);
  if (inflight) return inflight;
  const request = apiClient.get<ApiResponse<MarketDetail>>(`/market/tickers/${encodeURIComponent(symbol)}`, {
    ...NO_AUTH, query: { timeframe, market_type: marketType },
  }).then(unwrap);
  pending.set(key, request);
  try {
    const data = await request;
    if (pending.get(key) === request) {
      details.delete(key);
      if (details.size >= 32) details.delete(details.keys().next().value!);
      details.set(key, { data, expiry: Date.now() + 10000 });
    }
    return data;
  } finally {
    if (pending.get(key) === request) pending.delete(key);
  }
}

export async function watchlistSymbols(): Promise<WatchlistSymbol[]> {
  return unwrap(await apiClient.get<ApiResponse<WatchlistSymbol[]>>("/market/watchlist/symbols"));
}

export async function getWatchlist(): Promise<MarketTicker[]> {
  return unwrap(await apiClient.get<ApiResponse<MarketTicker[]>>("/market/watchlist"));
}

export async function addWatchlist(symbol: string, marketType = "spot"): Promise<void> {
  expectOk(await apiClient.post<ApiResponse<null>>("/market/watchlist", { symbol, marketType }));
}

export async function removeWatchlist(symbol: string, marketType = "spot"): Promise<void> {
  expectOk(await apiClient.delete<ApiResponse<null>>(`/market/watchlist/${encodeURIComponent(symbol)}`, { query: { market_type: marketType } }));
}
