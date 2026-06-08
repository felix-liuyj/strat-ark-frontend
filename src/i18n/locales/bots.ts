/* =========================================================================
   Bots 机器人列表页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份同 key
   文案，互不引用。通用按钮/状态/表头复用 common.*（common.start / common.pause /
   common.view / th.mode / th.status / th.actions），不在此重复登记。
   见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    "bots.title": "机器人控制",
    "bots.subtitle": "统一管理交易机器人，从模拟盘到实盘执行全流程可追踪",
    "bots.modeDry": "模拟盘",
    "bots.createBot": "+ 创建机器人",
    /* KPI 指标卡 */
    "bots.kpiActive": "运行中机器人",
    "bots.dryLiveSummary": "2 个模拟盘 · 0 个实盘",
    "bots.kpiTodayPnl": "今日盈亏",
    "bots.total": "合计",
    "bots.kpiOpenTrades": "当前持仓",
    "bots.totalExposure": "总敞口",
    "bots.kpiRiskStatus": "风险状态",
    "bots.allNormal": "全部正常",
    /* 工具栏 */
    "bots.searchBot": "搜索机器人…",
    /* 状态筛选 chip（含全部，复刻 STATUS_FILTERS） */
    "bots.filterAll": "全部",
    "bots.filterRunning": "运行中",
    "bots.filterDry": "模拟盘",
    "bots.filterStopped": "已停止",
    /* 表头（页面专属，非通用 th.*） */
    "bots.thBot": "机器人",
    "bots.thStrategy": "策略",
    "bots.thExchange": "交易所",
    "bots.thTodayReturn": "今日收益",
    "bots.thPositions": "持仓",
    /* 暂停 / 启动确认 */
    "bots.startBody": "将以模拟盘模式启动该机器人。",
    "bots.pauseBody": "将暂停该机器人，当前持仓保持不变，可随时恢复。",
    "bots.restartBody": "将重启该机器人容器，当前持仓保持不变。",
    "bots.actionQuestion": "？",
    "bots.startedToast": "已启动 · 模拟盘",
    "bots.pausedToast": "已暂停",
    "bots.restartedToast": "已重启",
    "bots.restart": "重启",
    /* 风险声明 */
    "bots.riskNote":
      "每个机器人独立容器与配置，由平台统一编排。切换实盘需完成模拟盘验证、通过风控检查并确认风险声明。紧急停止按钮在机器人详情页固定展示。",
  },
  en: {
    "bots.title": "Bot Control",
    "bots.subtitle": "Manage all trading bots, fully traceable from dry-run to live execution",
    "bots.modeDry": "Dry-run",
    "bots.createBot": "+ Create Bot",
    "bots.kpiActive": "Active Bots",
    "bots.dryLiveSummary": "2 Dry-run · 0 Live",
    "bots.kpiTodayPnl": "Today PnL",
    "bots.total": "total",
    "bots.kpiOpenTrades": "Open Trades",
    "bots.totalExposure": "Total exposure",
    "bots.kpiRiskStatus": "Risk Status",
    "bots.allNormal": "All normal",
    "bots.searchBot": "Search bots…",
    "bots.filterAll": "All",
    "bots.filterRunning": "Running",
    "bots.filterDry": "Dry-run",
    "bots.filterStopped": "Stopped",
    "bots.thBot": "Bot",
    "bots.thStrategy": "Strategy",
    "bots.thExchange": "Exchange",
    "bots.thTodayReturn": "Today's return",
    "bots.thPositions": "Positions",
    "bots.startBody": "Starts this bot in Dry-run paper-trading mode.",
    "bots.pauseBody": "Pauses this bot; open positions are unchanged and can resume anytime.",
    "bots.restartBody": "Restarts this bot's container; open positions are unchanged.",
    "bots.actionQuestion": "?",
    "bots.startedToast": "Started · Dry-run",
    "bots.pausedToast": "Paused",
    "bots.restartedToast": "Restarted",
    "bots.restart": "Restart",
    "bots.riskNote":
      "Each bot runs in its own container and config, orchestrated by the platform. Switching to live requires a completed dry-run, passing risk checks and confirming the risk disclosure. The emergency-stop button is pinned on the bot detail page.",
  },
} as const;
