/* =========================================================================
   Market Detail 行情详情页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份同
   key 文案，互不引用。通用按钮/状态/表头复用 common.*，不在此重复登记。
   见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    "marketDetail.subtitle": "Bitcoin · Binance · 现货",
    "marketDetail.modeDry": "Dry-run 模拟盘",
    "marketDetail.aiAnalysis": "AI 分析 →",
    /* 图表切换 seg */
    "marketDetail.candles": "蜡烛",
    "marketDetail.area": "面积",
    "marketDetail.depth": "深度",
    /* 订单簿 */
    "marketDetail.orderBook": "订单簿",
    "marketDetail.group05": "聚合 0.5",
    "marketDetail.priceUsdt": "价格 USDT",
    "marketDetail.sizeBtc": "数量 BTC",
    "marketDetail.cumulative": "累计",
    "marketDetail.bids53": "买盘 53%",
    /* 成交 tape */
    "marketDetail.recentTrades": "成交",
    /* AI 快照 */
    "marketDetail.confidence72": "信心 72%",
    "marketDetail.entryZone": "入场区间",
    "marketDetail.stopLoss": "止损",
    "marketDetail.takeProfit": "止盈",
    "marketDetail.fullReport": "完整报告 →",
    /* 关联 Bot */
    "marketDetail.linkedBots": "关联 Bot",
    "marketDetail.positions2": "2 持仓",
    "marketDetail.createBotForPair": "+ 用该交易对创建 Bot",
    "marketDetail.signals24h": "信号 (24h)",
    "marketDetail.signalsCount": "3 个 · 2 Long",
    "marketDetail.linkedStrategy": "关联策略",
  },
  en: {
    "marketDetail.subtitle": "Bitcoin · Binance · Spot",
    "marketDetail.modeDry": "Dry-run",
    "marketDetail.aiAnalysis": "AI analysis →",
    "marketDetail.candles": "Candles",
    "marketDetail.area": "Area",
    "marketDetail.depth": "Depth",
    "marketDetail.orderBook": "Order Book",
    "marketDetail.group05": "Group 0.5",
    "marketDetail.priceUsdt": "Price USDT",
    "marketDetail.sizeBtc": "Size BTC",
    "marketDetail.cumulative": "Cumulative",
    "marketDetail.bids53": "Bids 53%",
    "marketDetail.recentTrades": "Recent Trades",
    "marketDetail.confidence72": "Confidence 72%",
    "marketDetail.entryZone": "Entry zone",
    "marketDetail.stopLoss": "Stop loss",
    "marketDetail.takeProfit": "Take profit",
    "marketDetail.fullReport": "Full report →",
    "marketDetail.linkedBots": "Linked Bots",
    "marketDetail.positions2": "2 positions",
    "marketDetail.createBotForPair": "+ Create a bot for this pair",
    "marketDetail.signals24h": "Signals (24h)",
    "marketDetail.signalsCount": "3 · 2 Long",
    "marketDetail.linkedStrategy": "Linked strategy",
  },
} as const;
