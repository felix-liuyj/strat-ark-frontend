/** Bots 列表页静态配置：图标类型与状态筛选项。列表数据来自真实接口 listBots()。 */

export type BotIconKind = "trend" | "mean" | "breakout";

/** 图标轮换序列（接口未返回 icon，按索引取色形，保留装饰多样性）。 */
export const BOT_ICON_KINDS: BotIconKind[] = ["trend", "mean", "breakout"];

/** 按行索引推导图标类型。 */
export function botIconKind(index: number): BotIconKind {
  return BOT_ICON_KINDS[index % BOT_ICON_KINDS.length];
}

/** 状态筛选项（toolbar chips）。 */
export const STATUS_FILTERS = ["all", "running", "dry", "stopped"] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];
