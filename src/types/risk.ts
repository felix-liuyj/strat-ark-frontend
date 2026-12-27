/** 风控域契约类型，对齐 responses/risk.py 与 forms/risk.py。 */

export type RiskRuleScope = "account" | "bot" | "strategy" | "symbol" | "order" | "signal";
export type RiskRuleType =
  | "daily_loss_limit"
  | "max_drawdown"
  | "max_position_size"
  | "max_leverage"
  | "cooldown"
  | "news_filter"
  | "volatility_filter"
  | "liquidity_filter";
export type RiskEventLevel = "info" | "warn" | "danger" | "success";

export interface RiskMetric {
  key: string;
  label: string;
  current: number | null;
  limit: number;
  unit: string;
}

export interface RiskOverview {
  requiresTotp: boolean;
  overallStatus: string;
  pendingAlerts: number;
  metrics: RiskMetric[];
}

export interface RiskLevelCard {
  scope: RiskRuleScope;
  title: string;
  subtitle: string;
  status: string;
  statusLabel: string;
}

export interface RiskRule {
  id: number;
  scope: RiskRuleScope;
  ruleType: RiskRuleType;
  label: string;
  currentValue: number | null;
  limitValue: number | null;
  unit: string;
  enabled: boolean;
  botId: number | null;
  strategyId: number | null;
  symbol: string | null;
  description: string;
}

export interface RiskEvent {
  id: number;
  level: RiskEventLevel;
  scope: RiskRuleScope;
  ruleType: RiskRuleType | null;
  title: string;
  description: string;
  symbol: string | null;
  actionTaken: string | null;
  resolved: boolean;
  occurredAt: string;
}

export interface RiskRuleCreatePayload {
  totpCode?: string;
  scope: RiskRuleScope;
  ruleType: RiskRuleType;
  label: string;
  currentValue?: number | null;
  limitValue?: number | null;
  unit?: string;
  enabled?: boolean;
  botId?: number | null;
  strategyId?: number | null;
  symbol?: string | null;
  description?: string;
}

export interface RiskRuleUpdatePayload {
  totpCode?: string;
  label?: string | null;
  currentValue?: number | null;
  limitValue?: number | null;
  unit?: string | null;
  enabled?: boolean | null;
  description?: string | null;
}

export interface RiskRulesBulkPayload {
  totpCode?: string;
  dailyLossLimit: number;
  maxDrawdown: number;
  maxPositionSize: number;
  maxLeverage: number;
  cooldownCount: number;
  cooldownHours: number;
  newsFilter: boolean;
  volatilityFilter: boolean;
  liquidityFilter: boolean;
}

export interface RiskEventCreatePayload {
  level: RiskEventLevel;
  scope?: RiskRuleScope;
  ruleType?: RiskRuleType | null;
  title: string;
  description?: string;
  symbol?: string | null;
  actionTaken?: string | null;
}

export interface RiskEventResolvePayload {
  actionTaken: string;
  totpCode?: string;
}
