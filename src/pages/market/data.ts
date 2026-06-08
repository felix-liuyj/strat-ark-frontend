import type { BadgeVariant } from "@/components/Badge";
import type { Candle as ApiCandle } from "@/types/market";

/* 行情 / 涨跌榜 / 热力图 / 主图 K 线数据均由 /market 接口提供，
   本文件仅保留主图蜡烛的「OHLC → SVG 几何」换算与展示层格式化 / 映射辅助
   （价格、成交额、涨跌幅、信号配色、7D 走势装饰线）。 */

/* ---- 蜡烛图几何（真实 OHLC 投影到视口，非 rAF 依赖） ---- */
export const CANDLE_W = 760;
export const CANDLE_H = 280;
const PAD = 10;

/** 一根 K 线换算后的 SVG 几何（影线 + 实体），由真实 OHLC 投影到视口。 */
export interface CandleGeom {
  x: number;
  /** 影线起点 y（最高价） */
  hy: number;
  /** 影线终点 y（最低价） */
  ly: number;
  /** 实体 x（左上角） */
  bx: number;
  /** 实体 y（顶部） */
  by: number;
  bw: number;
  bh: number;
  col: string;
}

/** 把后端 OHLC 序列按 min/max 归一投影成视口内的蜡烛几何；空序列返回空数组。 */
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
    const bw = Math.max(3, cw * 0.55);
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

/** 价格格式化：大额带千分位、整数或两位小数；小额（<1）保留四位小数。 */
export function formatPrice(value: number): string {
  if (value >= 1000) return value.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (value >= 1) return value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return value.toFixed(4);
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

/* ---- 信号映射（后端给展示串 / 配色枚举，前端映射 i18n key 与 Badge variant） ---- */

const TONE_VARIANTS: readonly BadgeVariant[] = ["run", "warn", "neutral", "live", "dry"];

/** signalTone（run / warn / neutral / live）→ Badge variant，非法值回退 neutral。 */
export function signalToneVariant(tone: string): BadgeVariant {
  return (TONE_VARIANTS as string[]).includes(tone) ? (tone as BadgeVariant) : "neutral";
}

/** 后端信号展示串 → 现有 i18n key（大小写无关）；未命中回退原串直出。 */
const SIGNAL_KEYS: Record<string, string> = {
  watch: "status.watch",
  long: "signals.side.long",
  short: "signals.side.short",
  neutral: "signals.side.neutral",
  avoid: "market.signal.avoid",
};

export function signalLabelKey(signal: string): string | null {
  return SIGNAL_KEYS[signal.trim().toLowerCase()] ?? null;
}

/* ---- 7D 走势装饰线（ticker 接口不含序列，按交易对确定性生成走势形态） ---- */

/** 由交易对名 + 涨跌方向派生确定性 7D 走势点序列（纯装饰，复刻设计稿折线观感）。 */
export function symbolSpark(symbol: string, changePct: number): number[] {
  let seed = (Array.from(symbol).reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 9973) + 7;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const up = changePct >= 0;
  const points: number[] = [];
  let level = up ? 24 : 10;
  for (let i = 0; i < 8; i++) {
    level += (rnd() - 0.5) * 4 + (up ? -1.4 : 1.4);
    points.push(Math.max(4, Math.min(28, level)));
  }
  return points;
}

/** 生成 7D 走势 sparkline 折线点串（对应源 spark()）。 */
export function sparkPoints(arr: number[]): string {
  const max = Math.max(...arr);
  const min = Math.min(...arr);
  return arr.map((v, i) => `${i * (120 / (arr.length - 1))},${28 - ((v - min) / (max - min || 1)) * 24 - 2}`).join(" ");
}

/** sparkline 颜色：末值 ≤ 首值（即下行/走低）为绿，否则红（与源 up 判定一致）。 */
export function sparkUp(arr: number[]): boolean {
  return arr[arr.length - 1] <= arr[0];
}

/* ---- 热力图配色 ---- */

/** 热力格配色 [背景, 边框, 文字]（对应源 tone()）。 */
export function heatTone(v: number): [string, string, string] {
  if (v >= 5) return ["rgba(34,197,94,.22)", "rgba(34,197,94,.4)", "#86EFAC"];
  if (v >= 1) return ["rgba(34,197,94,.10)", "rgba(34,197,94,.25)", "#86EFAC"];
  if (v >= 0) return ["rgba(148,163,184,.06)", "var(--line)", "var(--text-dim)"];
  if (v >= -3) return ["rgba(239,68,68,.10)", "rgba(239,68,68,.25)", "#FCA5A5"];
  return ["rgba(239,68,68,.20)", "rgba(239,68,68,.4)", "#FCA5A5"];
}
