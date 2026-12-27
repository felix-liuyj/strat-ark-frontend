import type { BotRunMode } from "@/types/bots";

/** 交易域契约类型，对齐 responses/trade.py 与 forms/trade.py。 */

export type TradeSide = "long" | "short";
export type TradeStatus = "open" | "closed";
export type TradeStatusFilter = "all" | "open" | "closed" | "profit" | "loss";
export type OrderType = "market" | "limit" | "stop";
export type OrderStatus = "pending" | "partial" | "filled" | "canceled";

export interface Trade {
  tradeRef: string;
  openedAt: string;
  symbol: string;
  side: TradeSide;
  botName: string;
  runMode: BotRunMode;
  openPrice: number;
  closePrice: number | null;
  quantity: number;
  pnl: number;
  pnlPct: number;
  duration: string;
  status: TradeStatus;
}

export interface Position {
  positionRef: string;
  symbol: string;
  side: TradeSide;
  botName: string;
  runMode: BotRunMode;
  openPrice: number;
  currentPrice: number;
  quantity: number;
  positionValue: number;
  unrealizedPnl: number;
  unrealizedPnlPct: number;
}

export interface OpenOrder {
  orderRef: string;
  cancelable: boolean;
  action: "buy" | "sell" | "stoploss";
  symbol: string;
  side: TradeSide;
  botName: string;
  runMode: BotRunMode;
  orderType: OrderType;
  status: OrderStatus;
  price: number;
  quantity: number;
  filledPct: number;
  createdAt: string;
}

export interface TradeStats {
  totalTrades: number;
  winCount: number;
  lossCount: number;
  winRate: number;
  profitFactor: number | null;
  netPnl: number;
  netPnlPct: number | null;
  window: string;
}

export interface TradeExport {
  filename: string;
  contentType: string;
  csv: string;
}

export interface TradeListFilters {
  query?: string;
  statusFilter?: TradeStatusFilter;
  bots?: string;
}

export interface CancelOrderPayload {
  confirmed: boolean;
  totpCode?: string;
  reason?: string | null;
}

export interface TradeOverview {
  trades: Trade[];
  orders: OpenOrder[];
  stats: TradeStats;
  requiresTotp: boolean;
}
