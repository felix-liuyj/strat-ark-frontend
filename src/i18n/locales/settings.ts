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
    "settings.apiKeyPlaceholder": "粘贴密钥（留空表示不修改）",

    /* ---- LLM：用量配额 ---- */
    "settings.usage": "本月配额",
    "settings.tokenQuota": "令牌配额 / 月",
    "settings.analysisQuota": "分析次数 / 月",

    /* ---- Prompt 模板 ---- */
    "settings.promptTemplates": "提示词模板",
    "settings.newTemplate": "+ 新建模板",
    "settings.editTemplate": "编辑模板",
    "settings.tplEnabled": "启用",
    "settings.tplBackup": "备用",
    "settings.tplNoDesc": "暂无说明",
    "settings.tplName": "模板名称",
    "settings.tplNamePh": "例如：综合市场分析",
    "settings.tplDesc": "模板说明",
    "settings.tplContent": "模板正文",
    "settings.tplContentPh": "描述本模板用于何种分析及输出要求…",
    "settings.tplEnable": "设为启用模板",
    "settings.tplEnableDesc": "启用后将停用其它模板，用于实际分析。",
    "settings.tplNameRequired": "模板名称不能为空",
    "settings.tplCreateSubtitle": "新建一个用于多智能体分析的提示词模板。",
    "settings.tplEditSubtitle": "修改模板名称、说明、正文与启用状态。",
    "settings.tplCreatedToast": "模板已创建",
    "settings.tplUpdatedToast": "模板已更新",
    "settings.tplDeletedToast": "模板已删除",
    "settings.tplDeleteBody": "将永久删除该提示词模板，此操作不可撤销。",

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
    "settings.exportTradesDesc": "下载交易与回测记录。",
    "settings.exportStartedToast": "已请求下载文件",
    "settings.tabGeneral": "通用",
    "settings.exporting": "正在导出",
    "settings.clearing": "正在清除",
    "settings.exportFailed": "无法下载文件，请稍后重试",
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
    "settings.clearAllBotsDesc": "请先停止机器人并移除已创建的实例。",
    "settings.clearAllBotsTitle": "清除全部机器人与策略？",
    "settings.clearAllBotsBody": "将永久删除你的机器人、自定义策略及版本。交易和回测记录会保留。",
    "settings.clearAllBtn": "清除全部",
    "settings.clearAllOk": "全部清除",
    "settings.clearedAllToast": "已清除机器人和自定义策略",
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
    "settings.apiKeyPlaceholder": "Paste API Key (leave blank to keep unchanged)",

    /* ---- LLM：用量配额 ---- */
    "settings.usage": "Quota (this month)",
    "settings.tokenQuota": "Token quota / month",
    "settings.analysisQuota": "Analyses / month",

    /* ---- Prompt 模板 ---- */
    "settings.promptTemplates": "Prompt Templates",
    "settings.newTemplate": "+ New template",
    "settings.editTemplate": "Edit template",
    "settings.tplEnabled": "Enabled",
    "settings.tplBackup": "Backup",
    "settings.tplNoDesc": "No description",
    "settings.tplName": "Template name",
    "settings.tplNamePh": "e.g. Full Market Analysis",
    "settings.tplDesc": "Description",
    "settings.tplContent": "Template content",
    "settings.tplContentPh": "Describe what this template analyzes and its output requirements…",
    "settings.tplEnable": "Set as active template",
    "settings.tplEnableDesc": "Enabling this disables other templates; used for live analysis.",
    "settings.tplNameRequired": "Template name is required",
    "settings.tplCreateSubtitle": "Create a prompt template for multi-agent analysis.",
    "settings.tplEditSubtitle": "Edit the name, description, content and active state.",
    "settings.tplCreatedToast": "Template created",
    "settings.tplUpdatedToast": "Template updated",
    "settings.tplDeletedToast": "Template deleted",
    "settings.tplDeleteBody": "This permanently deletes the prompt template and cannot be undone.",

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
    "settings.exportTradesDesc": "Download trade and backtest history.",
    "settings.exportStartedToast": "Download requested",
    "settings.tabGeneral": "General",
    "settings.exporting": "Exporting",
    "settings.clearing": "Clearing",
    "settings.exportFailed": "Could not download the file. Try again.",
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
    "settings.clearAllBotsDesc": "Stop your bots and remove their instances first.",
    "settings.clearAllBotsTitle": "Clear all bots & strategies?",
    "settings.clearAllBotsBody": "Permanently deletes your bots, custom strategies and versions. Trade and backtest history is retained.",
    "settings.clearAllBtn": "Clear all",
    "settings.clearAllOk": "Clear all",
    "settings.clearedAllToast": "Bots and custom strategies cleared",
    "settings.dangerZone": "Danger Zone",
  },
} as const;
