import type { BadgeVariant } from "@/components/Badge";

/* 源 Market.html 内联脚本以确定性种子 RNG 在加载时生成蜡烛图 / 自选 / 热力图。
   这里把同样的生成逻辑搬到模块加载期，得到与设计稿一致的静态数据。 */

/* ---- 蜡烛图（确定性，加载时构建，非 rAF 依赖） ---- */
export const CANDLE_W = 760;
export const CANDLE_H = 280;
const N = 36;
const PAD = 10;

export interface Candle {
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

function buildCandles(): Candle[] {
  let price = 132;
  let seed = 7;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const raw: { o: number; h: number; l: number; c: number }[] = [];
  for (let i = 0; i < N; i++) {
    const o = price;
    const drift = (rnd() - 0.42) * 6;
    const c = o + drift;
    const h = Math.max(o, c) + rnd() * 3;
    const l = Math.min(o, c) - rnd() * 3;
    raw.push({ o, h, l, c });
    price = c;
  }
  const max = Math.max(...raw.map((d) => d.h));
  const min = Math.min(...raw.map((d) => d.l));
  const y = (v: number) => PAD + (CANDLE_H - PAD * 2) * (1 - (v - min) / (max - min));
  const cw = (CANDLE_W - PAD * 2) / N;
  return raw.map((d, i) => {
    const x = PAD + i * cw + cw / 2;
    const up = d.c >= d.o;
    const col = up ? "#22C55E" : "#EF4444";
    const bw = Math.max(3, cw * 0.55);
    return {
      x,
      hy: y(d.h),
      ly: y(d.l),
      bx: x - bw / 2,
      by: Math.min(y(d.o), y(d.c)),
      bw,
      bh: Math.max(2, Math.abs(y(d.o) - y(d.c))),
      col,
    };
  });
}

export const CANDLES: Candle[] = buildCandles();

/* ---- 自选行情 watchlist ---- */
export type MarketSignal = "watch" | "long" | "neutral" | "avoid";

export interface WatchRow {
  pair: string;
  price: string;
  pct: number;
  vol: string;
  signal: MarketSignal;
  badge: BadgeVariant;
  spark: number[];
  /** 现货 / 合约分类（用于 chips 过滤；设计稿数据未区分，全部视为 Spot） */
  market: "spot" | "futures";
}

export const WATCHLIST: WatchRow[] = [
  { pair: "BTC/USDT", price: "68,610", pct: 1.42, vol: "32.4B", signal: "watch", badge: "warn", spark: [20, 18, 22, 16, 19, 12, 14, 8], market: "spot" },
  { pair: "ETH/USDT", price: "3,512", pct: 1.86, vol: "14.1B", signal: "long", badge: "run", spark: [24, 22, 20, 18, 16, 14, 11, 8], market: "spot" },
  { pair: "SOL/USDT", price: "172.40", pct: 8.61, vol: "6.8B", signal: "long", badge: "run", spark: [26, 24, 20, 22, 15, 12, 9, 5], market: "spot" },
  { pair: "BNB/USDT", price: "604.2", pct: -0.42, vol: "1.9B", signal: "neutral", badge: "neutral", spark: [14, 15, 13, 16, 14, 17, 15, 16], market: "spot" },
  { pair: "XRP/USDT", price: "0.5240", pct: 2.11, vol: "2.2B", signal: "watch", badge: "warn", spark: [18, 17, 19, 15, 16, 13, 14, 11], market: "spot" },
  { pair: "AVAX/USDT", price: "38.20", pct: 6.1, vol: "0.9B", signal: "long", badge: "run", spark: [22, 20, 18, 19, 14, 12, 10, 7], market: "spot" },
  { pair: "DOGE/USDT", price: "0.1420", pct: -5.3, vol: "1.1B", signal: "avoid", badge: "live", spark: [10, 12, 11, 15, 16, 19, 21, 24], market: "spot" },
  { pair: "LINK/USDT", price: "18.90", pct: 4.7, vol: "0.6B", signal: "long", badge: "run", spark: [20, 19, 17, 18, 13, 12, 9, 8], market: "spot" },
];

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

/* ---- 热力图 heatmap ---- */
export const HEAT_DATA: [string, number][] = [
  ["BTC", 1.4],
  ["ETH", 1.9],
  ["SOL", 8.6],
  ["BNB", -0.4],
  ["XRP", 2.1],
  ["AVAX", 6.1],
  ["DOGE", -5.3],
  ["LINK", 4.7],
  ["ADA", -3.8],
  ["DOT", 0.9],
  ["MATIC", -1.2],
  ["ATOM", 3.3],
];

/** 热力格配色 [背景, 边框, 文字]（对应源 tone()）。 */
export function heatTone(v: number): [string, string, string] {
  if (v >= 5) return ["rgba(34,197,94,.22)", "rgba(34,197,94,.4)", "#86EFAC"];
  if (v >= 1) return ["rgba(34,197,94,.10)", "rgba(34,197,94,.25)", "#86EFAC"];
  if (v >= 0) return ["rgba(148,163,184,.06)", "var(--line)", "var(--text-dim)"];
  if (v >= -3) return ["rgba(239,68,68,.10)", "rgba(239,68,68,.25)", "#FCA5A5"];
  return ["rgba(239,68,68,.20)", "rgba(239,68,68,.4)", "#FCA5A5"];
}
