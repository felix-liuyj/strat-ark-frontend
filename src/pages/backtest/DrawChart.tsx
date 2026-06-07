import { useEffect, useRef } from "react";
import gsap from "gsap";

export interface DrawChartProps {
  /** SVG viewBox，如 "0 0 720 220" */
  viewBox: string;
  /** 外层 svg 高度（px），对应设计稿 style="height:210px" 等 */
  height: number;
  /** 渐变定义 id（线下填充区域引用） */
  gradId: string;
  /** 渐变起止色与不透明度 */
  gradStops: { offset: string; color: string; opacity: string }[];
  /** 网格线 y 坐标（可空），对应设计稿 <g stroke=...><line .../></g> */
  gridY?: number[];
  /** 网格线终点 x（与 viewBox 宽一致） */
  gridX2?: number;
  /** 填充区域 path 的 d（data-area，opacity 从 0 到 1） */
  areaD: string;
  /** 折线 path 的 d（data-draw，描边动画） */
  lineD: string;
  /** 折线颜色 */
  lineColor: string;
  /** 折线宽度 */
  lineWidth: number;
}

/**
 * 复刻 app.js 的 data-draw / data-area 动画：折线按总长度描边绘制（1.4s），
 * 填充区域 opacity 从 0 到 1（1s, delay .6）。reduced-motion 时直接呈现最终态。
 */
export function DrawChart(props: DrawChartProps) {
  const { viewBox, height, gradId, gradStops, gridY, gridX2 = 720, areaD, lineD, lineColor, lineWidth } = props;
  const areaRef = useRef<SVGPathElement>(null);
  const lineRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const line = lineRef.current;
    const area = areaRef.current;
    if (!line || !area) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      area.style.opacity = "1";
      return;
    }
    const len = line.getTotalLength();
    gsap.set(line, { strokeDasharray: len, strokeDashoffset: len });
    const t1 = gsap.to(line, { strokeDashoffset: 0, duration: 1.4, delay: 0.3, ease: "power2.out" });
    const t2 = gsap.fromTo(area, { opacity: 0 }, { opacity: 1, duration: 1, delay: 0.6 });
    return () => {
      t1.kill();
      t2.kill();
    };
  }, []);

  return (
    <svg viewBox={viewBox} preserveAspectRatio="none" style={{ width: "100%", height }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          {gradStops.map((s, i) => (
            <stop key={i} offset={s.offset} stopColor={s.color} stopOpacity={s.opacity} />
          ))}
        </linearGradient>
      </defs>
      {gridY && gridY.length > 0 && (
        <g stroke="rgba(148,163,184,.08)">
          {gridY.map((y) => (
            <line key={y} x1="0" y1={y} x2={gridX2} y2={y} />
          ))}
        </g>
      )}
      <path ref={areaRef} d={areaD} fill={`url(#${gradId})`} opacity="0" />
      <path
        ref={lineRef}
        d={lineD}
        fill="none"
        stroke={lineColor}
        strokeWidth={lineWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
