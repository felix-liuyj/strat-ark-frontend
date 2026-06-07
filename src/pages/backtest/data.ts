/** 回测中心静态示例数据：与设计稿脚本严格对齐（确定性，逐像素一致）。 */

export interface DailyCell {
  bg: string;
  title: string;
}

/** 复刻设计稿确定性随机：seed=13，线性同余，生成近 60 个交易日热力图单元。 */
export function buildDailyCells(): DailyCell[] {
  let seed = 13;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const cells: DailyCell[] = [];
  for (let i = 0; i < 60; i++) {
    const v = (rnd() - 0.42) * 4;
    let bg: string;
    if (v > 1.5) bg = "rgba(34,197,94,.55)";
    else if (v > 0.3) bg = "rgba(34,197,94,.3)";
    else if (v > -0.3) bg = "rgba(148,163,184,.12)";
    else if (v > -1.5) bg = "rgba(239,68,68,.3)";
    else bg = "rgba(239,68,68,.55)";
    cells.push({ bg, title: `${v.toFixed(2)}%` });
  }
  return cells;
}

export interface PairBar {
  /** 交易对名 */
  name: string;
  /** 收益百分比（带正负） */
  value: number;
}

/** 交易对收益（设计稿 maxAbs=15，居中对称条）。 */
export const PAIRS: PairBar[] = [
  { name: "BTC/USDT", value: 14.2 },
  { name: "ETH/USDT", value: 6.8 },
  { name: "SOL/USDT", value: 4.1 },
  { name: "LINK/USDT", value: 1.2 },
  { name: "DOGE/USDT", value: -2.5 },
];

export const PAIR_MAX_ABS = 15;
