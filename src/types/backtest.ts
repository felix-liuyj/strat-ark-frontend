/** 回测域契约类型，对齐 responses/backtests.py 与 forms/backtests.py。 */

export type BacktestStatus = "queued" | "running" | "completed" | "failed";

export interface BacktestTask {
  engine?: "baseline" | "freqtrade" | null;
  id: number;
  strategyName: string;
  symbol: string;
  timeframe: string;
  startDate: string;
  endDate: string;
  status: BacktestStatus;
  totalReturn: number | null;
  maxDrawdown: number | null;
  sharpe: number | null;
}

export interface BacktestMetrics {
  totalReturn: number;
  cagr: number;
  maxDrawdown: number;
  sharpe: number;
  winRate: number;
  profitFactor: number;
  avgDurationHours: number;
  trades: number;
  bestPair: string;
  worstPair: string;
  finalBalance: number;
}

export interface EquityPoint {
  x: number;
  value: number;
}

export interface DrawdownPoint {
  x: number;
  value: number;
}

export interface DailyReturnPoint {
  day: number;
  value: number;
}

export interface PairReturn {
  name: string;
  value: number;
}

export interface BacktestSeries {
  equityCurve: EquityPoint[];
  drawdownCurve: DrawdownPoint[];
  dailyReturns: DailyReturnPoint[];
  pairReturns: PairReturn[];
}

export interface BacktestAgentOpinion {
  role: string;
  name: string;
  stance: string;
  summary: string;
  points: string[];
}

export interface BacktestAiReview {
  verdict: string;
  strength: string;
  weakness: string;
  suggestion: string;
  summary: string;
  agents: BacktestAgentOpinion[];
}

export interface BacktestDetail {
  task: BacktestTask;
  metrics: BacktestMetrics | null;
  series: BacktestSeries | null;
  aiReview: BacktestAiReview | null;
}

export interface BacktestCreatePayload {
  strategyId: number;
  strategyName: string;
  symbol: string;
  timeframe: string;
  startDate: string;
  endDate: string;
  // 三者后端均为非空 float（带默认值）：省略即用后端默认，勿显式传 null（类型校验会 422）。
  initialBalance?: number;
  feeRate?: number;
  slippageRate?: number;
}
