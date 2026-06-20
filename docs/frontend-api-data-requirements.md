# 前端 API 数据需求清单

更新时间：2026-06-08

本文从当前 `strat-ark-frontend` 实现反推所有需要后端 API 提供数据的点。范围包含路由页面、应用骨架、鉴权、订阅、通知、设置、用户中心与管理员模块。

## 读取约定

- “当前来源”指前端现在的数据来源：`mock` 表示静态数组、硬编码或 localStorage；`api` 表示已经有页面调用后端封装；`api 封装未接入` 表示 `src/api/*` 已存在但页面仍未使用。
- “接口状态”按当前 `strat-ark-backend/api` 路由核对：`已有` 表示后端已有路径；`待封装` 表示后端已有路径但前端缺少 `src/api` 封装；`待补` 表示前端需要但后端未见明确接口或聚合接口。
- 所有业务请求应统一走 `src/config/api-client.ts`。联调前需要在该入口补齐 Authorization、401 refresh 重试、错误码透传与业务 toast 映射。

## 当前前端 API 接入现状

| 文件 | 当前能力 | 页面接入状态 |
|---|---|---|
| `src/api/dashboard.ts` | `GET /dashboard/overview` | 封装已存在，`DashboardPage` 仍使用页面内静态数据 |
| `src/api/signals.ts` | `GET/POST /signals`、`GET /signals/{id}`、批准、拒绝、执行 | 封装已存在，`SignalCenterPage` 仍使用页面内静态数据 |
| `src/api/exchanges.ts` | `POST /exchanges/test` | 封装已存在，`ExchangeAccountsPage` 仍未接入 |
| `src/api/notifications.ts` | 通知渠道列表、新增、更新、测试 | `ChannelsCard` 已调用，失败时回退 localStorage |
| `src/api/settings.ts` | `POST /settings/llm/test` | 封装已存在，`SettingsPage` 仍未接入 |

## 横向基础数据

| 模块 | 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|---|
| 登录与 session | `src/auth/auth.tsx`、`src/pages/login/LoginPage.tsx`、`src/pages/oauth/OAuthCallbackPage.tsx` | 登录、注册、验证码、OAuth callback、刷新 token、当前用户资料、角色、套餐、退出 | 后端 session + localStorage | 已有：`POST /auth/login`、`POST /oauth/exchange`、`POST /auth/register`、`POST /auth/otp`、`POST /auth/refresh`、`GET /auth/me`；待补：登出或复用会话退出 |
| 角色与路由权限 | `src/App.tsx`、`src/shell/nav.ts`、`src/shell/Sidebar.tsx` | `admin/user` 映射、管理员页面可见性、按钮权限 | `GET /auth/me` | 已有：`GET /auth/me`；待补：操作级权限枚举或 `permissions` 字段 |
| 顶栏与侧栏账户 | `src/shell/AccountMenu.tsx`、`src/shell/Topbar.tsx` | 用户名、邮箱、头像、角色、套餐、未读通知数、语言、主题 | 后端 session + localStorage | 已有：`GET /auth/me`、`GET /subscription`、`GET /notifications`；主题语言可用 `GET/PUT /settings` |
| 订阅与额度 | `src/subscription/plans.ts`、`src/subscription/useSubscription.ts` | 套餐目录、当前订阅、升级、降级、取消、用量、发票 | 后端套餐 / Stripe 托管页 | 已有：`GET /plans`、`GET /subscription`、`POST /subscription/checkout`、`POST /subscription/portal`、`POST /subscription/cancel`、`GET /subscription/usage`、`GET /invoices`、`GET /invoices/{id}/download`；`/subscription/change` 仅保留兼容 |
| 通用上传 | 用户头像、报告、导出物后续上传入口 | OSS presign、confirm、publicUrl 回写 | 未接入 | 已有：`POST /common/oss/presign`、`POST /common/oss/confirm` |

## 页面数据点

### `/` 营销首页

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| `pages/home/*` | 官网导航、产品模块、流程、技术架构、风险声明、Footer | mock 常量 | 可选：`GET /public/home-config` 或走静态构建配置 |
| `pages/home/HeroSection.tsx` | Hero 中模拟权益、收益、信号、风险卡 | mock 动效数据 | 可选：公开演示数据接口；非 MVP 必需 |
| CTA | 登录跳转、进入控制台 | 前端路由 | 无后端数据依赖 |

### `/login` 登录页

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| `LoginPage` 邮箱密码表单 | 登录并返回 access/refresh token、用户资料 | 已接后端 | 已有：`POST /auth/login` |
| `LoginPage` 第三方登录 | Public PKCE 跳转，callback 后换取自家 session | 已接后端 | 已有：`POST /oauth/exchange` |
| `LoginPage` 注册/验证码/忘记密码入口 | 发送验证码、注册、重置密码 | 未接入 | 已有：`POST /auth/otp`、`POST /auth/register`、`POST /auth/password/reset` |
| 演示账号 | 是否保留演示账号、演示账号列表 | hardcode | 待定：生产环境应隐藏或由环境配置控制 |

### `/dashboard` Dashboard

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 顶栏右侧 | 总权益、今日盈亏、运行模式、未读通知 | hardcode | 已有：`GET /dashboard/overview` |
| 风控横幅 | 总体风险状态、日亏损、最大回撤、单笔敞口 | hardcode | 已有：`GET /dashboard/overview`，也可来自 `GET /risk/overview` |
| KPI 卡 | 总权益、敞口、今日盈利策略数、亏损策略数、sparkline | hardcode | 已有：`GET /dashboard/overview` |
| AI 概要 | bias、confidence、关注币种、summary、更新时间 | hardcode | 已有：`GET /dashboard/overview` |
| Bot、信号、持仓表 | Bot 摘要、最新信号、当前持仓 | hardcode | 已有：`GET /dashboard/overview`；明细可跳转后用对应域接口 |

### `/market` 行情

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 市场 KPI | 总市值、24h 成交额、BTC 占比、恐惧贪婪指数 | `pages/market/data.ts` + hardcode | 已有：`GET /market/overview` |
| 主图 | 默认交易对 K 线、当前价、涨跌幅、周期 | 静态 SVG candles | 已有：`GET /market/tickers/{symbol:path}` |
| 涨跌榜 | 涨幅榜、跌幅榜、价格、24h 涨跌 | hardcode | 已有：`GET /market/movers?limit=3` |
| 自选行情 | 交易对、价格、涨跌、成交量、7d sparkline、AI signal | `WATCHLIST` | 已有：`GET /market/tickers?market_type=` 或 `GET /market/watchlist` |
| 自选操作 | 添加、移除自选交易对 | 行内按钮无 API | 已有：`POST /market/watchlist`、`DELETE /market/watchlist/{symbol:path}` |
| 热力图 | symbol、changePct、色阶 | `HEAT_DATA` | 已有：`GET /market/heatmap` |

### `/market-detail` 行情详情

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 页面路由参数 | 当前交易对 symbol | 固定 BTC/USDT，路由无参数 | 待补前端路由：`/market/:symbol` 或 query；后端已有 `GET /market/tickers/{symbol:path}` |
| K 线图 | OHLC、成交量、周期切换 | `pages/market-detail/data.ts` | 已有：`GET /market/tickers/{symbol:path}` |
| 订单簿 | asks、bids、深度条、价差 | mock | 已有：`GET /market/tickers/{symbol:path}` |
| 成交流 | 逐笔成交、方向、价格、数量、时间 | mock | 已有：`GET /market/tickers/{symbol:path}` |
| AI 快照 | 结论、入场、止损、止盈、信心 | hardcode | 已有：`GET /market/tickers/{symbol:path}`；需要实时刷新时可后续加 WebSocket |
| 关联 Bot | 正在交易该币种的 Bot 列表 | hardcode | 可复用 `GET /bots` 过滤或后端在详情聚合返回 |

### `/ai-research` AI 投研

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 交易对选择器 | 可分析 symbol、价格、涨跌 | 固定 BTC/USDT | 已有：`GET /market/tickers` |
| 分析参数 | timeframe、报告类型、语言 | 前端状态 | 请求体提交到 `POST /ai/market-analysis` |
| 运行分析 | Agent 运行状态、每个 Agent 观点、综合建议、confidence | GSAP 模拟流程 + hardcode | 已有：`POST /ai/market-analysis` |
| 历史报告 | 报告摘要、详情、筛选类型 | 未展示或 hardcode | 已有：`GET /ai/reports`、`GET /ai/reports/{report_id}` |

### `/signals` 信号中心

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| KPI 卡 | 待审批、今日批准、已执行、已拒绝数量 | hardcode | 待补聚合接口或由 `GET /signals` 前端聚合 |
| 信号列表 | 时间、交易对、方向、来源、信心、入场/止损/止盈、风险、状态 | `INITIAL_ROWS` | 已有封装：`listSignals()` -> `GET /signals` |
| 筛选搜索 | query、status、source | 前端过滤 | 后端已有 status/source；待补 query 或前端本地过滤 |
| 新建信号 | 手动录入信号 | modal toast | 已有封装：`createSignal()` -> `POST /signals` |
| 查看详情 | 单条详情 | 当前行数据 | 已有封装：`getSignal()` -> `GET /signals/{signal_id}` |
| 批准、拒绝、执行 | 状态迁移 | 本地 setRows | 已有封装：`approveSignal()`、`rejectSignal()`、`executeSignal()` |
| AI 复核 | 对信号发起多 Agent 复核 | 未接入 | 已有：`POST /ai/signal-review` |

### `/strategy` 策略实验室

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 策略列表 | 内置/私有策略、分类、风险、状态、收益、回撤 | `STRATEGIES` | 已有：`GET /strategies` |
| 策略详情 | 参数、指标、权益曲线、源码预览、版本 | 当前数组选中项 | 已有：`GET /strategies/{strategy_id}`、`GET /strategies/{strategy_id}/versions` |
| 新建策略 | 名称、类型、周期、初始参数 | modal toast | 已有：`POST /strategies` |
| 导入策略 | `.py` 源码、策略名 | modal toast | 已有：`POST /strategies/import` |
| 更新策略 | 参数、周期、名称 | 未接入 | 已有：`PUT /strategies/{strategy_id}` |
| 运行回测 | 从策略页提交回测任务 | toast | 已有：`POST /strategies/{strategy_id}/backtest` 或 `POST /backtests` |
| 应用到 Bot | 选择 Bot 或进入 Bot 创建向导 | confirm toast | 待补明确动作；可通过 `POST /bots` 或 `PUT /bots/{bot_id}` 落地 |

### `/backtest` 回测中心

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 新建回测表单 | 策略选项、交易对、周期、时间范围、资金、手续费、滑点 | hardcode select/input | 策略来自 `GET /strategies`；交易对来自 `GET /market/tickers` |
| 提交回测 | 创建任务并返回详情或任务 ID | toast | 已有：`POST /backtests` |
| 任务列表 | 策略、交易对、周期、范围、状态、收益、回撤、Sharpe | hardcode table | 已有：`GET /backtests` |
| 结果图表 | 权益曲线、回撤曲线、日收益、交易对归因 | hardcode SVG + `buildDailyCells()` | 已有：`GET /backtests/{task_id}/result`、`GET /backtests/{task_id}` |
| AI 复盘 | 归因、改进建议、多 Agent 报告 | hardcode | 已有：`POST /backtests/{task_id}/ai-review` 或 `POST /ai/backtest-review` |

### `/bots` Bot 列表

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| KPI 卡 | 活跃数、今日 PnL、持仓数、总敞口、风险状态 | hardcode | 待补 Bot summary 聚合，或由 `GET /bots` + `GET /risk/overview` 聚合 |
| Bot 表格 | 名称、模式、策略、交易所、状态、今日收益、持仓数 | `BOTS` | 已有：`GET /bots` |
| 搜索筛选 | 名称 query、running/dry/stopped | 前端过滤 | 待补 query/status 参数或前端过滤 |
| 启动/暂停 | start/stop lifecycle | confirm toast | 已有：`POST /bots/{bot_id}/start`、`POST /bots/{bot_id}/stop` |
| 查看详情 | 进入详情页 | 固定 `/bot-detail` | 待补前端路由参数；后端已有 `GET /bots/{bot_id}` |

### `/bot-detail` Bot 详情

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 页面路由参数 | 当前 bot_id | 固定 BTC Trend Bot | 待补前端路由：`/bots/:botId`；后端已有 `GET /bots/{bot_id}` |
| 头部与概览 | Bot 基本信息、状态、模式、策略、交易所、权益、收益、胜率、回撤 | hardcode | 已有：`GET /bots/{bot_id}` |
| 生命周期动作 | 暂停、重启、紧急停止、实盘切换 | confirm toast | 已有：`POST /bots/{id}/stop`、`POST /bots/{id}/restart`、`POST /bots/{id}/live-enable` |
| 交易与持仓 | 最近交易、全部交易、当前持仓 | hardcode | 已有：`GET /bots/{id}/trades`、`GET /bots/{id}/positions` |
| 日志 | 运行日志、级别筛选 | hardcode | 已有：`GET /bots/{id}/logs?level=` |
| AI 摘要 | 策略一致性、AI 建议 | hardcode | 已有：`GET /bots/{id}/ai-summary` |
| 风控状态 | 各风控项当前值、阈值、安全判定 | hardcode | 已有：`GET /bots/{id}/risk-status` |
| 参数与设置 | 仓位、周期、止损、通知、异常停机、AI 过滤 | modal toast | 已有：`PUT /bots/{id}`、`PUT /bots/{id}/settings` |
| 删除 Bot | 停止并永久删除 | confirm toast | 已有：`DELETE /bots/{id}` |

### `/bot-wizard` Bot 创建向导

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 基础信息 | 交易所账户选项、模式、运行模式 | hardcode | 已有：`GET /exchanges` |
| 策略选择 | 可用策略、风险标签、说明 | hardcode | 已有：`GET /strategies` |
| 交易对选择 | 可交易 pairs、stake currency、周期 | hardcode `PAIRS` | 已有：`GET /market/tickers` |
| 风控默认值 | 日亏损、最大回撤、最大仓位、杠杆 | hardcode | 已有：`GET /risk/rules` |
| 额度校验 | 当前套餐可创建 Bot 数、实盘权限 | 未接入 | 已有：`GET /subscription`、`GET /subscription/usage` |
| 创建 Bot | 汇总表单、风险声明确认、创建后跳列表 | setTimeout + navigate | 已有：`POST /bots` |

### `/trades` 交易记录

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| KPI 卡 | 总交易数、胜率、盈亏比、净盈亏 | hardcode | 已有：`GET /trades/stats` |
| 交易表 | 时间、交易对、方向、Bot、开/平仓价、数量、盈亏、时长、状态 | `TRADES` | 已有：`GET /trades?query=&status_filter=&bots=` |
| Bot 筛选 | Bot 名列表 | `TRADE_BOTS` | 可由 `GET /bots` 或 `GET /trades` 响应聚合 |
| 导出 CSV | 下载交易记录 | toast | 已有：`GET /trades/export` |
| 持仓与挂单 | 持仓列表、未完成订单、取消订单 | 未展示或后续入口 | 已有：`GET /positions`、`GET /orders`、`POST /orders/{order_id}/cancel` |

### `/risk` 风控中心

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 总览横幅 | 总体状态、待处理告警、今日亏损、回撤、敞口 | hardcode | 已有：`GET /risk/overview` |
| 风控分层 | 账户、Bot、策略、持仓、订单、AI 信号状态 | `LEVELS` | 已有：`GET /risk/levels` |
| 风控规则 | 阈值、当前值、启用状态、进度条 | `RULES` | 已有：`GET /risk/rules` |
| 编辑规则 | 批量保存阈值和开关 | modal toast | 已有：`PUT /risk/rules/bulk`；单条 `PUT /risk/rules/{rule_id}` |
| 触发记录 | 风控事件、描述、时间、颜色等级 | `EVENTS` | 已有：`GET /risk/events`、`POST /risk/events` |

### `/exchanges` 交易所账户

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 账户列表 | 交易所、账户名、余额、权限状态、安全检查、默认账户 | `EXCHANGES` | 已有：`GET /exchanges` |
| 添加账户 | provider、名称、API Key、Secret、IP 白名单 | modal toast | 已有：`POST /exchanges` |
| 添加前测试 | 未保存凭证连接测试 | toast | 已有封装：`POST /exchanges/test` |
| 更新账户 | 名称、凭证、IP 白名单 | 未接入 | 已有：`PUT /exchanges/{exchange_id}` |
| 删除账户 | 移除加密凭证 | 本地 removed set | 已有：`DELETE /exchanges/{exchange_id}` |
| 连接测试 | 已保存账户测试 | toast | 已有：`POST /exchanges/{exchange_id}/test` |
| 同步余额 | 拉取最新余额 | toast | 已有：`POST /exchanges/{exchange_id}/sync-balance` |
| 权限详情 | 读取、交易、提现、IP 白名单 | hardcode modal | 已有：`GET /exchanges/{exchange_id}/permissions` |
| 设为默认 | 默认账户互斥切换 | toast | 已有：`POST /exchanges/{exchange_id}/set-default` |

### `/pricing` 定价页

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 套餐卡 | Free/Pro/Team、价格、年付价、特性、额度、推荐态 | `PLANS` | 已有：`GET /plans` |
| 当前套餐状态 | 当前用户 plan、按钮态 | auth mock | 已有：`GET /subscription` |
| 升级/降级/取消 | 套餐切换确认 | Stripe Checkout / Customer Portal | 已有：`POST /subscription/checkout`、`POST /subscription/portal`、`POST /subscription/cancel`；付费切换不做本地即时回退 |

### `/engines` 引擎管理

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 引擎列表与状态 | Freqtrade / TradingAgents 摘要、版本、副本、健康 | `engines.tsx` hardcode | 已有：`GET /engines` |
| 监控视图 | Pods、资源、依赖、托管 Bot/Agents、日志、指标 | `engine-management/data.ts` | 已有：`GET /engines/{engine_kind}/monitor?log_level=` |
| 连接设置 | endpoint、health path、token/key、timeout、retry、mTLS | modal hardcode | 已有：`GET/PUT /engines/{engine_kind}/connection` |
| 部署配置 | 镜像、副本、CPU、内存、HPA、log level、守卫、模型参数 | modal hardcode | 已有：`GET/PUT /engines/{engine_kind}/deployment` |
| 运维操作 | scale、restart、reload、drain、clear queue、redeploy | confirm toast | 已有：`POST /engines/{engine_kind}/operations` |
| 危险操作 | emergency stop、teardown/recreate | confirm toast | 已有：`POST /engines/{engine_kind}/operations` |
| 运维流水 | 操作记录、结果、审计引用 | 未展示或静态 | 已有：`GET /engine-ops?engine_kind=` |

### `/audit` 审计日志

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| KPI | 总数、成功、拦截、失败、各类别计数 | `ENTRIES` 前端推导 | 已有：`GET /audit-logs/kpi` |
| 日志列表 | 类别、角色、资源、动作、结果、IP、时间、hash、metadata | `pages/audit/data.ts` | 已有：`GET /audit-logs` |
| 筛选分页 | category、role、time、query、page | 前端过滤 | 已有 category/role/time/page；待补 query 或前端过滤 |
| 展开详情 | details、prevHash、hash、metadata | 当前行数据 | 已有：`GET /audit-logs/{entry_id}` |
| 哈希链校验 | 链路完整性 | 未接入 | 已有：`GET /audit-logs/verify-chain` |
| 导出 | 按筛选导出 | toast | 已有：`POST /audit-logs/export` |

### `/notifications` 通知中心

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 通知信息流 | 通知列表、未读数、类型筛选 | `NOTIFS` | 已有：`GET /notifications?notif_type=&unread_only=` |
| 标记已读 | 单条已读、全部已读 | 本地 setItems | 已有：`POST /notifications/{notification_id}/read`、`POST /notifications/read-all` |
| 渠道配置 | Web、Email、Telegram、Lark、Slack、Discord、Webhook、SMS、App Push | 已调 API，失败回退 localStorage | 已有：`GET/POST/PUT/DELETE /notification-channels` |
| 发送测试 | 指定渠道测试发送 | 已调 API 但不阻断 toast | 已有：`POST /notification-channels/{channel_id}/test` |
| 事件订阅矩阵 | 事件类型与渠道开关 | `EVENTS` + Switch 未持久化 | 已有：`GET/PUT /notification-subscriptions` |

### `/settings` 设置

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| General | UI 语言、时区、默认交易所、报价币种、行为开关 | hardcode | 已有：`GET /settings`、`PUT /settings/group` |
| LLM 网关 | provider、model、temperature、max tokens、endpoint、apiKey、连接状态 | hardcode | 已有：`GET /settings`、`PUT /settings/group`、`POST /settings/llm/test` |
| LLM 用量 | token 用量、分析次数、额度 | hardcode meter | 可由 `GET /settings` 或 `GET /subscription/usage` 返回 |
| Prompt 模板 | 模板列表、启用态、新建、编辑、删除 | hardcode | 已有：`POST /settings/prompt-templates`、`PUT/DELETE /settings/prompt-templates/{template_id}`；列表在 `GET /settings` |
| 外观 | 主题、强调色、密度、减少动效 | local state | 已有：`GET /settings`、`PUT /settings/group` |
| 数据 | 导出交易/回测、清缓存、审计保留期、危险清除 | toast/confirm | 已有：`POST /settings/data/export`、`POST /settings/data/clear`、`PUT /settings/group` |

### `/user` 用户中心

| 前端位置 | 需要 API 提供的数据或动作 | 当前来源 | 建议接口 |
|---|---|---|---|
| 个人资料 | 用户名、展示名、邮箱、电话、简介、头像 | `useAuth()` + hardcode | 已有：`GET /auth/me`、`PUT /auth/profile`；头像可用 OSS 接口 |
| 密码 | 修改密码 | toast | 已有：`PUT /auth/password` |
| 2FA | TOTP 启用、实盘是否要求 2FA | hardcode | 已有：`GET /user/two-factor`、`PUT /user/two-factor` |
| OAuth 绑定 | Google、Microsoft、GitHub、Apple 绑定状态与解绑 | `OAUTH_PROVIDERS` | 已有：`GET /user/oauth-bindings`、`POST /user/oauth-bindings/bind`、`POST /user/oauth-bindings/{provider}/unbind` |
| 活跃会话 | 设备、地点、当前会话、单个/全部退出 | `SESSIONS` | 已有：`GET /user/sessions`、`POST /user/sessions/{session_id}/logout`、`POST /user/sessions/logout-all` |
| 平台 API Key | 列表、创建、仅一次展示明文、撤销 | `API_KEYS` | 已有：`GET /user/api-keys`、`POST /user/api-keys`、`POST /user/api-keys/{key_id}/revoke` |
| 套餐与用量 | 当前套餐、用量条、账单、发票下载、取消订阅 | 后端 `/plans` + `/subscription*` | 已有：`GET /subscription`、`GET /subscription/usage`、`GET /invoices`、`GET /invoices/{invoice_id}/download`、`POST /subscription/portal`、`POST /subscription/cancel` |

### 其它路由

| 路由 | 前端位置 | 需要 API 提供的数据或动作 |
|---|---|---|
| `*` | `pages/Placeholder.tsx` | 无后端数据依赖 |

## 优先接入顺序建议

| 优先级 | 范围 | 原因 |
|---|---|---|
| P0 | `auth`、`api-client` token/refresh、`GET /auth/me`、`GET /subscription` | 决定权限、菜单、套餐、后续所有业务接口鉴权 |
| P0 | Dashboard、Market、Bots、Signals、Trades | 首屏与核心交易监控链路，后端已有接口较完整 |
| P1 | Bot Detail、Bot Wizard、Strategy、Backtest、Risk、Exchanges | 交易机器人闭环：配置、回测、风控、交易所凭证 |
| P1 | Notifications、Settings、User Center | 当前已有部分接口和封装，但页面仍大量 mock |
| P2 | Engine Management、Audit | 管理员能力，后端已有路由，需管理员鉴权和审计联调 |
| P2 | Home、Marketing 演示数据 | 公开页可继续静态化，后续再做配置化 |

## 明确的前端改造点

1. `api-client` 增加 `Authorization: Bearer <accessToken>`、401 单飞 refresh、业务错误码对象、请求取消与加载态基础能力。
2. `auth/auth.tsx` 保持 `useAuth()` 对外接口，内部从 mock 切换到真实 `auth` API。
3. 为所有已存在后端业务域补齐 `src/api/*` 封装：`market`、`bots`、`strategies`、`backtests`、`trades`、`risk`、`engine`、`audit`、`subscription`、`user`、`auth`。
4. 将页面内 `data.ts/tsx` 静态数组替换为 API response mapper；保留 token/i18n key 映射，不让后端返回中文 UI 文案。
5. 为详情页补路由参数：Market Detail 需要 symbol，Bot Detail 需要 bot_id。
6. 交互按钮从 toast/mock 状态改为真实 mutation，并统一处理 loading、错误、成功 toast 与乐观更新回滚。
7. 管理员页面 `/engines`、`/audit` 除前端路由守卫外，必须以后端权限失败为最终拦截依据。
