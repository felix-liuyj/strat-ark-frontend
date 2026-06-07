import type { ReactNode } from "react";

/** 第三方账号绑定项（对应设计稿 .oa-row）。 */
export interface OAuthProvider {
  name: string;
  icon: ReactNode;
  bound: boolean;
  /** 已绑定时副文案（含 mono 标识片段，语言无关）。 */
  detail: ReactNode;
  /** 未绑定时副文案的 i18n key（user.unbound.*），渲染处经 t() 取双语。 */
  unboundDetail: string;
}

export const OAUTH_PROVIDERS: OAuthProvider[] = [
  {
    name: "Google",
    bound: true,
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"
        />
        <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"
        />
      </svg>
    ),
    detail: (
      <>
        alex.chen@<span className="mono">gmail.com</span> · 绑定于 2025-12-04
      </>
    ),
    unboundDetail: "user.unbound.google",
  },
  {
    name: "Microsoft",
    bound: false,
    icon: (
      <svg width="20" height="20" viewBox="0 0 23 23">
        <path fill="#F25022" d="M1 1h10v10H1z" />
        <path fill="#7FBA00" d="M12 1h10v10H12z" />
        <path fill="#00A4EF" d="M1 12h10v10H1z" />
        <path fill="#FFB900" d="M12 12h10v10H12z" />
      </svg>
    ),
    detail: null,
    unboundDetail: "user.unbound.microsoft",
  },
  {
    name: "GitHub",
    bound: true,
    icon: (
      <svg width="21" height="21" viewBox="0 0 24 24" fill="var(--text)">
        <path d="M12 1.5A10.5 10.5 0 0 0 8.68 22c.52.1.71-.23.71-.5v-1.74c-2.92.63-3.54-1.41-3.54-1.41-.48-1.21-1.17-1.54-1.17-1.54-.95-.65.07-.64.07-.64 1.06.07 1.61 1.09 1.61 1.09.94 1.6 2.46 1.14 3.06.87.1-.68.37-1.14.67-1.4-2.33-.27-4.78-1.17-4.78-5.18 0-1.15.41-2.08 1.09-2.82-.11-.27-.47-1.34.1-2.79 0 0 .89-.28 2.91 1.08a10.1 10.1 0 0 1 5.3 0c2.02-1.36 2.9-1.08 2.9-1.08.58 1.45.22 2.52.11 2.79.68.74 1.09 1.67 1.09 2.82 0 4.02-2.46 4.9-4.8 5.16.38.33.71.97.71 1.96v2.9c0 .28.19.61.72.5A10.5 10.5 0 0 0 12 1.5z" />
      </svg>
    ),
    detail: (
      <>
        <span className="mono">@alexchen</span> · 绑定于 2026-01-18
      </>
    ),
    unboundDetail: "user.unbound.github",
  },
  {
    name: "Apple",
    bound: false,
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--text)">
        <path d="M17.05 12.7c-.03-2.4 1.96-3.55 2.05-3.61-1.12-1.64-2.86-1.86-3.48-1.89-1.48-.15-2.89.87-3.64.87-.75 0-1.91-.85-3.14-.83-1.62.02-3.11.94-3.94 2.39-1.68 2.91-.43 7.22 1.2 9.58.8 1.16 1.75 2.46 3 2.41 1.2-.05 1.66-.78 3.11-.78 1.45 0 1.86.78 3.13.75 1.29-.02 2.11-1.18 2.9-2.34.91-1.34 1.29-2.64 1.31-2.71-.03-.01-2.51-.96-2.54-3.82zM14.7 5.6c.66-.8 1.1-1.92.98-3.03-.95.04-2.1.63-2.78 1.43-.61.71-1.14 1.84-1 2.93 1.06.08 2.14-.54 2.8-1.33z" />
      </svg>
    ),
    detail: null,
    unboundDetail: "user.unbound.apple",
  },
];

/** 活跃会话项（对应设计稿 .sess）。current=当前设备无退出按钮。 */
export interface SessionItem {
  id: string;
  icon: string;
  device: ReactNode;
  meta: string;
  current?: boolean;
}

export const SESSIONS: SessionItem[] = [
  { id: "macos", icon: "desktop", device: "macOS · Chrome", meta: "上海 · 192.168.··.·· · 刚刚", current: true },
  { id: "iphone", icon: "mobile", device: "iPhone · StratArk App", meta: "上海 · 2 小时前" },
  { id: "windows", icon: "desktop", device: "Windows · Edge", meta: "深圳 · 3 天前" },
];

/**
 * API Key 行（对应设计稿 .key-row）。revoked=已撤销行，无操作按钮、降透明度。
 * permission / lastUsed 存 i18n key（user.*），渲染处经 t() 取双语。
 */
export interface ApiKeyRow {
  id: string;
  name: string;
  key: string;
  permission: string;
  lastUsed: string;
  active: boolean;
  revoked?: boolean;
}

export const API_KEYS: ApiKeyRow[] = [
  { id: "k1", name: "Trading Bot", key: "sk_live_····a91f", permission: "user.readWrite", lastUsed: "user.lastUsed.10min", active: true },
  { id: "k2", name: "Read-only Dashboard", key: "sk_live_····3c7d", permission: "user.readOnly", lastUsed: "user.lastUsed.2days", active: true },
  { id: "k3", name: "Old Script", key: "sk_live_····0b22", permission: "user.readOnly", lastUsed: "user.lastUsed.revoked", active: false, revoked: true },
];

/** 本月用量条（对应设计稿 .usage-bar）。 */
export interface UsageBar {
  label: string;
  value: string;
  width: string;
  color: string;
}

export const USAGE_BARS: UsageBar[] = [
  { label: "交易机器人", value: "2 / 10", width: "20%", color: "var(--brand)" },
  { label: "策略", value: "4 / 20", width: "20%", color: "var(--blue)" },
  { label: "AI 分析次数", value: "186 / 300", width: "62%", color: "var(--warn)" },
  { label: "回测任务", value: "无限制", width: "100%", color: "var(--success)" },
];

/** 账单记录行（对应设计稿 Billing 表）。 */
export interface BillingRow {
  date: string;
  item: string;
  amount: string;
}

export const BILLING_ROWS: BillingRow[] = [
  { date: "2026-06-06", item: "Pro 月度订阅", amount: "$49.00" },
  { date: "2026-05-06", item: "Pro 月度订阅", amount: "$49.00" },
  { date: "2026-04-06", item: "Pro 月度订阅", amount: "$49.00" },
];
