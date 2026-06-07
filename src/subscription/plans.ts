import type { Plan } from "@/auth/auth";

/* =========================================================================
   套餐定义（mock，为后端接入预留）。价格为模拟值，绝不接入真实支付。
   文案为中文源串，交由 i18n t() 双语化。
   ========================================================================= */
export interface PlanDef {
  id: Plan;
  name: string; // 中文源串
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
    name: "免费",
    priceMonthly: 0,
    priceYearlyPerMonth: 0,
    tagline: "体验核心功能，仅模拟盘",
    features: ["1 个交易机器人", "3 个策略 · 10 次回测 / 月", "每月 20 次 AI 分析", "仅 Dry-run 模拟盘"],
    limits: { bots: "1", strategies: "3", aiAnalysis: "20", backtests: "10 / 月" },
  },
  {
    id: "pro",
    name: "专业版",
    priceMonthly: 49,
    priceYearlyPerMonth: 41,
    tagline: "面向认真交易者的完整能力",
    features: ["最多 10 个交易机器人", "20 个策略 · 无限回测", "每月 300 次 AI 分析", "实盘交易 · 多交易所"],
    highlight: true,
    limits: { bots: "10", strategies: "20", aiAnalysis: "300", backtests: "无限制" },
  },
  {
    id: "team",
    name: "团队版",
    priceMonthly: 149,
    priceYearlyPerMonth: 124,
    tagline: "团队协作、更高额度与优先支持",
    features: ["无限交易机器人", "无限策略与回测", "每月 2000 次 AI 分析", "实盘 · 团队协作 · 优先支持"],
    limits: { bots: "无限", strategies: "无限", aiAnalysis: "2000", backtests: "无限制" },
  },
];

export function planById(id: Plan): PlanDef {
  return PLANS.find((p) => p.id === id) ?? PLANS[0];
}

export const PLAN_ORDER: Record<Plan, number> = { free: 0, pro: 1, team: 2 };

/** 当前套餐的本月用量条（mock 使用量按套餐上限给出占比）。 */
export interface UsageBar {
  label: string;
  value: string;
  width: string;
  color: string;
}

export function usageForPlan(id: Plan): UsageBar[] {
  if (id === "free") {
    return [
      { label: "交易机器人", value: "1 / 1", width: "100%", color: "var(--warn)" },
      { label: "策略", value: "2 / 3", width: "66%", color: "var(--blue)" },
      { label: "AI 分析次数", value: "14 / 20", width: "70%", color: "var(--warn)" },
      { label: "回测任务", value: "6 / 10", width: "60%", color: "var(--success)" },
    ];
  }
  if (id === "team") {
    return [
      { label: "交易机器人", value: "12 / 无限", width: "30%", color: "var(--brand)" },
      { label: "策略", value: "28 / 无限", width: "30%", color: "var(--blue)" },
      { label: "AI 分析次数", value: "640 / 2000", width: "32%", color: "var(--brand)" },
      { label: "回测任务", value: "无限制", width: "100%", color: "var(--success)" },
    ];
  }
  return [
    { label: "交易机器人", value: "2 / 10", width: "20%", color: "var(--brand)" },
    { label: "策略", value: "4 / 20", width: "20%", color: "var(--blue)" },
    { label: "AI 分析次数", value: "186 / 300", width: "62%", color: "var(--warn)" },
    { label: "回测任务", value: "无限制", width: "100%", color: "var(--success)" },
  ];
}
