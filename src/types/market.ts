/** 行情域契约类型，对齐 responses/market.py。 */

export type MarketTypeFilter = "spot" | "futures" | "all";

/** K 线周期（对齐后端 VALID_CANDLE_INTERVALS）。 */
export type CandleTimeframe = "1m" | "15m" | "1h" | "4h" | "1d";

export interface WatchlistSymbol {
  symbol: string;
  marketType: "spot" | "futures";
}

export interface MarketTicker {
  high24h?: number | null;
  low24h?: number | null;
  symbol: string;
  base: string;
  quote: string;
  price: number;
  changePct: number;
  volume: number;
  signal: string;
  signalTone: string;
  marketType: "spot" | "futures";
  /** 7D 日线收盘走势（行情列表/自选填充，其余场景为空数组）。 */
  spark: number[];
}

export interface MarketOverview {
  totalMarketCap: string;
  totalMarketCapChangePct: number;
  volume24h: string;
  volume24hChangePct: number;
  btcDominance: number;
  btcDominanceChangePct: number;
  fearGreed: number;
  fearGreedLabel: string;
}

export interface TopMovers {
  gainers: MarketTicker[];
  losers: MarketTicker[];
}

export interface HeatmapCell {
  symbol: string;
  changePct: number;
}

export interface Candle {
  ts: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface OrderBookLevel {
  price: number;
  amount: number;
  total: number;
}

export interface OrderBook {
  asks: OrderBookLevel[];
  bids: OrderBookLevel[];
  midPrice: number;
  bidRatio: number;
}

export interface TradeTick {
  price: number;
  amount: number;
  ts: number;
  isBuy: boolean;
}

export interface TickerAiSnapshot {
  rating: string;
  confidence: number;
  trend: string;
  entryLow: number;
  entryHigh: number;
  stopLoss: number;
  takeProfit: number[];
  generatedAt: string;
}

export interface MarketDetail {
  ticker: MarketTicker;
  candles: Candle[];
  orderBook: OrderBook;
  tape: TradeTick[];
  aiSnapshot: TickerAiSnapshot | null;
}
