/** 侧边导航数据；业务计数必须来自接口，不能在导航结构里写静态数字。 */
import type { ReactNode } from "react";
import type { NavigationBadgeKey } from "@/types/navigation";

export interface NavItem {
  key: string;
  to: string;
  /** badge 语义 key，实际数字由 /navigation/counts 提供。 */
  badgeKey?: NavigationBadgeKey;
  /** 仅管理员可见（引擎管理 / 审计日志）。 */
  adminOnly?: boolean;
}

export interface NavGroup {
  /** 语义 key（i18n：nav.group.<key>）。 */
  key: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    key: "overview",
    items: [
      { key: "dashboard", to: "/dashboard" },
      { key: "market", to: "/market" },
    ],
  },
  {
    key: "research",
    items: [
      { key: "ai", to: "/ai-research" },
      { key: "signals", to: "/signals", badgeKey: "signals" },
      { key: "strategies", to: "/strategy" },
      { key: "backtests", to: "/backtest" },
    ],
  },
  {
    key: "trading",
    items: [
      { key: "bots", to: "/bots", badgeKey: "bots" },
      { key: "trades", to: "/trades" },
      { key: "risk", to: "/risk" },
    ],
  },
  {
    key: "system",
    items: [
      { key: "exchanges", to: "/exchanges" },
      { key: "engines", to: "/engines", adminOnly: true },
      { key: "audit", to: "/audit", adminOnly: true },
      { key: "notifications", to: "/notifications", badgeKey: "notifications" },
      { key: "settings", to: "/settings" },
    ],
  },
];

/** 图标内层 SVG 元素（外层 <svg> 由 Sidebar 渲染），JSX 直渲、不经 innerHTML 注入。 */
export const NAV_ICONS: Record<string, ReactNode> = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </>
  ),
  market: (
    <>
      <path d="M3 17l5-6 4 4 7-9" />
      <path d="M21 6v5h-5" />
    </>
  ),
  ai: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
    </>
  ),
  signals: <path d="M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5z" />,
  strategies: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M9 4v16" />
    </>
  ),
  backtests: (
    <>
      <path d="M3 3v18h18" />
      <path d="M7 14l3-3 3 3 4-6" />
    </>
  ),
  bots: (
    <>
      <rect x="4" y="8" width="16" height="12" rx="2" />
      <path d="M9 8V5a3 3 0 0 1 6 0v3M9 14h.01M15 14h.01" />
    </>
  ),
  trades: <path d="M4 7h16M4 12h16M4 17h10" />,
  risk: <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />,
  exchanges: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18" />
    </>
  ),
  notifications: <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9M4.6 9a1.7 1.7 0 0 0-.3-1.9" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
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
  engines: (
    <>
      <rect x="3" y="4" width="18" height="6" rx="2" />
      <rect x="3" y="14" width="18" height="6" rx="2" />
      <path d="M7 7h.01M7 17h.01" />
    </>
  ),
};
