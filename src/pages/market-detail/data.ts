/* 源 Market Detail.html 内联脚本用单一确定性 RNG（seed=11）按顺序生成：
   蜡烛图 → 卖盘(asks) → 买盘(bids) → 成交(tape)。RNG 状态在四段之间连续传递，
   故必须在同一函数里按相同顺序消费，才能得到与设计稿逐像素一致的静态结果。 */

export const CANDLE_W = 760;
export const CANDLE_H = 320;
const N = 44;
const PAD = 10;

export interface Candle {
  x: number;
  hy: number;
  ly: number;
  bx: number;
  by: number;
  bw: number;
  bh: number;
  col: string;
}

export interface ObRow {
  /** 价格（已 toLocaleString 格式化） */
  price: string;
  /** 数量 BTC */
  amt: string;
  /** 累计 */
  cum: string;
  /** 深度条宽度百分比 */
  depthW: number;
  col: string;
}

export interface TapeRow {
  price: string;
  amt: string;
  time: string;
  up: boolean;
}

interface BuildResult {
  candles: Candle[];
  asks: ObRow[];
  bids: ObRow[];
  tape: TapeRow[];
}

function build(): BuildResult {
  let seed = 11;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  // 蜡烛图
  let price = 132;
  const cs: { o: number; h: number; l: number; c: number }[] = [];
  for (let i = 0; i < N; i++) {
    const o = price;
    const c = o + (rnd() - 0.42) * 6;
    const h = Math.max(o, c) + rnd() * 3;
    const l = Math.min(o, c) - rnd() * 3;
    cs.push({ o, h, l, c });
    price = c;
  }
  const max = Math.max(...cs.map((d) => d.h));
  const min = Math.min(...cs.map((d) => d.l));
  const y = (v: number) => PAD + (CANDLE_H - PAD * 2) * (1 - (v - min) / (max - min));
  const cw = (CANDLE_W - PAD * 2) / N;
  const candles: Candle[] = cs.map((d, i) => {
    const x = PAD + i * cw + cw / 2;
    const up = d.c >= d.o;
    const col = up ? "#22C55E" : "#EF4444";
    const bw = Math.max(3, cw * 0.58);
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

  // 订单簿
  const book = (side: "ask" | "bid"): ObRow[] => {
    let p = 68610;
    let cum = 0;
    const out: ObRow[] = [];
    for (let i = 0; i < 9; i++) {
      p += (side === "ask" ? 1 : -1) * (4 + Math.round(rnd() * 8));
      const amt = rnd() * 1.8 + 0.05;
      cum += amt;
      const w = Math.min(100, (cum / 9) * 18);
      const col = side === "ask" ? "var(--danger)" : "var(--success)";
      out.push({ price: p.toLocaleString(), amt: amt.toFixed(3), cum: cum.toFixed(2), depthW: w, col });
    }
    // 源：asks 渲染时整组逆序
    return side === "ask" ? out.slice().reverse() : out;
  };
  const asks = book("ask");
  const bids = book("bid");

  // 成交 tape
  let tp = 68610;
  const tape: TapeRow[] = [];
  for (let i = 0; i < 12; i++) {
    const up = rnd() > 0.45;
    tp += (up ? 1 : -1) * Math.round(rnd() * 6);
    const amt = (rnd() * 0.6 + 0.002).toFixed(3);
    const mm = 30 - i;
    const t = `10:${String(mm).padStart(2, "0")}:${String(Math.floor(rnd() * 60)).padStart(2, "0")}`;
    tape.push({ price: tp.toLocaleString(), amt, time: t, up });
  }

  return { candles, asks, bids, tape };
}

const RESULT = build();
export const CANDLES = RESULT.candles;
export const ASKS = RESULT.asks;
export const BIDS = RESULT.bids;
export const TAPE = RESULT.tape;
