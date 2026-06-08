import type { Plan } from "@/auth/auth";

/* =========================================================================
   套餐顺序映射：用于判定升级 / 降级方向（与后端 _PLAN_ORDER 对齐）。
   套餐元数据（名称 / 特性 / 价格 / 额度）已收敛至后端 GET /plans，
   前端不再保留本地副本；套餐名按 subscription.plan.{code} i18n key 约定渲染。
   ========================================================================= */
export const PLAN_ORDER: Record<Plan, number> = { free: 0, pro: 1, team: 2 };
