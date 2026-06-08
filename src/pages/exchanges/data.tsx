import type { ReactNode } from "react";
import type { BadgeVariant } from "@/components/Badge";
import type { ExchangeProvider, ExchangeStatus } from "@/types/exchanges";

/** 安全检查项图标：通过=绿色对勾，未通过=琥珀色告警。 */
export const okIcon = (
  <svg width="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2}>
    <path d="M20 6 9 17l-5-5" />
  </svg>
);

export const warnIcon = (
  <svg width="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
    <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
  </svg>
);

/** 检查项配色（与原型一致）。 */
export const CHECK_PASS_COLOR = "#86EFAC";
export const CHECK_WARN_COLOR = "#FCD34D";

/** 交易所品牌视觉元数据：logo 字母 + 配色。 */
export interface ProviderMeta {
  logo: string;
  bg: string;
  color: string;
}

export const PROVIDER_META: Record<ExchangeProvider, ProviderMeta> = {
  binance: { logo: "B", bg: "rgba(245,158,11,.14)", color: "var(--warn)" },
  bybit: { logo: "By", bg: "rgba(245,158,11,.14)", color: "var(--warn)" },
  okx: { logo: "OK", bg: "rgba(94,234,212,.14)", color: "var(--brand)" },
};

export function providerMeta(provider: ExchangeProvider): ProviderMeta {
  return PROVIDER_META[provider] ?? { logo: provider.slice(0, 2).toUpperCase(), bg: "rgba(245,158,11,.14)", color: "var(--warn)" };
}

/** 连接状态 → badge 文案 key。connected 复用 common 域 status.connected；
 *  disconnected / error 在 common 未登记，放 exchanges 域。 */
export const STATUS_KEY: Record<ExchangeStatus, string> = {
  connected: "status.connected",
  disconnected: "exchanges.statusDisconnected",
  error: "exchanges.statusError",
};

/** 状态 → Badge 变体（connected=运行绿，error=危险红，disconnected=中性灰）。 */
export const STATUS_BADGE_VARIANT: Record<ExchangeStatus, BadgeVariant> = {
  connected: "run",
  disconnected: "neutral",
  error: "live",
};

/** 添加交易所下拉可选 provider（OKX 即将开放，置灰）。 */
export interface ProviderOption {
  value: ExchangeProvider;
  labelKey: string;
  disabled?: boolean;
}

export const PROVIDER_OPTIONS: ProviderOption[] = [
  { value: "binance", labelKey: "exchanges.binanceFutures" },
  { value: "bybit", labelKey: "exchanges.bybitLabel" },
  { value: "okx", labelKey: "exchanges.okxSoon", disabled: true },
];

/** 检查项 → 图标节点。 */
export function checkIcon(passed: boolean): ReactNode {
  return passed ? okIcon : warnIcon;
}
