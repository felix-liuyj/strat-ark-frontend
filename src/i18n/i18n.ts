import { useCallback, useSyncExternalStore } from "react";
import { EN } from "@/i18n/dict";

export type Lang = "zh" | "en";

const STORAGE_KEY = "stratark-lang";

export function getLang(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "zh";
  } catch {
    return "zh";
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

const hasCJK = (s: string) => /[㐀-鿿]/.test(s);

/** 对「中文 · English」/「English · 中文」双语串自动拆分，未登记词典时兜底。 */
function autoSplit(src: string): { zh: string; en: string } | null {
  const parts = src.split(" · ");
  if (parts.length !== 2) return null;
  const a = parts[0].trim();
  const b = parts[1].trim();
  const ca = hasCJK(a);
  const cb = hasCJK(b);
  if (ca && !cb && /[A-Za-z0-9]/.test(b)) return { zh: a, en: b };
  if (cb && !ca && /[A-Za-z0-9]/.test(a)) return { zh: b, en: a };
  return null;
}

/** 按指定语言翻译一个中文源串（zh 返回源串本身或双语 zh 部分）。 */
export function translate(src: string, lang: Lang): string {
  if (lang === "en") {
    if (EN[src] !== undefined) return EN[src];
    const v = autoSplit(src);
    return v ? v.en : src;
  }
  const v = autoSplit(src);
  return v ? v.zh : src;
}

/** 模块级 t（用当前语言）。组件内请用 useT() 以便语言切换时重渲染。 */
export function t(src: string): string {
  return translate(src, getLang());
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
  const lang = useSyncExternalStore(subscribe, getLang, () => "zh" as Lang);
  return { lang, setLang };
}

/** 响应式翻译 hook：语言切换时使用方组件自动重渲染。 */
export function useT(): (src: string) => string {
  const lang = useSyncExternalStore(subscribe, getLang, () => "zh" as Lang);
  return useCallback((src: string) => translate(src, lang), [lang]);
}
