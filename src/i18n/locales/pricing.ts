/* =========================================================================
   定价页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份同 key 文案，互不引用。
   套餐名 / 标语 / 特性与升级 / 降级文案复用 subscription.*；通用按钮复用 common.*，
   不在此重复登记。见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    "pricing.title": "定价",
    "pricing.subtitle": "选择适合你的套餐 · 模拟流程，不涉及真实支付",
    "pricing.popular": "推荐",
    "pricing.perMonth": "月",
    "pricing.currentPlan": "当前方案",
    "pricing.freeForever": "永久免费",
    "pricing.billedMonthly": "按月计费",
    "pricing.billedYearly": "按年计费 · 省 2 个月",
    "pricing.toggleMonthly": "按月",
    "pricing.toggleYearly": "按年",
    "pricing.save2Months": "省 2 个月",
    "pricing.demoNotice":
      "当前为演示环境，套餐切换为模拟操作，不会产生任何真实扣费或支付。接入真实计费后，将由后端与支付服务完成下单与发票。",
  },
  en: {
    "pricing.title": "Pricing",
    "pricing.subtitle": "Choose the plan that fits · simulated, no real payment",
    "pricing.popular": "Popular",
    "pricing.perMonth": "mo",
    "pricing.currentPlan": "Current plan",
    "pricing.freeForever": "Free forever",
    "pricing.billedMonthly": "Billed monthly",
    "pricing.billedYearly": "Billed yearly · save 2 months",
    "pricing.toggleMonthly": "Monthly",
    "pricing.toggleYearly": "Yearly",
    "pricing.save2Months": "Save 2 months",
    "pricing.demoNotice":
      "This is a demo environment — plan changes are simulated and never incur a real charge or payment. Once real billing is connected, checkout and invoicing will be handled by the backend and payment service.",
  },
} as const;
