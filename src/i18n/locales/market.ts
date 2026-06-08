/* =========================================================================
   Market 行情页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份同 key 文案，
   互不引用。通用按钮/状态/表头复用 common.*，不在此重复登记。
   见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    "market.title": "行情",
    "market.subtitle": "实时行情与市场概览 · 数据延迟约 2s",
    "market.modeDry": "模拟盘",
    "market.detail": "详情",
    "market.btcVenue": "比特币 · Binance",
    /* 自选过滤 chips */
    "market.tab.all": "全部",
    "market.tab.spot": "现货",
    "market.tab.futures": "合约",
    /* 市场 KPI */
    "market.totalCap": "总市值",
    "market.volume24h": "成交额",
    "market.btcDominance": "占比",
    "market.fearGreed": "情绪",
    "market.greed": "贪婪",
    "market.extremeFear": "极度恐惧",
    "market.fear": "恐惧",
    "market.neutral": "中性",
    "market.extremeGreed": "极度贪婪",
    /* 涨跌榜 */
    "market.topMovers": "涨跌榜",
    "market.gainers": "涨幅",
    "market.losers": "跌幅",
    /* 自选行情 */
    "market.watchlist": "自选行情",
    "market.volume24hCol": "24h 成交额",
    "market.trend7d": "7D 走势",
    "market.aiSignal": "AI 信号",
    "market.signal.avoid": "规避",
    /* 热力图 */
    "market.heatmap": "热力图",
    "market.by24hChange": "按 24h 涨跌幅",
  },
  en: {
    "market.title": "Market",
    "market.subtitle": "Live quotes & market overview · ~2s delay",
    "market.modeDry": "Dry-run",
    "market.detail": "Detail",
    "market.btcVenue": "Bitcoin · Binance",
    "market.tab.all": "All",
    "market.tab.spot": "Spot",
    "market.tab.futures": "Futures",
    "market.totalCap": "Total Market Cap",
    "market.volume24h": "24h Volume",
    "market.btcDominance": "BTC Dominance",
    "market.fearGreed": "Fear & Greed",
    "market.greed": "Greed",
    "market.extremeFear": "Extreme Fear",
    "market.fear": "Fear",
    "market.neutral": "Neutral",
    "market.extremeGreed": "Extreme Greed",
    "market.topMovers": "Top Movers",
    "market.gainers": "Gainers",
    "market.losers": "Losers",
    "market.watchlist": "Watchlist",
    "market.volume24hCol": "24h Volume",
    "market.trend7d": "7D Trend",
    "market.aiSignal": "AI Signal",
    "market.signal.avoid": "Avoid",
    "market.heatmap": "Market Heatmap",
    "market.by24hChange": "By 24h change",
  },
} as const;
