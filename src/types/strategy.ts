/** 策略域契约类型，对齐 responses/strategy.py 与 forms/strategy.py。 */

export type StrategyType = "trend" | "mean_reversion" | "breakout" | "ai_assisted" | "risk_guard";
export type StrategyRisk = "low" | "medium" | "high";
export type StrategyStatus = "available" | "testing";

export interface StrategyListItem {
  runnable?: boolean;
  id: number;
  name: string;
  strategyType: StrategyType;
  typeLabel: string;
  icon: string;
  iconColor: string;
  timeframe: string;
  market: string;
  risk: StrategyRisk;
  riskLabel: string;
  status: StrategyStatus;
  statusLabel: string;
  backtestReturn: string;
  maxDrawdown: string;
  isBuiltin: boolean;
}

export interface StrategyVersion {
  id: number;
  version: string;
  isCurrent: boolean;
  changelog: string;
  createdAt: string;
}

export interface StrategyDetail extends StrategyListItem {
  winRate: string;
  sharpe: string;
  equityCurve: string;
  params: string[][];
  tags: string[];
  sourceCode: string;
  description: string;
  versions: StrategyVersion[];
}

export interface StrategyBacktestSubmit {
  taskId: string;
  strategyId: number;
  status: string;
  message: string;
}

export interface StrategyCreatePayload {
  name: string;
  description?: string | null;
  strategyType: StrategyType;
  timeframe?: string;
  market?: string | null;
  params?: string[][] | null;
}

export interface StrategyImportPayload {
  market?: string | null;
  name: string;
  sourceCode: string;
}

export interface StrategyUpdatePayload {
  name?: string | null;
  description?: string | null;
  timeframe?: string | null;
  market?: string | null;
  params?: string[][] | null;
}
