import type { CSSProperties } from "react";

export type BotIconKind = "trend" | "mean" | "breakout";
export type BotMode = "dry";
export type BotStatus = "running" | "stopped";

export interface BotRow {
  /** 机器人名称 */
  name: string;
  /** 副标题：周期 · 最大持仓数 */
  sub: string;
  /** 图标类型，渲染层使用内嵌 SVG。 */
  icon: BotIconKind;
  /** 图标额外内联样式（部分行覆盖背景/字色） */
  iconStyle?: CSSProperties;
  /** 模式（设计中均为 Dry-run） */
  mode: BotMode;
  /** 策略 */
  strategy: string;
  /** 交易所 */
  exchange: string;
  /** 运行状态 */
  status: BotStatus;
  /** 今日收益文案（含正负号，停止为 -） */
  todayPnl: string;
  /** 今日收益是否为正（决定 pos/muted 配色） */
  pnlPos: boolean;
  /** 持仓数量 */
  positions: number;
  /** 行整体降低不透明度（已停止机器人） */
  dim?: boolean;
}

/** Bots 列表静态示例数据（与设计稿严格一致）。 */
export const BOTS: BotRow[] = [
  {
    name: "BTC Trend Bot",
    sub: "15m · Max 3 trades",
    icon: "trend",
    mode: "dry",
    strategy: "TrendV1",
    exchange: "Binance",
    status: "running",
    todayPnl: "+2.3%",
    pnlPos: true,
    positions: 2,
  },
  {
    name: "ETH Mean Rev",
    sub: "5m · Max 3 trades",
    icon: "mean",
    iconStyle: { background: "rgba(94,234,212,.12)", color: "var(--brand)" },
    mode: "dry",
    strategy: "RSI-BB",
    exchange: "Binance",
    status: "running",
    todayPnl: "+0.8%",
    pnlPos: true,
    positions: 1,
  },
  {
    name: "SOL Breakout",
    sub: "1h · Max 2 trades",
    icon: "breakout",
    iconStyle: { background: "rgba(148,163,184,.1)", color: "var(--text-dim)" },
    mode: "dry",
    strategy: "Donchian",
    exchange: "Bybit",
    status: "stopped",
    todayPnl: "-",
    pnlPos: false,
    positions: 0,
    dim: true,
  },
];

/** 状态筛选项（toolbar chips）。 */
export const STATUS_FILTERS = ["all", "running", "dry", "stopped"] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];
