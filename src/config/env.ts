export type AppLang = "zh" | "en";
export type AppTheme = "dark" | "light" | "auto";

const DEFAULT_API_BASE_URL = "http://localhost:8000";
const DEFAULT_APP_TITLE = "StratArk · AI Crypto Trading Platform";

/** 运行时配置（public/runtime-config.js，生产容器启动时覆写），优先于构建期 env。 */
declare global {
  interface Window {
    __STRATARK_RUNTIME__?: { apiBaseUrl?: string };
  }
}

function readRuntimeApiBaseUrl(): string {
  if (typeof window === "undefined") return "";
  const value = window.__STRATARK_RUNTIME__?.apiBaseUrl;
  return typeof value === "string" ? value.trim() : "";
}
type EnvName =
  | "VITE_API_BASE_URL"
  | "VITE_APP_TITLE"
  | "VITE_DEFAULT_LANG"
  | "VITE_DEFAULT_THEME"
  | "VITE_OAUTH_GOOGLE_CLIENT_ID"
  | "VITE_OAUTH_MICROSOFT_CLIENT_ID"
  | "VITE_OAUTH_MICROSOFT_TENANT"
  | "VITE_OAUTH_REDIRECT_URI";

function readEnv(name: EnvName): string {
  const value = import.meta.env[name];
  return typeof value === "string" ? value.trim() : "";
}

function normalizeBasePath(value: string): string {
  if (!value) return "/";
  const prefixed = value.startsWith("/") ? value : `/${value}`;
  return prefixed.endsWith("/") ? prefixed : `${prefixed}/`;
}

function normalizeRouterBasename(value: string): string {
  const basePath = normalizeBasePath(value);
  return basePath === "/" ? "/" : basePath.slice(0, -1);
}

function readLang(value: string): AppLang {
  return value === "en" ? "en" : "zh";
}

function readTheme(value: string): AppTheme {
  if (value === "light" || value === "auto") return value;
  return "dark";
}

export const appEnv = {
  apiBaseUrl: readRuntimeApiBaseUrl() || readEnv("VITE_API_BASE_URL") || DEFAULT_API_BASE_URL,
  appTitle: readEnv("VITE_APP_TITLE") || DEFAULT_APP_TITLE,
  basePath: normalizeBasePath(import.meta.env.BASE_URL || "/"),
  routerBasename: normalizeRouterBasename(import.meta.env.BASE_URL || "/"),
  defaultLang: readLang(readEnv("VITE_DEFAULT_LANG")),
  defaultTheme: readTheme(readEnv("VITE_DEFAULT_THEME")),
  oauthGoogleClientId: readEnv("VITE_OAUTH_GOOGLE_CLIENT_ID"),
  oauthMicrosoftClientId: readEnv("VITE_OAUTH_MICROSOFT_CLIENT_ID"),
  oauthMicrosoftTenant: readEnv("VITE_OAUTH_MICROSOFT_TENANT") || "common",
  oauthRedirectUri: readEnv("VITE_OAUTH_REDIRECT_URI"),
} as const;
