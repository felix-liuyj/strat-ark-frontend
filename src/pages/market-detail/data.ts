/* Market Detail 展示层辅助：K 线几何换算 + 价格/数量/时间格式化 + AI 评级映射。
   行情详情数据（ticker / candles / orderBook / tape / aiSnapshot）均改由
   /market/tickers/{symbol} 接口提供；本文件只做「数值 → 视图」的纯展示换算，
   不再持有任何 mock 行情。 */

import type { BadgeVariant } from "@/components/Badge";
import type { Candle as ApiCandle } from "@/types/market";

export const CANDLE_W = 760;
export const CANDLE_H = 320;
const PAD = 10;

/** 一根 K 线换算后的 SVG 几何（影线 + 实体），由真实 OHLC 投影到视口。 */
export interface CandleGeom {
  x: number;
  /** 影线起点 y（最高价） */
  hy: number;
  /** 影线终点 y（最低价） */
  ly: number;
  /** 实体左上角 x */
  bx: number;
  /** 实体顶部 y */
  by: number;
  bw: number;
  bh: number;
  col: string;
}

/** 把后端 OHLC 序列投影成视口内的蜡烛几何；空序列返回空数组。 */
export function buildCandleGeoms(candles: ApiCandle[]): CandleGeom[] {
  if (candles.length === 0) return [];
  const max = Math.max(...candles.map((c) => c.high));
  const min = Math.min(...candles.map((c) => c.low));
  const span = max - min || 1;
  const y = (v: number) => PAD + (CANDLE_H - PAD * 2) * (1 - (v - min) / span);
  const cw = (CANDLE_W - PAD * 2) / candles.length;
  return candles.map((c, i) => {
    const x = PAD + i * cw + cw / 2;
    const up = c.close >= c.open;
    const col = up ? "#22C55E" : "#EF4444";
    const bw = Math.max(3, cw * 0.58);
    return {
      x,
      hy: y(c.high),
      ly: y(c.low),
      bx: x - bw / 2,
      by: Math.min(y(c.open), y(c.close)),
      bw,
      bh: Math.max(2, Math.abs(y(c.open) - y(c.close))),
      col,
    };
  });
}

/* ---- 展示层格式化（后端给数值，前端按场景格式化文案） ---- */

/** 价格格式化：≥1000 带千分位最多两位小数；≥1 固定两位；小额（<1）保留四位。 */
export function formatPrice(value: number): string {
  if (value >= 1000) return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (value >= 1) return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return value.toFixed(4);
}

/** 数量格式化：保留三位小数（订单簿 / 成交量级）。 */
export function formatAmount(value: number): string {
  return value.toLocaleString("en-US", { minimumFractionDigits: 3, maximumFractionDigits: 3 });
}

/** 成交额紧凑格式化：按量级落到 B / M / K，保留一位小数。 */
export function formatVolume(value: number): string {
  if (value >= 1e9) return `${(value / 1e9).toFixed(1)}B`;
  if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
  return value.toFixed(0);
}

/** 涨跌幅文案：保留两位小数并带正负号。 */
export function formatPct(value: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

/** 带正负号的金额（用于 24h 绝对变化）。 */
export function formatSignedPrice(value: number): string {
  return `${value >= 0 ? "+" : "-"}$${formatPrice(Math.abs(value))}`;
}

/** 秒级时间戳 → 本地 HH:MM。 */
export function formatTimeHm(ts: number): string {
  const d = new Date(ts * 1000);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

/* ---- AI 评级映射（后端给展示串，前端映射 i18n key、配色与文字色） ---- */

interface RatingView {
  /** 评级标签 i18n key */
  labelKey: string;
  /** 标题文字色（CSS 变量） */
  color: string;
  /** 顶部时间徽标 variant */
  variant: BadgeVariant;
}

const RATING_VIEWS: Record<string, RatingView> = {
  long: { labelKey: "signals.side.long", color: "var(--success)", variant: "run" },
  buy: { labelKey: "signals.side.long", color: "var(--success)", variant: "run" },
  short: { labelKey: "signals.side.short", color: "var(--danger)", variant: "live" },
  sell: { labelKey: "signals.side.short", color: "var(--danger)", variant: "live" },
  watch: { labelKey: "status.watch", color: "var(--warn)", variant: "dry" },
  neutral: { labelKey: "signals.side.neutral", color: "var(--warn)", variant: "dry" },
};

/** AI 评级串 → 视图（标签 key / 文字色 / 徽标 variant）；未命中回退中性观感、原串直出。 */
export function ratingView(rating: string): RatingView {
  return RATING_VIEWS[rating.trim().toLowerCase()] ?? { labelKey: rating, color: "var(--warn)", variant: "dry" };
}
