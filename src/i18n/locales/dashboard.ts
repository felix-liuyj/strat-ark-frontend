/* =========================================================================
   Dashboard 仪表盘页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份同 key
   文案，互不引用。通用按钮/状态/表头复用 common.*，不在此重复登记。
   见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    "dashboard.subtitle": "交易系统总览 · 2026-06-06 10:30 UTC+8",
    "dashboard.modeDry": "Dry-run 模拟盘",
    /* 风控横幅 */
    "dashboard.riskStatus": "风险状态",
    "dashboard.systemNormal": "系统正常",
    "dashboard.dailyLossLimit": "今日亏损 / 限额",
    "dashboard.maxDrawdownLimit": "最大回撤 / 限额",
    "dashboard.singleExposure": "单币种敞口",
    "dashboard.losingStreak": "连亏次数",
    /* KPI 指标卡 */
    "dashboard.totalEquity": "总权益",
    "dashboard.today": "今日",
    "dashboard.todayPnl": "今日盈亏",
    "dashboard.tradesCount": "14 笔交易",
    "dashboard.pnl7d": "7日盈亏",
    "dashboard.thisWeek": "本周",
    "dashboard.maxDrawdown": "最大回撤",
    "dashboard.drawdownPeak": "峰值 $264,300 · 30D",
    /* 权益曲线 + 回撤 */
    "dashboard.equityCurve": "权益曲线",
    "dashboard.drawdown": "回撤",
    "dashboard.peakDrawdown": "峰值回撤",
    /* AI 市场概要 */
    "dashboard.overallBias": "综合市场倾向",
    "dashboard.btcLed": "BTC 主导，ALT 跟随偏弱",
    "dashboard.aiSummaryBody":
      "BTC 维持上升趋势但短期动量走弱；情绪面中性偏多，建议保持中等仓位并关注 66.5K 支撑。",
    "dashboard.openAiRoom": "打开 AI Research Room →",
    /* 卡片标题 */
    "dashboard.activeBots": "交易机器人",
    "dashboard.positions2": "2 持仓",
    "dashboard.positions1": "1 持仓",
    "dashboard.positions0": "0 持仓",
    "dashboard.latestSignals": "最新信号",
    "dashboard.openPositions": "当前持仓",
    "dashboard.positionsSummary": "3 个持仓 · 总敞口 $42,180",
    /* 持仓表头（页面专属） */
    "dashboard.thEntryPrice": "开仓价",
    "dashboard.thMarkPrice": "当前价",
    "dashboard.thValue": "持仓价值",
    "dashboard.thUnrealizedPnl": "未实现盈亏",
    /* 风险声明 footer */
    "dashboard.riskNotePrefix": "当前为 ",
    "dashboard.riskNoteSuffix":
      "，不产生真实订单。加密资产交易具有较高风险，本平台不构成投资建议，也不保证收益结果。切换实盘前需通过风控检查并确认风险声明。",
  },
  en: {
    "dashboard.subtitle": "Trading overview · 2026-06-06 10:30 UTC+8",
    "dashboard.modeDry": "Dry-run",
    "dashboard.riskStatus": "Risk Status",
    "dashboard.systemNormal": "Normal",
    "dashboard.dailyLossLimit": "Daily loss / limit",
    "dashboard.maxDrawdownLimit": "Max drawdown / limit",
    "dashboard.singleExposure": "Single-asset exposure",
    "dashboard.losingStreak": "Losing streak",
    "dashboard.totalEquity": "Total Equity",
    "dashboard.today": "Today",
    "dashboard.todayPnl": "Today PnL",
    "dashboard.tradesCount": "14 trades",
    "dashboard.pnl7d": "7D PnL",
    "dashboard.thisWeek": "This week",
    "dashboard.maxDrawdown": "Max Drawdown",
    "dashboard.drawdownPeak": "Peak $264,300 · 30D",
    "dashboard.equityCurve": "Equity Curve",
    "dashboard.drawdown": "Drawdown",
    "dashboard.peakDrawdown": "Peak drawdown",
    "dashboard.overallBias": "Overall bias",
    "dashboard.btcLed": "BTC-led, altcoins lagging",
    "dashboard.aiSummaryBody":
      "BTC holds its uptrend but short-term momentum is fading; sentiment is mildly bullish — keep a moderate position and watch 66.5K support.",
    "dashboard.openAiRoom": "Open AI Research Room →",
    "dashboard.activeBots": "Active Bots",
    "dashboard.positions2": "2 positions",
    "dashboard.positions1": "1 position",
    "dashboard.positions0": "0 positions",
    "dashboard.latestSignals": "Latest Signals",
    "dashboard.openPositions": "Open Positions",
    "dashboard.positionsSummary": "3 positions · total exposure $42,180",
    "dashboard.thEntryPrice": "Entry",
    "dashboard.thMarkPrice": "Mark",
    "dashboard.thValue": "Value",
    "dashboard.thUnrealizedPnl": "Unrealized PnL",
    "dashboard.riskNotePrefix": "Currently in ",
    "dashboard.riskNoteSuffix":
      " mode — no real orders are placed. Crypto trading carries significant risk; this platform is not investment advice and guarantees no returns. Pass risk checks and confirm the risk disclosure before switching to live.",
  },
} as const;
