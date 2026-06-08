import type { ReactNode } from "react";
import type { OAuthProvider } from "@/types/user";

/* =========================================================================
   用户中心页静态资料：仅保留与后端无关的展示资源（第三方品牌图标、会话设备
   图标映射、provider 显示名）。账号绑定状态 / 会话 / API Key 等动态数据全部
   走真实后端接口，不再内联 mock。
   ========================================================================= */

/** 第三方账号品牌图标（内嵌 SVG，按 provider 取用）。 */
export const PROVIDER_ICONS: Record<OAuthProvider, ReactNode> = {
  google: (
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
  microsoft: (
    <svg width="20" height="20" viewBox="0 0 23 23">
      <path fill="#F25022" d="M1 1h10v10H1z" />
      <path fill="#7FBA00" d="M12 1h10v10H12z" />
      <path fill="#00A4EF" d="M1 12h10v10H1z" />
      <path fill="#FFB900" d="M12 12h10v10H12z" />
    </svg>
  ),
  github: (
    <svg width="21" height="21" viewBox="0 0 24 24" fill="var(--text)">
      <path d="M12 1.5A10.5 10.5 0 0 0 8.68 22c.52.1.71-.23.71-.5v-1.74c-2.92.63-3.54-1.41-3.54-1.41-.48-1.21-1.17-1.54-1.17-1.54-.95-.65.07-.64.07-.64 1.06.07 1.61 1.09 1.61 1.09.94 1.6 2.46 1.14 3.06.87.1-.68.37-1.14.67-1.4-2.33-.27-4.78-1.17-4.78-5.18 0-1.15.41-2.08 1.09-2.82-.11-.27-.47-1.34.1-2.79 0 0 .89-.28 2.91 1.08a10.1 10.1 0 0 1 5.3 0c2.02-1.36 2.9-1.08 2.9-1.08.58 1.45.22 2.52.11 2.79.68.74 1.09 1.67 1.09 2.82 0 4.02-2.46 4.9-4.8 5.16.38.33.71.97.71 1.96v2.9c0 .28.19.61.72.5A10.5 10.5 0 0 0 12 1.5z" />
    </svg>
  ),
  apple: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="var(--text)">
      <path d="M17.05 12.7c-.03-2.4 1.96-3.55 2.05-3.61-1.12-1.64-2.86-1.86-3.48-1.89-1.48-.15-2.89.87-3.64.87-.75 0-1.91-.85-3.14-.83-1.62.02-3.11.94-3.94 2.39-1.68 2.91-.43 7.22 1.2 9.58.8 1.16 1.75 2.46 3 2.41 1.2-.05 1.66-.78 3.11-.78 1.45 0 1.86.78 3.13.75 1.29-.02 2.11-1.18 2.9-2.34.91-1.34 1.29-2.64 1.31-2.71-.03-.01-2.51-.96-2.54-3.82zM14.7 5.6c.66-.8 1.1-1.92.98-3.03-.95.04-2.1.63-2.78 1.43-.61.71-1.14 1.84-1 2.93 1.06.08 2.14-.54 2.8-1.33z" />
    </svg>
  ),
};

/** provider 显示名（后端返回的是小写枚举，展示用规范名）。 */
export const PROVIDER_LABELS: Record<OAuthProvider, string> = {
  google: "Google",
  microsoft: "Microsoft",
  github: "GitHub",
  apple: "Apple",
};

/** provider 未绑定时的副文案 i18n key。 */
export const PROVIDER_UNBOUND_KEY: Record<OAuthProvider, string> = {
  google: "user.unbound.google",
  microsoft: "user.unbound.microsoft",
  github: "user.unbound.github",
  apple: "user.unbound.apple",
};

/** 后端 provider 顺序（绑定区渲染顺序固定，避免后端返回顺序波动）。 */
export const PROVIDER_ORDER: OAuthProvider[] = ["google", "microsoft", "github", "apple"];

/** 会话设备图标（内嵌 SVG，按 deviceKind 区分移动 / 桌面）。 */
export function SessionIcon({ kind }: { kind: string }) {
  const mobile = kind === "mobile" || kind === "phone" || kind === "tablet";
  return (
    <svg width="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
      {mobile ? (
        <>
          <rect x="7" y="2" width="10" height="20" rx="2" />
          <path d="M11 18h2" />
        </>
      ) : (
        <>
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </>
      )}
    </svg>
  );
}
