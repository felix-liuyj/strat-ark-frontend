/** Trades 交易记录静态示例数据（与设计稿数组严格一致）。 */

export type TradeStatus = "open" | "closed";
export type TradeSide = "Long" | "Short";

export interface TradeRow {
  /** 时间，如 "06-06 09:42" */
  time: string;
  /** 交易对 */
  symbol: string;
  /** 方向 */
  side: TradeSide;
  /** 所属 Bot */
  bot: string;
  /** 开仓价（字符串，含千分位） */
  open: string;
  /** 平仓价（持仓中为 —） */
  close: string;
  /** 数量（字符串） */
  qty: string;
  /** 盈亏金额（数值，正负） */
  pnl: number;
  /** 盈亏百分比（数值，正负） */
  pnlPct: number;
  /** 时长文案（持仓中存 i18n key trades.holding，其余为静态时长） */
  duration: string;
  /** 状态 */
  status: TradeStatus;
}

export const TRADES: TradeRow[] = [
  { time: "06-06 09:42", symbol: "BTC/USDT", side: "Long", bot: "BTC Trend Bot", open: "67,420", close: "68,610", qty: "0.18", pnl: 214, pnlPct: 1.8, duration: "5h 12m", status: "closed" },
  { time: "06-06 10:28", symbol: "BTC/USDT", side: "Long", bot: "BTC Trend Bot", open: "68,050", close: "—", qty: "0.13", pnl: 73, pnlPct: 0.8, duration: "trades.holding", status: "open" },
  { time: "06-06 08:55", symbol: "ETH/USDT", side: "Long", bot: "ETH Mean Rev", open: "3,448", close: "3,512", qty: "3.10", pnl: 198, pnlPct: 1.9, duration: "1h 40m", status: "closed" },
  { time: "06-06 04:10", symbol: "BTC/USDT", side: "Long", bot: "BTC Trend Bot", open: "66,980", close: "67,580", qty: "0.20", pnl: 120, pnlPct: 0.9, duration: "3h 02m", status: "closed" },
  { time: "06-05 22:30", symbol: "BTC/USDT", side: "Long", bot: "BTC Trend Bot", open: "67,200", close: "66,390", qty: "0.19", pnl: -154, pnlPct: -1.2, duration: "2h 48m", status: "closed" },
  { time: "06-05 19:12", symbol: "ETH/USDT", side: "Long", bot: "ETH Mean Rev", open: "3,402", close: "3,461", qty: "2.90", pnl: 171, pnlPct: 1.7, duration: "2h 10m", status: "closed" },
  { time: "06-05 16:05", symbol: "BTC/USDT", side: "Long", bot: "BTC Trend Bot", open: "65,800", close: "67,380", qty: "0.21", pnl: 332, pnlPct: 2.4, duration: "6h 20m", status: "closed" },
  { time: "06-05 12:40", symbol: "ETH/USDT", side: "Short", bot: "ETH Mean Rev", open: "3,520", close: "3,560", qty: "2.80", pnl: -112, pnlPct: -1.1, duration: "1h 25m", status: "closed" },
  { time: "06-05 09:18", symbol: "BTC/USDT", side: "Long", bot: "BTC Trend Bot", open: "66,100", close: "66,500", qty: "0.20", pnl: 80, pnlPct: 0.6, duration: "4h 05m", status: "closed" },
];

/** 状态筛选项（单选 chips）。值为 i18n key，渲染时经 t() 取文案。 */
export const TRADE_FILTERS = [
  "trades.filterAll",
  "trades.filterOpen",
  "trades.filterClosed",
  "trades.filterProfit",
  "trades.filterLoss",
] as const;
export type TradeFilter = (typeof TRADE_FILTERS)[number];

/** Bot 多选筛选项（data-multi chips，默认全选）。 */
export const TRADE_BOTS = ["BTC Trend Bot", "ETH Mean Rev"] as const;
