/** 通知中心静态示例数据（与设计稿脚本严格一致）。 */

export type NotifType = "trade" | "risk" | "alert" | "bot" | "ai";

export interface NotifIcon {
  bg: string;
  color: string;
}

/** 类型 → 图标配色（设计稿 ico 映射；svg 子图元在页面按类型渲染以求逐像素一致）。 */
export const NOTIF_ICONS: Record<NotifType, NotifIcon> = {
  trade: { bg: "rgba(34,197,94,.12)", color: "var(--success)" },
  risk: { bg: "rgba(245,158,11,.12)", color: "var(--warn)" },
  alert: { bg: "rgba(239,68,68,.12)", color: "var(--danger)" },
  bot: { bg: "rgba(59,130,246,.12)", color: "var(--blue-soft)" },
  ai: { bg: "rgba(94,234,212,.12)", color: "var(--brand)" },
};

export interface NotifItem {
  type: NotifType;
  title: string;
  desc: string;
  time: string;
  unread: boolean;
}

export const NOTIFS: NotifItem[] = [
  { type: "trade", title: "订单成交 · BTC/USDT", desc: "BTC Trend Bot 平仓 0.18 @ 68,610，盈利 +1.8%", time: "10:42", unread: true },
  { type: "risk", title: "波动率过滤触发", desc: "SOL/USDT 波动异常，仓位自动下调 50%", time: "08:15", unread: true },
  { type: "ai", title: "AI 分析完成 · BTC/USDT", desc: "综合建议 Watch，信心 72%，建议中等仓位", time: "10:25", unread: true },
  { type: "bot", title: "Bot 启动 · ETH Mean Rev", desc: "Dry-run 模式启动成功，开始监控信号", time: "09:30", unread: true },
  { type: "alert", title: "信号被拒绝 · DOGE/USDT", desc: "置信度 44% 低于阈值，风控已拦截", time: "08:50", unread: true },
  { type: "trade", title: "订单成交 · ETH/USDT", desc: "ETH Mean Rev 平仓 3.1 @ 3,512，盈利 +1.9%", time: "08:55", unread: false },
  { type: "risk", title: "每日风控扫描完成", desc: "未发现高风险项，系统正常", time: "10:00", unread: false },
  { type: "bot", title: "回测完成 · Trend EMA RSI V1", desc: "总收益 +23.8%，最大回撤 -9.1%", time: "昨日", unread: false },
];

/** 渠道列表（设计稿 Channels）。图标改为内嵌 SVG（按 kind 渲染），符合项目「禁止字符图标 / Emoji」。 */
export type ChannelKind = "web" | "email" | "telegram" | "lark" | "discord" | "webhook";

export interface ChannelRow {
  kind: ChannelKind;
  name: string;
  sub: string;
  on: boolean;
}

export const CHANNELS: ChannelRow[] = [
  { kind: "web", name: "Web 站内通知", sub: "实时推送到通知中心", on: true },
  { kind: "email", name: "Email 邮件", sub: "alex@stratark.io", on: true },
  { kind: "telegram", name: "Telegram", sub: "@stratark_alex", on: true },
  { kind: "lark", name: "飞书 / Lark", sub: "未绑定", on: false },
  { kind: "discord", name: "Discord", sub: "未绑定", on: false },
  { kind: "webhook", name: "Webhook", sub: "自定义 HTTP 回调", on: false },
];

/** 事件开关列表（设计稿 Events）。 */
export interface EventRow {
  name: string;
  on: boolean;
}

export const EVENTS: EventRow[] = [
  { name: "Bot 启动 / 停止", on: true },
  { name: "新信号生成", on: true },
  { name: "订单成交", on: true },
  { name: "止损触发", on: true },
  { name: "每日亏损达阈值", on: true },
  { name: "API Key 异常", on: true },
  { name: "回测 / AI 分析完成", on: false },
];

/** 筛选项 → 命中的通知类型集合（全部/未读单独处理）。 */
export const NOTIF_FILTERS = ["全部", "未读", "交易", "风控", "系统"] as const;
export type NotifFilterKey = (typeof NOTIF_FILTERS)[number];

export const FILTER_TYPES: Record<Exclude<NotifFilterKey, "全部" | "未读">, NotifType[]> = {
  交易: ["trade"],
  风控: ["risk", "alert"],
  系统: ["bot", "ai"],
};
