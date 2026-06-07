import type { ReactNode } from "react";

/* =========================================================================
   官网首页图标集，全部内嵌 SVG（遵循项目「严禁字符图标 / Emoji，icon 用 SVG」）。
   设计稿中的字符图标（模块 tab、风控卡的锁/警示、勾选、日月主题切换）在此转为
   线性 SVG；模块图标语义对齐侧栏导航（[[nav]] NAV_ICONS）。
   ========================================================================= */
const PATHS: Record<string, ReactNode> = {
  /* 核心价值（设计稿原为 SVG，原样保留） */
  ai: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" />
    </>
  ),
  quant: (
    <>
      <path d="M3 17l5-6 4 4 7-9" />
      <path d="M21 6v5h-5" />
    </>
  ),
  exec: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 4v16" />
    </>
  ),
  risk: <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />,

  /* 模块 tab（语义对齐侧栏导航图标） */
  strategies: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M9 4v16" />
    </>
  ),
  bots: (
    <>
      <rect x="4" y="8" width="16" height="12" rx="2" />
      <path d="M9 8V5a3 3 0 0 1 6 0v3M9 14h.01M15 14h.01" />
    </>
  ),
  backtests: (
    <>
      <path d="M3 3v18h18" />
      <path d="M7 14l3-3 3 3 4-6" />
    </>
  ),
  signals: <path d="M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5z" />,
  "ai-spark": (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
    </>
  ),

  /* 风险控制卡 */
  shield: <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />,
  lock: (
    <>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  audit: (
    <>
      <path d="M9 4H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2" />
      <rect x="9" y="3" width="6" height="4" rx="1" />
      <path d="M8.5 13l1.8 1.8L14 11" />
      <path d="M8.5 17.5h4" />
    </>
  ),
  warn: (
    <>
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4M12 17h.01" />
    </>
  ),

  /* 杂项 */
  check: <path d="M5 12l4 4L19 7" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" />
    </>
  ),
  moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
  "arrow-right": <path d="M9 18l6-6-6-6M3 12h12" />,
};

export type HomeIconName = keyof typeof PATHS;

export function HomeIcon({ name, strokeWidth = 1.7 }: { name: HomeIconName; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth}>
      {PATHS[name]}
    </svg>
  );
}
