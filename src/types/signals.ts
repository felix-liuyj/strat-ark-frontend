export type SignalDirection = "long" | "short" | "neutral";
export type SignalRiskLevel = "low" | "medium" | "high";
export type SignalSource = "ai" | "strategy" | "ai_strategy" | "webhook" | "manual";
export type SignalStatus = "generated" | "reviewed" | "approved" | "executed" | "rejected" | "expired";
export type SignalStatusFilter = SignalStatus | "pending";

export interface SignalData {
  reviewSummary?: string | null;
  reviewRecommendation?: string | null;
  confidence: number;
  createdAt: string;
  direction: SignalDirection;
  entryPrice: number | null;
  id: number;
  note: string | null;
  riskLevel: SignalRiskLevel;
  source: SignalSource;
  status: SignalStatus;
  stopLoss: number | null;
  symbol: string;
  takeProfit: number | null;
}

export interface SignalCreatePayload {
  confidence: number;
  direction: SignalDirection;
  entryPrice?: number | null;
  note?: string | null;
  riskLevel: SignalRiskLevel;
  stopLoss?: number | null;
  symbol: string;
  takeProfit?: number | null;
}

export interface SignalListFilters {
  source?: SignalSource;
  status?: SignalStatusFilter;
}
