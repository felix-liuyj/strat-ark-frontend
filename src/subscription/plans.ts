import type { Plan } from "@/auth/auth";

/* =========================================================================
   套餐定义（mock，为后端接入预留）。价格为模拟值，绝不接入真实支付。
   文案存 i18n key（subscription.*），渲染处经 t() 取双语，见 [[i18n-architecture]]。
   ========================================================================= */
export interface PlanDef {
  id: Plan;
  name: string; // i18n key（subscription.plan.*）
  /** 月付价（美元 / 月）。 */
  priceMonthly: number;
  /** 年付：折合每月价（按 10 个月计，省 2 个月）。 */
  priceYearlyPerMonth: number;
  tagline: string;
  features: string[];
  /** 推荐高亮。 */
  highlight?: boolean;
  /** 该套餐用量上限（用于 User Center 用量条）。 */
  limits: { bots: string; strategies: string; aiAnalysis: string; backtests: string };
}

export const PLANS: PlanDef[] = [
  {
    id: "free",
    name: "subscription.plan.free",
    priceMonthly: 0,
    priceYearlyPerMonth: 0,
    tagline: "subscription.tagline.free",
    features: [
      "subscription.feat.free.bots",
      "subscription.feat.free.strategies",
      "subscription.feat.free.ai",
      "subscription.feat.free.dryrun",
    ],
    limits: { bots: "1", strategies: "3", aiAnalysis: "20", backtests: "subscription.limit.10Monthly" },
  },
  {
    id: "pro",
    name: "subscription.plan.pro",
    priceMonthly: 49,
    priceYearlyPerMonth: 41,
    tagline: "subscription.tagline.pro",
    features: [
      "subscription.feat.pro.bots",
      "subscription.feat.pro.strategies",
      "subscription.feat.pro.ai",
      "subscription.feat.pro.live",
    ],
    highlight: true,
    limits: { bots: "10", strategies: "20", aiAnalysis: "300", backtests: "subscription.limit.unlimited" },
  },
  {
    id: "team",
    name: "subscription.plan.team",
    priceMonthly: 149,
    priceYearlyPerMonth: 124,
    tagline: "subscription.tagline.team",
    features: [
      "subscription.feat.team.bots",
      "subscription.feat.team.strategies",
      "subscription.feat.team.ai",
      "subscription.feat.team.live",
    ],
    limits: {
      bots: "subscription.limit.unlimited",
      strategies: "subscription.limit.unlimited",
      aiAnalysis: "2000",
      backtests: "subscription.limit.unlimited",
    },
  },
];

export function planById(id: Plan): PlanDef {
  return PLANS.find((p) => p.id === id) ?? PLANS[0];
}

export const PLAN_ORDER: Record<Plan, number> = { free: 0, pro: 1, team: 2 };

/**
 * 当前套餐的本月用量条（mock 使用量按套餐上限给出占比）。
 * label / value 存 i18n key（subscription.*），渲染处经 t() 取双语。
 */
export interface UsageBar {
  label: string;
  value: string;
  width: string;
  color: string;
}

export function usageForPlan(id: Plan): UsageBar[] {
  if (id === "free") {
    return [
      { label: "subscription.usage.bots", value: "subscription.usageValue.free.bots", width: "100%", color: "var(--warn)" },
      { label: "subscription.usage.strategies", value: "subscription.usageValue.free.strategies", width: "66%", color: "var(--blue)" },
      { label: "subscription.usage.ai", value: "subscription.usageValue.free.ai", width: "70%", color: "var(--warn)" },
      { label: "subscription.usage.backtests", value: "subscription.usageValue.free.backtests", width: "60%", color: "var(--success)" },
    ];
  }
  if (id === "team") {
    return [
      { label: "subscription.usage.bots", value: "subscription.usageValue.team.bots", width: "30%", color: "var(--brand)" },
      { label: "subscription.usage.strategies", value: "subscription.usageValue.team.strategies", width: "30%", color: "var(--blue)" },
      { label: "subscription.usage.ai", value: "subscription.usageValue.team.ai", width: "32%", color: "var(--brand)" },
      { label: "subscription.usage.backtests", value: "subscription.usageValue.unlimited", width: "100%", color: "var(--success)" },
    ];
  }
  return [
    { label: "subscription.usage.bots", value: "subscription.usageValue.pro.bots", width: "20%", color: "var(--brand)" },
    { label: "subscription.usage.strategies", value: "subscription.usageValue.pro.strategies", width: "20%", color: "var(--blue)" },
    { label: "subscription.usage.ai", value: "subscription.usageValue.pro.ai", width: "62%", color: "var(--warn)" },
    { label: "subscription.usage.backtests", value: "subscription.usageValue.unlimited", width: "100%", color: "var(--success)" },
  ];
}
