/* =========================================================================
   Dashboard 仪表盘页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份同 key
   文案，互不引用。通用按钮/状态/表头复用 common.*，不在此重复登记。
   见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    "dashboard.title": "仪表盘",
    "dashboard.subtitle": "交易系统总览",
    "dashboard.modeDry": "模拟盘",
    "dashboard.modeLive": "实盘",
    /* 风控横幅 */
    "dashboard.riskStatus": "风险状态",
    "dashboard.systemNormal": "系统正常",
    "dashboard.systemHealthy": "全部系统健康",
    "dashboard.dailyLossLimit": "今日亏损 / 限额",
    "dashboard.maxDrawdownLimit": "最大回撤 / 限额",
    "dashboard.singleExposure": "单币种敞口",
    "dashboard.losingStreak": "连亏次数",
    /* KPI 指标卡 */
    "dashboard.totalEquity": "总权益",
    "dashboard.today": "今日",
    "dashboard.todayPnl": "今日盈亏",
    "dashboard.pnl7d": "7日盈亏",
    "dashboard.thisWeek": "本周",
    "dashboard.maxDrawdown": "最大回撤",
    /* 权益曲线 + 回撤 */
    "dashboard.equityCurve": "权益曲线",
    "dashboard.drawdown": "回撤",
    "dashboard.peakDrawdown": "峰值回撤",
    /* AI 市场概要 */
    "dashboard.overallBias": "综合市场倾向",
    "dashboard.aiMarketSummary": "AI 市场摘要",
    "dashboard.openAiRoom": "打开 AI 投研会议室",
    "dashboard.openSignalCenter": "打开信号中心",
    /* 卡片标题 */
    "dashboard.activeBots": "交易机器人",
    "dashboard.latestSignals": "最新信号",
    "dashboard.openPositions": "当前持仓",
    "dashboard.positionsUnit": "持仓",
    /* 持仓表头（页面专属） */
    "dashboard.thEntryPrice": "开仓价",
    "dashboard.thMarkPrice": "当前价",
    "dashboard.thValue": "持仓价值",
    "dashboard.thUnrealizedPnl": "未实现盈亏",
    "dashboard.thBot": "机器人",
    /* 风险声明 footer */
    "dashboard.riskNotePrefix": "当前为 ",
    "dashboard.riskNoteSuffix":
      "，不产生真实订单。加密资产交易具有较高风险，本平台不构成投资建议，也不保证收益结果。切换实盘前需通过风控检查并确认风险声明。",
  },
  en: {
    "dashboard.title": "Dashboard",
    "dashboard.subtitle": "Trading overview",
    "dashboard.modeDry": "Dry-run",
    "dashboard.modeLive": "Live",
    "dashboard.riskStatus": "Risk Status",
    "dashboard.systemNormal": "Normal",
    "dashboard.systemHealthy": "All systems healthy",
    "dashboard.dailyLossLimit": "Daily loss / limit",
    "dashboard.maxDrawdownLimit": "Max drawdown / limit",
    "dashboard.singleExposure": "Single-asset exposure",
    "dashboard.losingStreak": "Losing streak",
    "dashboard.totalEquity": "Total Equity",
    "dashboard.today": "Today",
    "dashboard.todayPnl": "Today PnL",
    "dashboard.pnl7d": "7D PnL",
    "dashboard.thisWeek": "This week",
    "dashboard.maxDrawdown": "Max Drawdown",
    "dashboard.equityCurve": "Equity Curve",
    "dashboard.drawdown": "Drawdown",
    "dashboard.peakDrawdown": "Peak drawdown",
    "dashboard.overallBias": "Overall bias",
    "dashboard.aiMarketSummary": "AI Market Summary",
    "dashboard.openAiRoom": "Open AI Research Room",
    "dashboard.openSignalCenter": "Open Signal Center",
    "dashboard.activeBots": "Active Bots",
    "dashboard.latestSignals": "Latest Signals",
    "dashboard.openPositions": "Open Positions",
    "dashboard.positionsUnit": "positions",
    "dashboard.thEntryPrice": "Entry",
    "dashboard.thMarkPrice": "Mark",
    "dashboard.thValue": "Value",
    "dashboard.thUnrealizedPnl": "Unrealized PnL",
    "dashboard.thBot": "Bot",
    "dashboard.riskNotePrefix": "Currently in ",
    "dashboard.riskNoteSuffix":
      " mode; no real orders are placed. Crypto trading carries significant risk; this platform is not investment advice and guarantees no returns. Pass risk checks and confirm the risk disclosure before switching to live.",
  },
} as const;
