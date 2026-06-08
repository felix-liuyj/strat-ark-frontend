/* =========================================================================
   Settings 设置页选项映射常量。配置项「存储值 ↔ 展示」与下拉选项集中在此，
   避免散落页面；展示标签走 i18n key（labelKey）或对外可见的原始值（value）。
   后端各分组 items 键见 view_models/settings 默认种子。
   ========================================================================= */

/** 单个下拉/分段选项：value 为入库值，labelKey 为 i18n key（无则用 value 展示）。 */
export interface SettingsOption {
  value: string;
  labelKey?: string;
}

/** General · 界面语言（与 i18n 语言码对齐）。 */
export const LANGUAGE_OPTIONS: SettingsOption[] = [
  { value: "zh-CN", labelKey: "settings.langZh" },
  { value: "en-US" },
];

/** General · 时区。 */
export const TIMEZONE_OPTIONS: SettingsOption[] = [
  { value: "UTC+8", labelKey: "settings.tzBeijing" },
  { value: "UTC+0" },
  { value: "UTC-5" },
];

/** General · 默认交易所。 */
export const EXCHANGE_OPTIONS: SettingsOption[] = [
  { value: "Binance Futures" },
  { value: "Bybit Spot" },
];

/** General · 计价货币。 */
export const QUOTE_OPTIONS: SettingsOption[] = [
  { value: "USDT" },
  { value: "USD" },
  { value: "USDC" },
];

/** LLM · 服务商。 */
export const PROVIDER_OPTIONS: SettingsOption[] = [
  { value: "Anthropic" },
  { value: "OpenAI" },
  { value: "Local", labelKey: "settings.localSelfHosted" },
];

/** LLM · 分析模型。 */
export const MODEL_OPTIONS: SettingsOption[] = [
  { value: "claude-sonnet", labelKey: "settings.claudeSonnetRec" },
  { value: "claude-opus" },
  { value: "gpt-4o" },
];

/** Appearance · 配色模式。 */
export const COLOR_MODE_OPTIONS: SettingsOption[] = [
  { value: "dark", labelKey: "settings.dark" },
  { value: "light", labelKey: "settings.light" },
  { value: "system", labelKey: "settings.followSystem" },
];

/** Appearance · 信息密度。 */
export const DENSITY_OPTIONS: SettingsOption[] = [
  { value: "comfortable", labelKey: "settings.comfortable" },
  { value: "standard", labelKey: "settings.standard" },
  { value: "compact", labelKey: "settings.compact" },
];

/** Appearance · 品牌强调色候选（入库存十六进制）。 */
export const ACCENT_COLORS: string[] = ["#5EEAD4", "#3B82F6", "#22C55E", "#A78BFA"];

/** Data · 审计日志保留时长。 */
export const AUDIT_RETENTION_OPTIONS: SettingsOption[] = [
  { value: "90d", labelKey: "settings.retain90d" },
  { value: "1y", labelKey: "settings.retain1y" },
  { value: "forever", labelKey: "settings.retainForever" },
];

/** 清除目标（与后端 ClearDataForm.target 对齐）。 */
export const CLEAR_TARGET_MARKET = "market_cache";
export const CLEAR_TARGET_BOTS = "bots_strategies";

/** 读取分组某键的字符串值；缺失回退默认。 */
export function readString(items: Record<string, unknown>, key: string, fallback = ""): string {
  const value = items[key];
  return value === undefined || value === null ? fallback : String(value);
}

/** 读取分组某键的布尔值；缺失回退默认。 */
export function readBool(items: Record<string, unknown>, key: string, fallback = false): boolean {
  const value = items[key];
  return value === undefined || value === null ? fallback : Boolean(value);
}

/** 读取分组某键的数值；缺失或非数回退默认。 */
export function readNumber(items: Record<string, unknown>, key: string, fallback = 0): number {
  const value = Number(items[key]);
  return Number.isFinite(value) ? value : fallback;
}

/** 在选项表中按 value 求下标；找不到回退 0（用于分段/下拉默认选中）。 */
export function optionIndex(options: SettingsOption[], value: string): number {
  const index = options.findIndex((opt) => opt.value === value);
  return index >= 0 ? index : 0;
}
