/** Trades 交易记录页 UI 配置常量（状态筛选 chip）。
   业务数据与字段类型见 @/types/trades，统一从后端 API 获取；
   Bot 多选筛选项从当前模式的成交和持仓中生成，不在此写死。 */

/** 状态筛选项（单选 chips）。值为业务 token，渲染时映射 i18n key。 */
export const TRADE_FILTERS = ["all", "open", "closed", "profit", "loss"] as const;
export type TradeFilter = (typeof TRADE_FILTERS)[number];
