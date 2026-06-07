# StratArk Frontend

策舟 StratArk 管理端前端。基于设计稿（`assets/design/StratArk-handoff.zip`）以 React 实现，**像素级**还原 StratArk 设计系统。

已完整实现设计稿全部 **19 个页面** 及共享应用骨架（侧栏 / 顶栏 / 主题 / 语言 / 弹窗系统）：仪表盘、行情 / 行情详情、AI 投研、信号中心、策略库、回测中心、机器人 / 机器人详情 / 创建向导、交易记录、风控中心、交易所账户、引擎管理、审计日志、通知、设置、个人中心、登录（独立页）。

## 技术栈

- React 18 + TypeScript（strict）
- Vite 6
- React Router 6
- GSAP + @gsap/react（入场动画、计数、弹窗进出场）
- 设计系统：移植自设计稿的 `stratark.css` / `app.css` + 页面专属 `engine.css`（非 Tailwind/MUI，确保与设计稿 1:1）

## 快速开始

```sh
npm install
npm run dev        # http://localhost:3000
```

其它脚本：

```sh
npm run build      # tsc --noEmit + vite 生产构建
npm run typecheck  # 仅类型检查
npm run preview    # 预览生产构建
```

## 目录结构

```text
src/
├── main.tsx                  # 入口（BrowserRouter + UIProvider）
├── App.tsx                   # 路由表
├── styles/                   # 移植的设计系统 CSS（stratark / app）
├── theme/theme.ts            # 主题（深/浅/自动），对接 index.html FOUC 预解析脚本
├── i18n/i18n.ts              # 语言（中/英），驱动 <html lang> 与 wordmark
├── ui/                       # StratArkUI：modal / confirm / toast（GSAP）
├── shell/                    # AppShell / Sidebar / Topbar / AccountMenu / 导航数据
├── hooks/useReveal.ts        # data-rise 入场动画
├── components/               # 设计系统控件：Badge/Switch/Seg/Stepper/Chips/CountUp/Meter/Field/Flash
└── pages/
    ├── Placeholder.tsx       # 仅作 404 兜底
    ├── dashboard/ market/ market-detail/ ai-research/ signals/ strategy/
    ├── backtest/ bots/ bot-detail/ bot-wizard/ trades/ risk/
    ├── exchanges/ engine-management/ audit/ notifications/ settings/ user/
    └── login/                # 独立认证页（无侧栏/顶栏）
```

每个页面目录形如 `pages/<slug>/<Name>Page.tsx`，页面专属样式 `pages/<slug>/<slug>.css` 统一 scope 到 `.pg-<slug>` 前缀以隔离全局污染；较复杂页面另有 `data.ts` 抽离静态示例数据。

## 设计映射说明

- 设计稿 `Engine Management.html` 中「连接设置 / 编辑配置 / 高级操作」三个子视图在原型里以隐藏 `eng-view` + 点击克隆进弹窗呈现；本实现直接将对应 React 视图渲染进 `UIProvider` 弹窗，视觉与交互一致。
- 监控视图（指标 / Pods / 资源依赖 / Bot 或 Agent 编排 / 日志）由 `pages/engine-management/data.ts` 的类型化数据驱动，两套引擎复用同一套展示组件。
- 主题 / 语言 / 侧栏折叠分别持久化在 `stratark-theme` / `stratark-lang` / `stratark-sidebar`（与设计稿键名一致）。
