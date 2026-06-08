/** 行情域契约类型，对齐 responses/market.py。 */

export type MarketTypeFilter = "spot" | "futures" | "all";

export interface MarketTicker {
  symbol: string;
  base: string;
  quote: string;
  price: number;
  changePct: number;
  volume: number;
  signal: string;
  signalTone: string;
  marketType: string;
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
  aiSnapshot: TickerAiSnapshot;
}
