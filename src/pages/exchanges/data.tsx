import type { ReactNode } from "react";

/** 安全检查项（绿色对勾 / 琥珀色告警）。 */
export interface ExCheck {
  color: string;
  icon: ReactNode;
  text: string;
}

const okIcon = (
  <svg width="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

const warnIcon = (
  <svg width="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
    <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
  </svg>
);

/** 单个交易所账户卡数据。 */
export interface ExchangeCard {
  id: string;
  name: string;
  logo: string;
  sub: string;
  permission: string;
  balance: string;
  checks: ExCheck[];
  lastSync: string;
  /** mini-btn 文案序列（与原型顺序一致）。 */
  actions: string[];
}

export const EXCHANGES: ExchangeCard[] = [
  {
    id: "binance",
    name: "Binance Futures",
    logo: "B",
    sub: "默认交易所 · API ····7f3a",
    permission: "读取 / 交易",
    balance: "12,520 USDT",
    checks: [
      { color: "#86EFAC", icon: okIcon, text: "未开启提现权限" },
      { color: "#86EFAC", icon: okIcon, text: "已启用 IP 白名单" },
      { color: "#86EFAC", icon: okIcon, text: "仅允许交易" },
    ],
    lastSync: "2026-06-06 10:30",
    actions: ["连接测试", "同步余额", "查看权限", "删除"],
  },
  {
    id: "bybit",
    name: "Bybit Spot",
    logo: "By",
    sub: "API ····c19d",
    permission: "读取 / 交易",
    balance: "7,620 USDT",
    checks: [
      { color: "#86EFAC", icon: okIcon, text: "未开启提现权限" },
      { color: "#FCD34D", icon: warnIcon, text: "建议启用 IP 白名单" },
      { color: "#86EFAC", icon: okIcon, text: "仅允许交易" },
    ],
    lastSync: "2026-06-06 10:28",
    actions: ["连接测试", "同步余额", "设为默认", "删除"],
  },
];
