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
  openPrice: number;
  currentPrice: number;
  quantity: number;
  positionValue: number;
  unrealizedPnl: number;
  unrealizedPnlPct: number;
}

export interface OpenOrder {
  orderRef: string;
  symbol: string;
  side: TradeSide;
  botName: string;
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
  profitFactor: number;
  netPnl: number;
  netPnlPct: number;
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
  reason?: string | null;
}
