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
    sub: "exchanges.binanceSub",
    permission: "exchanges.permReadTrade",
    balance: "12,520 USDT",
    checks: [
      { color: "#86EFAC", icon: okIcon, text: "exchanges.checkNoWithdraw" },
      { color: "#86EFAC", icon: okIcon, text: "exchanges.checkIpOn" },
      { color: "#86EFAC", icon: okIcon, text: "exchanges.checkTradeOnly" },
    ],
    lastSync: "2026-06-06 10:30",
    actions: ["exchanges.actTest", "exchanges.actSync", "exchanges.actPerm", "common.delete"],
  },
  {
    id: "bybit",
    name: "Bybit Spot",
    logo: "By",
    sub: "exchanges.bybitSub",
    permission: "exchanges.permReadTrade",
    balance: "7,620 USDT",
    checks: [
      { color: "#86EFAC", icon: okIcon, text: "exchanges.checkNoWithdraw" },
      { color: "#FCD34D", icon: warnIcon, text: "exchanges.checkIpSuggest" },
      { color: "#86EFAC", icon: okIcon, text: "exchanges.checkTradeOnly" },
    ],
    lastSync: "2026-06-06 10:28",
    actions: ["exchanges.actTest", "exchanges.actSync", "exchanges.actDefault", "common.delete"],
  },
];
