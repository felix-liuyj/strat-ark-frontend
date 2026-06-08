/** Trades 交易记录页 UI 配置常量（筛选 chip / Bot 多选项）。
   业务数据与字段类型见 @/types/trades，统一从后端 API 获取。 */

/** 状态筛选项（单选 chips）。值为业务 token，渲染时映射 i18n key，并作为 listTrades 的 statusFilter。 */
export const TRADE_FILTERS = ["all", "open", "closed", "profit", "loss"] as const;
export type TradeFilter = (typeof TRADE_FILTERS)[number];

/** Bot 多选筛选项（data-multi chips，默认全选）。拼接后作为 listTrades 的 bots 过滤参数。 */
export const TRADE_BOTS = ["BTC Trend Bot", "ETH Mean Rev"] as const;
