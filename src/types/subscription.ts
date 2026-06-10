/** 订阅域契约类型，对齐 responses/subscription.py 与 forms/subscription.py。 */
import type { PlanCode } from "@/types/auth";

export type BillingCycle = "monthly" | "yearly";
export type SubscriptionStatus = "active" | "canceled" | "expired";
export type InvoiceStatus = "paid" | "pending" | "refunded";
export type UsageMetric = "bots" | "strategies" | "ai_analysis" | "backtests";

export interface PlanLimits {
  bots: number;
  strategies: number;
  aiAnalysis: number;
  backtests: number;
}

export interface Plan {
  id: PlanCode;
  name: string;
  tagline: string;
  priceMonthly: number;
  priceYearlyPerMonth: number;
  highlight: boolean;
  features: string[];
  limits: PlanLimits;
}

export interface UsageBar {
  metric: UsageMetric;
  label: string;
  used: number;
  limit: number;
  value: string;
  width: string;
}

export interface CurrentSubscription {
  planCode: PlanCode;
  status: SubscriptionStatus;
  billingCycle: BillingCycle;
  unitPrice: number;
  startedAt: string | null;
  currentPeriodEnd: string | null;
  canceledAt: string | null;
  stripeEnabled: boolean;
}

export interface Invoice {
  id: number;
  invoiceNo: string;
  planCode: PlanCode;
  item: string;
  amount: number;
  currency: string;
  status: InvoiceStatus;
  issuedAt: string | null;
}

export interface InvoiceDownload {
  invoiceNo: string;
  filename: string;
  contentType: string;
  contentBase64: string | null;
  sizeBytes: number | null;
  url: string | null;
}

export interface ChangePlanPayload {
  targetPlan: PlanCode;
  billingCycle: BillingCycle;
}

/** /subscription/checkout 返回：mode=checkout 跳转 checkoutUrl；mode=applied（未配 Stripe）即时生效。 */
export interface CheckoutResult {
  mode: "checkout" | "applied";
  checkoutUrl: string | null;
  subscription: CurrentSubscription | null;
}

/** /subscription/portal 返回：Stripe 客户门户跳转地址。 */
export interface PortalResult {
  portalUrl: string;
}
