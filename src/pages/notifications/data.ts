/** 通知中心静态配置（类型、渠道与订阅矩阵定义；业务数据来自 API）。 */
import type { ChannelKind } from "@/types/notifications";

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

/** 渠道列表（设计稿 Channels）。图标改为内嵌 SVG（按 kind 渲染），符合项目「禁止字符图标 / Emoji」。 */
export interface ChannelRow {
  kind: ChannelKind;
  name: string;
  sub: string;
  on: boolean;
}

export const CHANNELS: ChannelRow[] = [
  { kind: "web", name: "notif.chWeb", sub: "notif.chWebSub", on: true },
  { kind: "email", name: "notif.chEmail", sub: "notif.chUnbound", on: false },
  { kind: "telegram", name: "notif.chTelegram", sub: "notif.chUnbound", on: false },
  { kind: "lark", name: "notif.chLark", sub: "notif.chUnbound", on: false },
  { kind: "slack", name: "notif.chSlack", sub: "notif.chUnbound", on: false },
  { kind: "discord", name: "notif.chDiscord", sub: "notif.chUnbound", on: false },
  { kind: "webhook", name: "notif.chWebhook", sub: "notif.chWebhookSub", on: false },
  { kind: "sms", name: "notif.chSms", sub: "notif.chSmsSub", on: false },
  { kind: "apppush", name: "notif.chAppPush", sub: "notif.chAppPushSub", on: false },
];

/**
 * 通知流类型筛选项。value 为 null 表示「全部」（不传 notif_type），其余直接对应
 * 后端 notif_type 查询参数；label 为 i18n key，渲染时经 t() 取文案。
 */
export interface NotifTypeFilter {
  value: NotifType | null;
  label: string;
}

export const NOTIF_TYPE_FILTERS: NotifTypeFilter[] = [
  { value: null, label: "notif.filterAll" },
  { value: "trade", label: "notif.filterTrade" },
  { value: "risk", label: "notif.filterRisk" },
  { value: "alert", label: "notif.filterAlert" },
  { value: "bot", label: "notif.filterBot" },
  { value: "ai", label: "notif.filterAi" },
];

/**
 * 事件订阅矩阵的「行」：每个可订阅事件。eventKey 为后端订阅记录稳定标识
 * （对齐 models/notification.py 注释：bot_lifecycle / new_signal / order_filled
 * 等），label 为 i18n key，channels 为该事件默认开启的渠道集合（后端无种子时的兜底）。
 */
export interface NotifEventRow {
  eventKey: string;
  label: string;
  channels: ChannelKind[];
}

export const NOTIF_EVENTS: NotifEventRow[] = [
  { eventKey: "bot_lifecycle", label: "notif.evBotStartStop", channels: ["web", "email", "telegram"] },
  { eventKey: "new_signal", label: "notif.evNewSignal", channels: ["web", "telegram"] },
  { eventKey: "order_filled", label: "notif.evOrderFilled", channels: ["web", "email", "telegram"] },
  { eventKey: "stop_loss", label: "notif.evStopLoss", channels: ["web", "email", "telegram"] },
  { eventKey: "daily_loss", label: "notif.evDailyLoss", channels: ["web", "email"] },
  { eventKey: "api_key", label: "notif.evApiKey", channels: ["web", "email"] },
  { eventKey: "backtest_done", label: "notif.evBacktestDone", channels: ["web"] },
];

/**
 * 事件订阅矩阵的「列」：可投递渠道。kind 对齐后端 channel_kind 枚举，
 * label 复用渠道卡的 i18n key。
 */
export interface NotifMatrixChannel {
  kind: ChannelKind;
  label: string;
}

export const NOTIF_MATRIX_CHANNELS: NotifMatrixChannel[] = [
  { kind: "web", label: "notif.chWeb" },
  { kind: "email", label: "notif.chEmail" },
  { kind: "telegram", label: "notif.chTelegram" },
  { kind: "lark", label: "notif.chLark" },
  { kind: "slack", label: "notif.chSlack" },
  { kind: "discord", label: "notif.chDiscord" },
  { kind: "webhook", label: "notif.chWebhook" },
  { kind: "sms", label: "notif.chSms" },
  { kind: "apppush", label: "notif.chAppPush" },
];
