/* =========================================================================
   Settings 设置页 i18n 分片。「共同 key + 语言隔离」：zh / en 两份同 key 文案，
   互不引用。通用项复用 common.*（common.saveChanges / common.testConnection /
   common.export / common.clear / status.connected），不在此重复登记。
   用户可见文案按当前语言展示，技术缩写作为必要专有词保留。见 [[i18n-architecture]]。
   ========================================================================= */
export const dict = {
  zh: {
    /* ---- Topbar ---- */
    "settings.title": "设置",
    "settings.subtitle": "平台配置 · LLM 模型 · 外观与数据",
    "settings.savedToast": "设置已保存",

    /* ---- Tabs ---- */
    "settings.tabLlm": "LLM 模型",
    "settings.tabPrompt": "提示词模板",
    "settings.tabAppearance": "外观",
    "settings.tabData": "数据",

    /* ---- General：偏好设置 ---- */
    "settings.preferences": "偏好设置",
    "settings.uiLanguage": "界面语言",
    "settings.langZh": "简体中文",
    "settings.timezone": "时区",
    "settings.tzBeijing": "UTC+8 北京",
    "settings.defaultExchange": "默认交易所",
    "settings.quoteCurrency": "计价货币",

    /* ---- General：行为 ---- */
    "settings.behavior": "行为",
    "settings.confirmLive": "实盘操作二次确认",
    "settings.confirmLiveDesc": "启动实盘、修改参数、紧急停止前要求确认。",
    "settings.defaultDryRun": "默认以模拟盘创建机器人",
    "settings.defaultDryRunDesc": "新建机器人默认进入模拟盘模式。",
    "settings.showRiskBanner": "显示风险提示横幅",
    "settings.showRiskBannerDesc": "在交易相关页面顶部展示风险声明。",

    /* ---- LLM：模型网关 ---- */
    "settings.modelGateway": "模型网关",
    "settings.gatewayDesc": "TradingAgents 多智能体分析所使用的语言模型配置。建议使用低温度以提升判断稳定性。",
    "settings.localSelfHosted": "本地 / 自托管",
    "settings.provider": "服务商",
    "settings.analysisModel": "分析模型",
    "settings.temperature": "温度",
    "settings.maxTokens": "最大令牌数",
    "settings.apiEndpoint": "API 端点",
    "settings.apiKey": "API 密钥",
    "settings.claudeSonnetRec": "claude-sonnet (推荐)",
    "settings.gatewayOkToast": "模型网关连接正常 · 142ms",

    /* ---- LLM：用量 ---- */
    "settings.usage": "本月用量",
    "settings.tokensUsed": "令牌消耗",
    "settings.analyses": "分析次数",

    /* ---- Prompt 模板 ---- */
    "settings.promptTemplates": "提示词模板",
    "settings.newTemplate": "+ 新建模板",
    "settings.tplFull": "综合市场分析",
    "settings.tplFullDesc": "8 个智能体协作 · 默认模板",
    "settings.tplEnabled": "启用",
    "settings.tplTechnical": "技术面分析",
    "settings.tplTechnicalDesc": "仅技术指标与价格结构",
    "settings.tplBackup": "备用",
    "settings.tplBacktest": "回测复盘",
    "settings.tplBacktestDesc": "解释回测结果与改进建议",
    "settings.tplRisk": "风险摘要",
    "settings.tplRiskDesc": "生成机器人风险评估摘要",

    /* ---- Appearance：主题 ---- */
    "settings.theme": "主题",
    "settings.colorScheme": "配色模式",
    "settings.colorSchemeDesc": "深色金融科技风（推荐用于数据密集界面）。",
    "settings.dark": "深色",
    "settings.light": "浅色",
    "settings.followSystem": "跟随系统",
    "settings.accent": "品牌强调色",
    "settings.accentDesc": "用于关键按钮与高亮状态。",
    "settings.density": "信息密度",
    "settings.densityDesc": "紧凑模式可在一屏展示更多数据。",
    "settings.comfortable": "舒适",
    "settings.standard": "标准",
    "settings.compact": "紧凑",
    "settings.reduceMotion": "减弱动效",
    "settings.reduceMotionDesc": "关闭页面转场与微交互动画（无障碍）。",

    /* ---- Data ---- */
    "settings.data": "数据",
    "settings.exportTrades": "导出交易记录",
    "settings.exportTradesDesc": "下载全部交易与回测数据（CSV / JSON）。",
    "settings.exportStartedToast": "已开始导出 · 数据将打包下载",
    "settings.clearCache": "清除行情缓存",
    "settings.clearCacheDesc": "清除本地缓存的 K 线与指标数据。",
    "settings.clearCacheTitle": "清除行情缓存？",
    "settings.clearCacheBody": "将清除本地缓存的 K 线与指标数据，下次访问会重新拉取。",
    "settings.cacheClearedToast": "行情缓存已清除",
    "settings.auditRetention": "审计日志保留",
    "settings.auditRetentionDesc": "交易操作审计日志保留时长。",
    "settings.retain90d": "90 天",
    "settings.retain1y": "1 年",
    "settings.retainForever": "永久",

    /* ---- Danger Zone ---- */
    "settings.clearAllBots": "清除全部机器人与策略",
    "settings.clearAllBotsDesc": "永久删除所有机器人与策略配置，不可撤销。",
    "settings.clearAllBotsTitle": "清除全部机器人与策略？",
    "settings.clearAllBotsBody": "将永久删除所有机器人与策略配置，此操作不可撤销。",
    "settings.clearAllBtn": "清除全部",
    "settings.clearAllOk": "全部清除",
    "settings.clearedAllToast": "已清除全部机器人与策略",
    "settings.dangerZone": "危险操作",
  },
  en: {
    /* ---- Topbar ---- */
    "settings.title": "Settings",
    "settings.subtitle": "Platform config · LLM models · appearance & data",
    "settings.savedToast": "Settings saved",

    /* ---- Tabs ---- */
    "settings.tabLlm": "LLM model",
    "settings.tabPrompt": "Prompt templates",
    "settings.tabAppearance": "Appearance",
    "settings.tabData": "Data",

    /* ---- General：偏好设置 ---- */
    "settings.preferences": "Preferences",
    "settings.uiLanguage": "Interface language",
    "settings.langZh": "Simplified Chinese",
    "settings.timezone": "Timezone",
    "settings.tzBeijing": "UTC+8 Beijing",
    "settings.defaultExchange": "Default exchange",
    "settings.quoteCurrency": "Quote currency",

    /* ---- General：行为 ---- */
    "settings.behavior": "Behavior",
    "settings.confirmLive": "Second confirmation for live actions",
    "settings.confirmLiveDesc": "Require confirmation before going live, changing parameters or emergency-stopping.",
    "settings.defaultDryRun": "Bots are created in Dry-run by default",
    "settings.defaultDryRunDesc": "New bots start in paper-trading mode by default.",
    "settings.showRiskBanner": "Show risk banner",
    "settings.showRiskBannerDesc": "Show a risk disclosure at the top of trading-related pages.",

    /* ---- LLM：模型网关 ---- */
    "settings.modelGateway": "Model Gateway",
    "settings.gatewayDesc":
      "Language-model configuration used by TradingAgents multi-agent analysis. A low temperature is recommended for more stable judgments.",
    "settings.localSelfHosted": "Local / self-hosted",
    "settings.provider": "Provider",
    "settings.analysisModel": "Analysis model",
    "settings.temperature": "Temperature",
    "settings.maxTokens": "Max Tokens",
    "settings.apiEndpoint": "API Endpoint",
    "settings.apiKey": "API Key",
    "settings.claudeSonnetRec": "claude-sonnet (recommended)",
    "settings.gatewayOkToast": "Model gateway connected · 142ms",

    /* ---- LLM：用量 ---- */
    "settings.usage": "Usage (this month)",
    "settings.tokensUsed": "Tokens used",
    "settings.analyses": "Analyses",

    /* ---- Prompt 模板 ---- */
    "settings.promptTemplates": "Prompt Templates",
    "settings.newTemplate": "+ New template",
    "settings.tplFull": "Full Analysis",
    "settings.tplFullDesc": "8 agents collaborating · default template",
    "settings.tplEnabled": "Enabled",
    "settings.tplTechnical": "Technical Only",
    "settings.tplTechnicalDesc": "Technical indicators and price structure only",
    "settings.tplBackup": "Backup",
    "settings.tplBacktest": "Backtest Review",
    "settings.tplBacktestDesc": "Explain backtest results and improvement suggestions",
    "settings.tplRisk": "Risk Summary",
    "settings.tplRiskDesc": "Generate bot risk-assessment summary",

    /* ---- Appearance：主题 ---- */
    "settings.theme": "Theme",
    "settings.colorScheme": "Color scheme",
    "settings.colorSchemeDesc": "Dark fintech style (recommended for data-dense interfaces).",
    "settings.dark": "Dark",
    "settings.light": "Light",
    "settings.followSystem": "Follow system",
    "settings.accent": "Brand accent",
    "settings.accentDesc": "Used for key buttons and highlighted states.",
    "settings.density": "Information density",
    "settings.densityDesc": "Compact mode fits more data on one screen.",
    "settings.comfortable": "Comfortable",
    "settings.standard": "Standard",
    "settings.compact": "Compact",
    "settings.reduceMotion": "Reduce motion",
    "settings.reduceMotionDesc": "Disable page transitions and micro-interaction animations (accessibility).",

    /* ---- Data ---- */
    "settings.data": "Data",
    "settings.exportTrades": "Export trades",
    "settings.exportTradesDesc": "Download all trade and backtest data (CSV / JSON).",
    "settings.exportStartedToast": "Export started · data will be packaged for download",
    "settings.clearCache": "Clear market cache",
    "settings.clearCacheDesc": "Clear locally cached candlestick and indicator data.",
    "settings.clearCacheTitle": "Clear market cache?",
    "settings.clearCacheBody": "Clears locally cached candlestick and indicator data; it will be re-fetched on next visit.",
    "settings.cacheClearedToast": "Market cache cleared",
    "settings.auditRetention": "Audit log retention",
    "settings.auditRetentionDesc": "How long trade-action audit logs are kept.",
    "settings.retain90d": "90 days",
    "settings.retain1y": "1 year",
    "settings.retainForever": "Forever",

    /* ---- Danger Zone ---- */
    "settings.clearAllBots": "Clear all bots & strategies",
    "settings.clearAllBotsDesc": "Permanently deletes all bots and strategy configs. This cannot be undone.",
    "settings.clearAllBotsTitle": "Clear all bots & strategies?",
    "settings.clearAllBotsBody": "Permanently deletes all bots and strategy configs. This cannot be undone.",
    "settings.clearAllBtn": "Clear all",
    "settings.clearAllOk": "Clear all",
    "settings.clearedAllToast": "All bots & strategies cleared",
    "settings.dangerZone": "Danger Zone",
  },
} as const;
