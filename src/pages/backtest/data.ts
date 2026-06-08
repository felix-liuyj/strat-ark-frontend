/** 回测中心数据辅助：真实序列 → 渲染形状（热力图配色、权益/回撤折线 path）。 */

import type { EquityPoint } from "@/types/backtest";

/** 单个收益值 → 热力图色块背景（正负与幅度分五档，复刻设计稿阈值）。 */
export function dailyCellColor(value: number): string {
  if (value > 1.5) return "rgba(34,197,94,.55)";
  if (value > 0.3) return "rgba(34,197,94,.3)";
  if (value > -0.3) return "rgba(148,163,184,.12)";
  if (value > -1.5) return "rgba(239,68,68,.3)";
  return "rgba(239,68,68,.55)";
}

/** 点序列 {x,value} → SVG path：value 经 min/max 归一映射到 [top, bottom] 像素区间。 */
export function seriesPath(points: { x: number; value: number }[], width: number, top: number, bottom: number): string {
  if (points.length < 2) return "";
  const xs = points.map((p) => p.x);
  const minX = Math.min(...xs);
  const spanX = Math.max(...xs) - minX || 1;
  const vs = points.map((p) => p.value);
  const minV = Math.min(...vs);
  const spanV = Math.max(...vs) - minV || 1;
  return points
    .map((p, i) => {
      const x = ((p.x - minX) / spanX) * width;
      const y = bottom - ((p.value - minV) / spanV) * (bottom - top);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

/** 权益曲线折线 + 底部闭合的填充区域 path（喂给 DrawChart 的 lineD / areaD）。 */
export function equityPaths(points: EquityPoint[], width: number, height: number): { lineD: string; areaD: string } {
  const lineD = seriesPath(points, width, 24, height - 16);
  if (!lineD) return { lineD: "", areaD: "" };
  return { lineD, areaD: `${lineD} L${width},${height} L0,${height} Z` };
}

/** 交易对收益条形图所需的对称半宽最大值（取序列绝对值最大，至少 1，避免除零）。 */
export function pairMaxAbs(values: number[]): number {
  return Math.max(1, ...values.map((v) => Math.abs(v)));
}
