/** 通知中心静态示例数据（与设计稿脚本严格一致）。 */

export type NotifType = "trade" | "risk" | "alert" | "bot" | "ai";

export interface NotifIcon {
  bg: string;
  color: string;
}

/** 类型到图标配色（设计稿 ico 映射；svg 子图元在页面按类型渲染以求逐像素一致）。 */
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
  { type: "trade", title: "notif.itemTradeBtcTitle", desc: "notif.itemTradeBtcDesc", time: "10:42", unread: true },
  { type: "risk", title: "notif.itemRiskVolTitle", desc: "notif.itemRiskVolDesc", time: "08:15", unread: true },
  { type: "ai", title: "notif.itemAiTitle", desc: "notif.itemAiDesc", time: "10:25", unread: true },
  { type: "bot", title: "notif.itemBotStartTitle", desc: "notif.itemBotStartDesc", time: "09:30", unread: true },
  { type: "alert", title: "notif.itemRejectedTitle", desc: "notif.itemRejectedDesc", time: "08:50", unread: true },
  { type: "trade", title: "notif.itemTradeEthTitle", desc: "notif.itemTradeEthDesc", time: "08:55", unread: false },
  { type: "risk", title: "notif.itemScanTitle", desc: "notif.itemScanDesc", time: "10:00", unread: false },
  { type: "bot", title: "notif.itemBacktestTitle", desc: "notif.itemBacktestDesc", time: "notif.timeYesterday", unread: false },
];

/** 渠道列表（设计稿 Channels）。图标改为内嵌 SVG（按 kind 渲染），符合项目「禁止字符图标 / Emoji」。 */
export type ChannelKind = "web" | "email" | "telegram" | "lark" | "slack" | "discord" | "webhook" | "sms" | "apppush";

export interface ChannelRow {
  kind: ChannelKind;
  name: string;
  sub: string;
  on: boolean;
}

export const CHANNELS: ChannelRow[] = [
  { kind: "web", name: "notif.chWeb", sub: "notif.chWebSub", on: true },
  { kind: "email", name: "notif.chEmail", sub: "alex@stratark.io", on: true },
  { kind: "telegram", name: "notif.chTelegram", sub: "@stratark_alex", on: true },
  { kind: "lark", name: "notif.chLark", sub: "notif.chUnbound", on: false },
  { kind: "slack", name: "notif.chSlack", sub: "notif.chUnbound", on: false },
  { kind: "discord", name: "notif.chDiscord", sub: "notif.chUnbound", on: false },
  { kind: "webhook", name: "notif.chWebhook", sub: "notif.chWebhookSub", on: false },
  { kind: "sms", name: "notif.chSms", sub: "notif.chSmsSub", on: false },
  { kind: "apppush", name: "notif.chAppPush", sub: "notif.chAppPushSub", on: false },
];

/** 事件开关列表（设计稿 Events）。 */
export interface EventRow {
  name: string;
  on: boolean;
}

export const EVENTS: EventRow[] = [
  { name: "notif.evBotStartStop", on: true },
  { name: "notif.evNewSignal", on: true },
  { name: "notif.evOrderFilled", on: true },
  { name: "notif.evStopLoss", on: true },
  { name: "notif.evDailyLoss", on: true },
  { name: "notif.evApiKey", on: true },
  { name: "notif.evBacktestDone", on: false },
];

/** 筛选项（值为 i18n key，渲染时经 t() 取文案；全部/未读单独处理）。 */
export const NOTIF_FILTERS = [
  "notif.filterAll",
  "notif.filterUnread",
  "notif.filterTrade",
  "notif.filterRisk",
  "notif.filterSystem",
] as const;
export type NotifFilterKey = (typeof NOTIF_FILTERS)[number];

/** 类型筛选 key 到命中的通知类型集合（全部/未读单独处理）。 */
export const FILTER_TYPES: Record<
  Exclude<NotifFilterKey, "notif.filterAll" | "notif.filterUnread">,
  NotifType[]
> = {
  "notif.filterTrade": ["trade"],
  "notif.filterRisk": ["risk", "alert"],
  "notif.filterSystem": ["bot", "ai"],
};
