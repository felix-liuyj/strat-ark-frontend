/* =========================================================================
   Market Detail 行情详情页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份同
   key 文案，互不引用。通用按钮/状态/表头复用 common.*，不在此重复登记。
   见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    "marketDetail.subtitle": "实时行情详情",
    "marketDetail.modeDry": "模拟盘",
    "marketDetail.backToMarket": "行情",
    "marketDetail.aiAnalysis": "AI 分析",
    "marketDetail.high24h": "24h 高点",
    "marketDetail.low24h": "24h 低点",
    "marketDetail.vol24h": "24h 成交额",
    "marketDetail.funding": "资金费率",
    "marketDetail.openInterest": "未平仓量",
    /* 图表切换 seg */
    "marketDetail.candles": "蜡烛",
    "marketDetail.area": "面积",
    "marketDetail.depth": "深度",
    /* 订单簿 */
    "marketDetail.orderBook": "订单簿",
    "marketDetail.group05": "聚合 0.5",
    "marketDetail.cumulative": "累计",
    /* 订单簿买盘占比前缀（后接百分比，如「买盘 53%」） */
    "marketDetail.bids": "买盘",
    /* 成交 tape */
    "marketDetail.recentTrades": "成交",
    /* AI 快照 */
    "marketDetail.aiSnapshot": "AI 快照",
    "marketDetail.trendUp": "趋势向上",
    /* AI 快照信心前缀（后接后端返回的百分比） */
    "marketDetail.confidence": "信心",
    /* AI 快照趋势前缀（后接趋势文案） */
    "marketDetail.trend": "趋势",
    /* 趋势取值映射 */
    "marketDetail.trendValueUp": "向上",
    "marketDetail.trendValueDown": "向下",
    "marketDetail.trendValueFlat": "震荡",
    "marketDetail.entryZone": "入场区间",
    "marketDetail.stopLoss": "止损",
    "marketDetail.takeProfit": "止盈",
    "marketDetail.fullReport": "完整报告",
    /* 关联 Bot */
    "marketDetail.linkedBots": "关联机器人",
    "marketDetail.positionsUnit": "持仓",
    "marketDetail.noLinkedBots": "该交易对暂无关联机器人",
    "marketDetail.createBotForPair": "+ 用该交易对创建机器人",
    "marketDetail.signals24h": "信号 (24h)",
    "marketDetail.linkedStrategy": "关联策略",
  },
  en: {
    "marketDetail.subtitle": "Live market detail",
    "marketDetail.modeDry": "Dry-run",
    "marketDetail.backToMarket": "Market",
    "marketDetail.aiAnalysis": "AI analysis",
    "marketDetail.high24h": "24h High",
    "marketDetail.low24h": "24h Low",
    "marketDetail.vol24h": "24h Vol",
    "marketDetail.funding": "Funding",
    "marketDetail.openInterest": "Open Interest",
    "marketDetail.candles": "Candles",
    "marketDetail.area": "Area",
    "marketDetail.depth": "Depth",
    "marketDetail.orderBook": "Order Book",
    "marketDetail.group05": "Group 0.5",
    "marketDetail.cumulative": "Cumulative",
    "marketDetail.bids": "Bids",
    "marketDetail.recentTrades": "Recent Trades",
    "marketDetail.aiSnapshot": "AI Snapshot",
    "marketDetail.trendUp": "Trend up",
    "marketDetail.confidence": "Confidence",
    "marketDetail.trend": "Trend",
    "marketDetail.trendValueUp": "Up",
    "marketDetail.trendValueDown": "Down",
    "marketDetail.trendValueFlat": "Range",
    "marketDetail.entryZone": "Entry zone",
    "marketDetail.stopLoss": "Stop loss",
    "marketDetail.takeProfit": "Take profit",
    "marketDetail.fullReport": "Full report",
    "marketDetail.linkedBots": "Linked Bots",
    "marketDetail.positionsUnit": "positions",
    "marketDetail.noLinkedBots": "No bots linked to this pair",
    "marketDetail.createBotForPair": "+ Create a bot for this pair",
    "marketDetail.signals24h": "Signals (24h)",
    "marketDetail.linkedStrategy": "Linked strategy",
  },
} as const;
