import type { BadgeVariant } from "@/components/Badge";
import type { AuditActorType, AuditCategory, AuditStatus } from "@/types/audit";

/** 类别枚举 → { i18n label key, 徽标变体 }（对齐后端 AuditCategory）。 */
export const CAT: Record<AuditCategory, { label: string; variant: BadgeVariant }> = {
  auth: { label: "audit.categoryAuth", variant: "dry" },
  bot: { label: "audit.categoryBot", variant: "run" },
  strategy: { label: "audit.categoryStrategy", variant: "neutral" },
  signal: { label: "audit.categorySignal", variant: "dry" },
  risk: { label: "audit.categoryRisk", variant: "warn" },
  engine: { label: "audit.categoryEngine", variant: "neutral" },
  exchange: { label: "audit.categoryExchange", variant: "dry" },
  subscription: { label: "audit.categorySubscription", variant: "neutral" },
  settings: { label: "audit.categorySettings", variant: "neutral" },
  system: { label: "audit.categorySystem", variant: "neutral" },
};

/** 结果状态 → { i18n label key, 徽标变体 }（对齐后端 AuditStatus）。 */
export const STATUS: Record<AuditStatus, { label: string; variant: BadgeVariant }> = {
  success: { label: "audit.statusSuccess", variant: "run" },
  failed: { label: "audit.statusFailed", variant: "live" },
};

/** 角色（actorType）→ i18n label key。 */
export const ROLE_LABELS: Record<AuditActorType, string> = {
  admin: "audit.roleAdmin",
  system: "audit.roleSystem",
  user: "audit.roleUser",
};

/** 类别筛选 chip：第一项「全部」复用 common.all，其余对应 AuditCategory。 */
export const CAT_FILTERS: { key: AuditCategory | "all"; label: string }[] = [
  { key: "all", label: "common.all" },
  { key: "auth", label: "audit.categoryAuth" },
  { key: "bot", label: "audit.categoryBot" },
  { key: "strategy", label: "audit.categoryStrategy" },
  { key: "signal", label: "audit.categorySignal" },
  { key: "risk", label: "audit.categoryRisk" },
  { key: "engine", label: "audit.categoryEngine" },
  { key: "exchange", label: "audit.categoryExchange" },
  { key: "subscription", label: "audit.categorySubscription" },
  { key: "settings", label: "audit.categorySettings" },
  { key: "system", label: "audit.categorySystem" },
];

/** 角色 Seg 选项：全部 / 管理员 / 系统 / 用户。value=null 表示不过滤。 */
export const ROLE_FILTERS: { key: AuditActorType | null; label: string }[] = [
  { key: null, label: "audit.roleAll" },
  { key: "admin", label: "audit.roleAdmin" },
  { key: "system", label: "audit.roleSystem" },
  { key: "user", label: "audit.roleUser" },
];

/** 类别徽标变体（未知类别回退 neutral）。 */
export function categoryBadge(category: string): { label: string; variant: BadgeVariant } {
  return CAT[category as AuditCategory] ?? { label: category, variant: "neutral" };
}

/** 结果徽标变体（未知状态回退 neutral 并原样展示）。 */
export function statusBadge(status: string): { label: string; variant: BadgeVariant } {
  return STATUS[status as AuditStatus] ?? { label: status, variant: "neutral" };
}

/** 角色标签 key（未知角色原样展示）。 */
export function roleLabel(actorType: string): string {
  return ROLE_LABELS[actorType as AuditActorType] ?? actorType;
}

/** actorType → 头像样式后缀（system 走灰、user 走 api 暖色、admin/默认走品牌）。 */
export function avatarClass(actorType: string): string {
  if (actorType === "system") return "sys";
  if (actorType === "user") return "api";
  return "";
}

/** 取操作者名首字母（兜底 system 取 S、空名取 ?）。 */
export function actorInitial(actor: string): string {
  const trimmed = actor.trim();
  return trimmed ? trimmed[0]!.toUpperCase() : "?";
}

/** createdAt ISO → 本地化「月-日 时:分:秒」；解析失败回退原串。 */
export function auditTime(createdAt: string): string {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return createdAt;
  return date.toLocaleString([], {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

/** details 值转可展示字符串：对象 / 数组 JSON 化，原始量原样 String。 */
export function detailValue(value: unknown): string {
  if (value === null || value === undefined) return "-";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
