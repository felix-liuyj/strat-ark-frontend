/* =========================================================================
   Signal Center 信号中心页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份
   同 key 文案，互不引用。通用按钮/状态/表头复用 common.*（common.approve /
   common.reject / common.view / th.* 等），不在此重复登记。见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    "signals.title": "Signal Center 信号中心",
    "signals.subtitle": "集中管理 AI、策略与外部来源生成的交易信号",
    "signals.modeDry": "Dry-run 模拟盘",
    "signals.newSignal": "+ 手动创建信号",
    /* KPI 指标卡 */
    "signals.kpiPending": "Pending · 待审核",
    "signals.kpiApprovedToday": "Approved Today · 已批准",
    "signals.kpiExecuted": "Executed · 已执行",
    "signals.kpiRejected": "Rejected · 已拒绝",
    "signals.needApproval": "需人工确认",
    "signals.today": "今日",
    "signals.toTrading": "进入交易",
    "signals.riskManual": "风控 / 人工",
    /* 状态流图例 */
    "signals.statusFlow": "状态流：",
    "signals.flowGenerated": "已生成",
    "signals.flowReviewed": "已复核",
    "signals.flowRejectedExpired": "已拒绝 / 已过期",
    /* 工具栏 */
    "signals.searchPair": "搜索交易对…",
    "signals.side.long": "Long",
    "signals.side.short": "Short",
    "signals.side.neutral": "Neutral",
    /* 状态筛选 chip（含全部，复刻 STATUS_FILTERS） */
    "signals.filterAll": "全部",
    "signals.filterPending": "Pending",
    "signals.filterApproved": "Approved",
    "signals.filterExecuted": "Executed",
    "signals.filterRejected": "Rejected",
    /* 表头：入场 / 止损 / 止盈（页面专属，非通用 th.*） */
    "signals.thLevels": "入场 / 止损 / 止盈",
    /* 弹窗：详情 / 审批 / 创建 */
    "signals.detail": "信号详情",
    "signals.entryPrice": "入场价",
    "signals.confidencePct": "置信度 %",
    "signals.stopLoss": "止损",
    "signals.takeProfit": "止盈",
    "signals.approveTitle": "批准信号",
    "signals.approveQ": "？",
    "signals.approveBody":
      "批准后该信号可被策略使用。批准不等于自动下单——是否进入实盘仍受 Live Mode 流程与风控规则约束。",
    "signals.approvedToast": "信号已批准",
    "signals.rejectTitle": "拒绝信号",
    "signals.rejectBody": "拒绝后该信号将不可被策略使用，可在历史记录中查看。",
    "signals.rejectedToast": "信号已拒绝",
    "signals.createTitle": "手动创建信号",
    "signals.submit": "提交信号",
    "signals.createdToast": "信号已创建 · 待风控审核",
    /* 风险声明 */
    "signals.riskNote":
      "信号需经风控审核与人工批准后方可被策略使用。批准信号不等于自动下单——是否进入实盘仍受 Live Mode 流程与风控规则约束。",
  },
  en: {
    "signals.title": "Signal Center",
    "signals.subtitle": "Manage signals from AI, strategies and external sources in one place",
    "signals.modeDry": "Dry-run",
    "signals.newSignal": "+ New Signal",
    "signals.kpiPending": "Pending",
    "signals.kpiApprovedToday": "Approved Today",
    "signals.kpiExecuted": "Executed",
    "signals.kpiRejected": "Rejected",
    "signals.needApproval": "Needs approval",
    "signals.today": "Today",
    "signals.toTrading": "To trading",
    "signals.riskManual": "Risk / Manual",
    "signals.statusFlow": "Status flow:",
    "signals.flowGenerated": "Generated",
    "signals.flowReviewed": "Reviewed",
    "signals.flowRejectedExpired": "Rejected / Expired",
    "signals.searchPair": "Search a pair…",
    "signals.side.long": "Long",
    "signals.side.short": "Short",
    "signals.side.neutral": "Neutral",
    "signals.filterAll": "All",
    "signals.filterPending": "Pending",
    "signals.filterApproved": "Approved",
    "signals.filterExecuted": "Executed",
    "signals.filterRejected": "Rejected",
    "signals.thLevels": "Entry / Stop / Target",
    "signals.detail": "Signal detail",
    "signals.entryPrice": "Entry price",
    "signals.confidencePct": "Confidence %",
    "signals.stopLoss": "Stop loss",
    "signals.takeProfit": "Take profit",
    "signals.approveTitle": "Approve signal",
    "signals.approveQ": "?",
    "signals.approveBody":
      "Once approved, the signal can be used by strategies. Approval is not auto-execution — going live is still governed by the Live Mode flow and risk rules.",
    "signals.approvedToast": "signal approved",
    "signals.rejectTitle": "Reject signal",
    "signals.rejectBody":
      "Once rejected, the signal can no longer be used by strategies but remains visible in history.",
    "signals.rejectedToast": "signal rejected",
    "signals.createTitle": "New signal",
    "signals.submit": "Submit signal",
    "signals.createdToast": "Signal created · pending risk review",
    "signals.riskNote":
      "Signals must pass risk review and manual approval before strategies can use them. Approving a signal is not auto-execution — going live is still governed by the Live Mode flow and risk rules.",
  },
} as const;
