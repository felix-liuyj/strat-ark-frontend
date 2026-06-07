/** 侧边导航数据，1:1 移植自设计稿 shell.js 的 GROUPS / I（图标内层 SVG path）。 */

export interface NavItem {
  key: string;
  label: string;
  to: string;
  badge?: string;
  /** 仅管理员可见（引擎管理 / 审计日志）。 */
  adminOnly?: boolean;
}

export interface NavGroup {
  /** 语义 key（i18n：nav.group.<key>）。 */
  key: string;
  heading: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    key: "overview",
    heading: "概览",
    items: [
      { key: "dashboard", label: "仪表盘", to: "/dashboard" },
      { key: "market", label: "行情", to: "/market" },
    ],
  },
  {
    key: "research",
    heading: "投研与策略",
    items: [
      { key: "ai", label: "AI 投研", to: "/ai-research" },
      { key: "signals", label: "信号中心", to: "/signals", badge: "3" },
      { key: "strategies", label: "策略", to: "/strategy" },
      { key: "backtests", label: "回测", to: "/backtest" },
    ],
  },
  {
    key: "trading",
    heading: "交易",
    items: [
      { key: "bots", label: "机器人", to: "/bots", badge: "2" },
      { key: "trades", label: "交易记录", to: "/trades" },
      { key: "risk", label: "风控中心", to: "/risk" },
    ],
  },
  {
    key: "system",
    heading: "系统",
    items: [
      { key: "exchanges", label: "交易所账户", to: "/exchanges" },
      { key: "engines", label: "引擎管理", to: "/engines", adminOnly: true },
      { key: "audit", label: "审计日志", to: "/audit", adminOnly: true },
      { key: "notifications", label: "通知", to: "/notifications", badge: "5" },
      { key: "settings", label: "设置", to: "/settings" },
    ],
  },
];

export const NAV_ICONS: Record<string, string> = {
  dashboard:
    '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  market: '<path d="M3 17l5-6 4 4 7-9"/><path d="M21 6v5h-5"/>',
  ai: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1"/>',
  signals: '<path d="M12 3l2.5 5.5L20 11l-5.5 2.5L12 19l-2.5-5.5L4 11l5.5-2.5z"/>',
  strategies: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 4v16"/>',
  backtests: '<path d="M3 3v18h18"/><path d="M7 14l3-3 3 3 4-6"/>',
  bots: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V5a3 3 0 0 1 6 0v3M9 14h.01M15 14h.01"/>',
  trades: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  risk: '<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/>',
  exchanges: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>',
  notifications: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9M4.6 9a1.7 1.7 0 0 0-.3-1.9"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
  audit:
    '<path d="M9 4H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M8.5 13l1.8 1.8L14 11"/><path d="M8.5 17.5h4"/>',
  engines: '<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/><path d="M7 7h.01M7 17h.01"/>',
};
