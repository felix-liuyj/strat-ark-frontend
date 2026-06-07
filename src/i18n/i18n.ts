import { useCallback, useSyncExternalStore } from "react";
import { appEnv, type AppLang } from "@/config/env";
import { MESSAGES } from "@/i18n/messages";

export type Lang = AppLang;

const STORAGE_KEY = "stratark-lang";

export function getLang(): Lang {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "en" || stored === "zh") return stored;
    return appEnv.defaultLang;
  } catch {
    return appEnv.defaultLang;
  }
}

export function setLang(lang: Lang): void {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* ignore */
  }
  document.documentElement.lang = lang;
  window.dispatchEvent(new CustomEvent("stratark:lang", { detail: { lang } }));
}

/** 同步 <html lang> 与存储值（应用启动时调用一次）。 */
export function applyLang(): void {
  document.documentElement.lang = getLang();
}

/**
 * 按「共同 key」翻译：语言之间隔离（zh / en 各一份目录），以同一 key 取文案。
 * 缺失时直接回退 key 本身，避免跨语言目录兜底掩盖缺失。见 [[i18n-architecture]]。
 */
export function translate(key: string, lang: Lang): string {
  return MESSAGES[lang][key] ?? key;
}

/** 模块级 t（用当前语言）。组件内请用 useT() 以便语言切换时重渲染。 */
export function t(key: string): string {
  return translate(key, getLang());
}

function subscribe(callback: () => void): () => void {
  window.addEventListener("stratark:lang", callback);
  return () => window.removeEventListener("stratark:lang", callback);
}

export interface LangState {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

export function useLang(): LangState {
  const lang = useSyncExternalStore(subscribe, getLang, () => appEnv.defaultLang);
  return { lang, setLang };
}

/** 响应式翻译 hook：语言切换时使用方组件自动重渲染。 */
export function useT(): (key: string) => string {
  const lang = useSyncExternalStore(subscribe, getLang, () => appEnv.defaultLang);
  return useCallback((key: string) => translate(key, lang), [lang]);
}
