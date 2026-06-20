# 策舟 StratArk · Frontend

<p align="center">
  <strong>AI 加密资产量化交易平台 · 管理端前端</strong>
  <br />
  React 18 + TypeScript（strict）· Vite 6 · React Router 6 · GSAP。
  基于设计稿像素级还原 StratArk 设计系统；21 个业务页面已全量接入真实后端 API（含 OAuth Public PKCE 登录与 Stripe 订阅），统一 `src/api` 契约层 + `src/types` 类型，经 `src/config/api-client.ts` 单一入口请求。
</p>

## 目录

- [快速开始](#快速开始)
- [登录与演示账号](#登录与演示账号)
- [项目结构](#项目结构)
- [页面与路由](#页面与路由)
- [核心能力](#核心能力)
- [设计映射说明](#设计映射说明)
- [与后端对接](#与后端对接)
- [技术栈](#技术栈)
- [文档与部署](#文档与部署)
- [宝塔 Node 网站服务部署](#宝塔-node-网站服务部署)
- [联系方式](#联系方式)

## 快速开始

### 方式一：Docker Compose（推荐，一键全栈）

在仓库上层根目录（`strat-ark/`，含 `docker-compose.yml`）执行：

```sh
docker compose up -d --build
docker compose exec backend python -m scripts.seed   # 后端演示账号 + 内置策略（可选）
```

- 前端：<http://localhost:3000>
- 后端 API 文档：<http://localhost:8000/docs>

> 前端镜像为 Vite 构建 → nginx 静态托管，API 基址经 build arg `VITE_API_BASE_URL` 注入（默认 `http://localhost:8000`）。
>
> 生产编排（叠加 Freqtrade 执行引擎 + TradingAgents API 服务）：`docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build`，详见[文档与部署](#文档与部署)。

### 方式二：本地开发

环境要求：Node.js 20+（对齐构建镜像 `node:20-alpine`）、npm。

```sh
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

其它脚本：

```sh
npm run build      # tsc --noEmit + vite 生产构建
npm run typecheck  # 仅类型检查
npm run preview    # 预览生产构建
npm run dev:public # 公网调试用 Vite dev，适合宝塔 Node 服务初期联调
npm start          # 以 Node 静态服务托管 dist，供宝塔 Node 网站服务使用
```

## 登录与演示账号

前端登录走后端 `/auth/login`、`/auth/refresh` 与 `/auth/me`。登录页保留三个演示账号快捷入口，账号由后端 `scripts/seed` 写入，统一密码为 `strategy123`：

| 账号 | 邮箱 | 角色 | 套餐 | 可见范围 |
|---|---|---|---|---|
| Alex Chen | `alex@stratark.io` | 管理员 admin | Pro | 全部，含引擎管理 / 审计日志（默认登录账号） |
| Wei Zhang | `wei@stratark.io` | 普通用户 user | Free | 普通页面（无引擎 / 审计） |
| Lin Yu | `lin@stratark.io` | 订阅用户 user | Pro | 普通页面 + 订阅权益 |

OAuth 登录使用 Public PKCE + 后端 exchange。配置 `VITE_OAUTH_GOOGLE_CLIENT_ID` 或
`VITE_OAUTH_MICROSOFT_CLIENT_ID` 后，登录页才显示对应入口；回调地址默认为
`/callback`，可用 `VITE_OAUTH_REDIRECT_URI` 显式指定。

> `/engines`、`/audit` 由 `RequireAdmin` 守卫，非管理员访问重定向至仪表盘；套餐在定价页 `/pricing` 经 Stripe 托管页切换（未完整配置 Stripe 时后端明确拒绝付费切换）。身份与套餐持久化在 `stratark-access` / `stratark-refresh` / `stratark-user`。

## 项目结构

```text
strat-ark-frontend/
├── src/
│   ├── main.tsx              # 入口（BrowserRouter → AuthProvider → UIProvider → App）
│   ├── App.tsx              # 路由表（含 RequireAdmin 管理员守卫）
│   ├── config/             # env.ts / oauth.ts / api-client.ts（统一配置与 API 请求入口）
│   ├── api/                # 业务域 API 封装（20 域）：apiClient 调用 + unwrap 解包 BaseResponseModel
│   ├── types/              # 接口契约类型（20 域）：对齐后端 forms / responses 字段
│   ├── auth/               # 后端 session、AuthProvider、OAuth PKCE helper
│   ├── subscription/        # 订阅操作：plans.ts（升降级顺序）+ useSubscription.ts（Stripe checkout / portal / cancel）
│   ├── theme/theme.ts       # 主题（深 / 浅 / 自动），对接 index.html 主题预解析脚本
│   ├── i18n/               # 语言（中 / 英）：i18n.ts + locales/（共同 key + 语言隔离）
│   ├── ui/                 # StratArkUI：UIProvider（modal / confirm / toast，GSAP）+ icons + types
│   ├── shell/             # AppShell / Sidebar / Topbar / AccountMenu / 导航数据
│   ├── hooks/useReveal.ts  # data-rise 入场动画（含后台标签页节流兜底）
│   ├── components/         # 设计系统控件：Badge/Switch/Seg/Stepper/Chips/CountUp/Meter/Field/Flash/Ptabs
│   ├── styles/            # 移植的设计系统 CSS（stratark / app / controls）
│   └── pages/             # 业务页面（见「页面与路由」）
├── public/                 # 静态资源
├── index.html              # HTML 模板（含主题 FOUC 预解析脚本）
├── .env.example            # 前端环境变量示例
├── vite.config.ts          # Vite 配置（端口 / host / base 可环境变量覆盖，@ → src 别名）
├── Dockerfile              # 多阶段：Vite 构建 → nginx 托管
└── nginx.conf              # SPA history 回退 + 静态资源缓存
```

每个页面目录形如 `pages/<slug>/<Name>Page.tsx`，页面专属样式 `pages/<slug>/<slug>.css` 统一 scope 到 `.pg-<slug>` 前缀以隔离全局污染；部分页面另有 `data.ts`，仅承载展示层几何换算（如 K 线 OHLC → SVG 投影）与格式化映射辅助，业务数据一律来自 `src/api` 接口。

## 页面与路由

| 页面 | 路径 | 可见性 | 对应后端域 |
|---|---|---|---|
| 落地页 Home | `/` | 公开（无骨架） | — |
| 登录 Login | `/login` | 公开（无骨架） | auth |
| 仪表盘 Dashboard | `/dashboard` | 应用内 | 聚合多域 |
| 行情 Market | `/market` | 应用内 | market |
| 行情详情 Market Detail | `/market-detail` | 应用内 | market |
| AI 投研 AI Research | `/ai-research` | 应用内 | ai |
| 信号中心 Signal Center | `/signals` | 应用内 | signals |
| 策略库 Strategy Lab | `/strategy` | 应用内 | strategies |
| 回测中心 Backtest | `/backtest` | 应用内 | backtests |
| 机器人 Bots | `/bots` | 应用内 | bots |
| 机器人详情 Bot Detail | `/bot-detail` | 应用内 | bots |
| 创建向导 Bot Wizard | `/bot-wizard` | 应用内 | bots |
| 交易记录 Trades | `/trades` | 应用内 | trades |
| 风控中心 Risk Center | `/risk` | 应用内 | risk |
| 交易所账户 Exchanges | `/exchanges` | 应用内 | exchanges |
| 定价 Pricing | `/pricing` | 应用内 | subscription |
| 引擎管理 Engine | `/engines` | 仅管理员 | engine |
| 审计日志 Audit Log | `/audit` | 仅管理员 | audit |
| 通知 Notifications | `/notifications` | 应用内 | notification |
| 设置 Settings | `/settings` | 应用内 | settings |
| 个人中心 User Center | `/user` | 应用内 | user_center |

共 21 个业务页面（2 个独立公开页 + 19 个应用骨架内页面），`*` 兜底 404（`Placeholder`）。除 `/engines`、`/audit` 由 `RequireAdmin` 守卫外，登录后其余应用页均可访问。

## 核心能力

- **路由 + 角色守卫**：React Router 6；`RequireAdmin` 将非管理员对 `/engines`、`/audit` 的访问重定向至仪表盘。
- **鉴权（真实后端）**：`/auth/login|register|refresh|me` + OAuth Public PKCE；`AuthContext` 统一会话，access / refresh 持久化于 `localStorage`，请求前提前 60s 主动刷新 + 401 静默刷新（并发共享同一 inflight，避免 rotation 互相失效），管理员以后端 `isAdmin` 为准。
- **i18n（中 / 英）**：共同 key 式 `t()`（`locales/*.ts` 分片同时提供 `zh / en` 同 key 文案），驱动 `<html lang>` 与 wordmark，渲染前 `applyLang()`。
- **主题（深 / 浅 / 自动）**：`theme.ts` + index.html FOUC 预解析，持久化 `stratark-theme`。
- **弹窗系统 StratArkUI**：`UIProvider` 统一 modal / confirm / toast，GSAP 进出场。
- **订阅（真实 Stripe）**：`GET /plans` 套餐目录 + `useSubscription` 调 `/subscription/checkout` 跳转 Stripe 托管页、`/subscription/portal` 客户门户、`/subscription/cancel`；未完整配置 Stripe 时后端明确拒绝付费切换。
- **GSAP 动画**：入场（`useReveal` / `data-rise`）、数字滚动（`CountUp`）、弹窗进出场；含后台标签页 rAF 节流兜底（`gsap.ticker.frame < 6` 时强制落到最终态），并适配 `prefers-reduced-motion`。
- **设计系统 1:1**：移植自设计稿的 `stratark.css` / `app.css` / `controls.css`，页面专属样式 scope 到 `.pg-<slug>`（非 Tailwind / MUI，确保与设计稿一致）。

## 设计映射说明

- 设计稿 `Engine Management.html` 中「连接设置 / 编辑配置 / 高级操作」三个子视图在原型里以隐藏 `eng-view` + 点击克隆进弹窗呈现；本实现直接将对应 React 视图渲染进 `UIProvider` 弹窗，视觉与交互一致。
- 监控视图（指标 / Pods / 资源依赖 / Bot 或 Agent 编排 / 日志）由 `pages/engine-management/data.ts` 的类型化数据驱动，两套引擎复用同一套展示组件。
- 主题 / 语言 / 侧栏折叠分别持久化在 `stratark-theme` / `stratark-lang` / `stratark-sidebar`（与设计稿键名一致）。

## 与后端对接

所有页面已经 `src/api/*`（20 个业务域）调用真实后端：请求 / 响应类型集中在 `src/types/*`，与后端 `forms/` `responses/` 逐字段对齐，契约权威见后端 [`docs/前后端接口契约.md`](../strat-ark-backend/docs/前后端接口契约.md)。统一请求入口 `src/config/api-client.ts` 负责注入 `Authorization: Bearer`、401 静默刷新（并发去重）、以及 `unwrap()` 解包 `BaseResponseModel`。

### 前端环境变量

前端配置统一从 `src/config/env.ts` 读取；本地开发复制 `.env.example` 为 `.env.local` 后按环境覆盖：

| 变量 | 默认值 | 用途 |
|---|---|---|
| `VITE_APP_TITLE` | `策舟 StratArk · AI Crypto Trading Platform` | 浏览器标题 |
| `VITE_API_BASE_URL` | `http://localhost:8000` | 浏览器侧访问后端 API 的基址 |
| `VITE_BASE_PATH` | `/` | Vite 构建 base 与 React Router basename |
| `VITE_DEFAULT_LANG` | `zh` | 首次访问默认语言，支持 `zh` / `en` |
| `VITE_DEFAULT_THEME` | `dark` | 首次访问默认主题，支持 `dark` / `light` / `auto` |
| `VITE_DEV_HOST` | `0.0.0.0` | `npm run dev` host |
| `VITE_DEV_PORT` | `3000` | `npm run dev` port |
| `VITE_ALLOWED_HOSTS` | `sta.cambria-tech.com` | Vite dev / preview 允许访问的公网 Host，多个用逗号分隔 |
| `VITE_DEV_HMR_PROTOCOL` | `wss` | 公网 HTTPS 反代 Vite dev 时的 HMR 协议 |
| `VITE_DEV_HMR_HOST` | `sta.cambria-tech.com` | 公网 HTTPS 反代 Vite dev 时的 HMR Host |
| `VITE_DEV_HMR_CLIENT_PORT` | `443` | 公网 HTTPS 反代 Vite dev 时浏览器连接的 HMR 端口 |
| `VITE_PREVIEW_HOST` | `0.0.0.0` | `npm run preview` host |
| `VITE_PREVIEW_PORT` | `3000` | `npm run preview` port |
| `HOST` | `0.0.0.0` | `npm start` 生产静态服务监听地址 |
| `PORT` | `3000` | `npm start` 生产静态服务监听端口 |

- **API 基址**：走 `VITE_API_BASE_URL`（`Dockerfile` build arg / `docker-compose` `args` 注入，默认 `http://localhost:8000`），代码中统一通过 `appEnv.apiBaseUrl` 读取。
- **CORS**：后端默认放行 `http://localhost:3000`（见根 `docker-compose.yml` 的 `CORS_ORIGINS`），与本前端 dev 端口一致。

## 技术栈

React 18 · TypeScript（strict）· Vite 6 · React Router 6 · GSAP + @gsap/react · 设计系统 CSS（stratark / app / controls，非 Tailwind / MUI）。

## 文档与部署

- 本地预览：`npm run build && npm run preview`
- 容器化：[`Dockerfile`](Dockerfile)（`node:20` 构建 → `nginx:alpine` 托管），[`nginx.conf`](nginx.conf) 提供 SPA history 回退与静态资源缓存
- 全栈编排（仓库上层根目录，base / 引擎 / 生产 override 三份）：
  - `docker-compose.yml` — base：postgres + redis + backend + frontend
  - `docker-compose.engines.yml` — Freqtrade 执行引擎独立编排，已按生产全面加固（非 root / read_only / 资源限制等），可单跑 `docker compose -f docker-compose.engines.yml up -d`
  - `docker-compose.prod.yml` — 主栈生产化 override，经 `include` 自动引入 Freqtrade，并直接部署 `tradingagents-api` API 服务（`docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build`）

## 宝塔 Node 网站服务部署

初期联调可以使用 Vite dev server，但宝塔需要按公网反代方式配置，避免 Cloudflare / 浏览器缓存旧的 Vite 预构建依赖。

### 初期联调：Vite dev

推荐配置：

```sh
npm ci
npm run dev:public
```

宝塔面板配置：

| 配置项 | 建议值 |
|---|---|
| Node 版本 | 20.x |
| 项目目录 | `strat-ark-frontend` |
| 安装命令 | `npm ci` |
| 构建命令 | 留空 |
| 启动命令 | `npm run dev:public` |
| 监听端口 | 与环境变量 `PORT` 一致，例如 `3000` |
| 运行环境变量 | `VITE_DEV_HOST=0.0.0.0`、`VITE_DEV_PORT=3000`、`VITE_ALLOWED_HOSTS=sta.cambria-tech.com`、`VITE_DEV_HMR_PROTOCOL=wss`、`VITE_DEV_HMR_HOST=sta.cambria-tech.com`、`VITE_DEV_HMR_CLIENT_PORT=443`、`VITE_API_BASE_URL=https://<后端域名>` |

Vite dev 模式下页面会出现 `/@vite/client` 和 `/src/main.tsx`，这是预期；但 `/node_modules/.vite/deps/*` 不应 404。当前配置已处理三点：

- `server.allowedHosts` 允许 `sta.cambria-tech.com`。
- `npm run dev` / `npm run dev:public` 使用 `vite --force`，启动时重新生成 `.vite/deps`。
- dev 响应头使用 `no-store`，避免 Cloudflare 或浏览器缓存旧依赖文件。

调试检查：

```sh
curl -fsS https://sta.cambria-tech.com/src/main.tsx | grep '/node_modules/.vite/deps'
curl -I 'https://sta.cambria-tech.com/node_modules/.vite/deps/react.js'
```

### 稳定展示：生产静态服务

调试阶段结束后再切到生产静态服务：

```sh
npm ci
npm run build
npm start
```

宝塔启动命令改为 `npm start`，端口使用 `PORT`。生产静态服务下线上 HTML 只应出现 `/assets/...`，不应出现 `/@vite/client` 或 `/src/main.tsx`。

## 联系方式

Felix Liu - felixliuyj@gmail.com
