/** AI 投研域契约类型，对齐 responses/ai.py 与 forms/ai.py。 */

export type AgentReportType = "market_analysis" | "signal_review" | "backtest_review";

export type AgentRole =
  | "market"
  | "technical"
  | "sentiment"
  | "bull"
  | "bear"
  | "trader"
  | "risk"
  | "portfolio";

export interface AgentOpinion {
  role: string;
  name: string;
  stance: string;
  summary: string;
  points: string[];
}

export interface AgentReportSummary {
  id: number;
  reportType: AgentReportType;
  symbol: string;
  timeframe: string;
  signal: string | null;
  confidence: number;
  riskLevel: string | null;
  createdAt: string;
}

export interface AgentReport {
  id: number;
  reportType: AgentReportType;
  symbol: string;
  timeframe: string;
  marketState: string | null;
  signal: string | null;
  confidence: number;
  riskLevel: string | null;
  entryZone: number[];
  stopLoss: number | null;
  takeProfit: number[];
  bullScore: number | null;
  bearScore: number | null;
  summary: string;
  agents: AgentOpinion[];
  signalId: number | null;
  backtestTaskId: number | null;
  strength?: string | null;
  weakness?: string | null;
  suggestion?: string | null;
  createdAt: string;
}

export interface MarketAnalysisPayload {
  symbol: string;
  timeframe: string;
}

export interface SignalReviewPayload {
  signalId: number;
}

export interface BacktestReviewPayload {
  backtestTaskId: number;
}
