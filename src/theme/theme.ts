import { useSyncExternalStore } from "react";

export type ThemePref = "dark" | "light" | "auto";
export type ResolvedTheme = "dark" | "light";

const STORAGE_KEY = "stratark-theme";

function systemTheme(): ResolvedTheme {
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function getThemePref(): ThemePref {
  try {
    return (localStorage.getItem(STORAGE_KEY) as ThemePref) || "dark";
  } catch {
    return "dark";
  }
}

export function resolveTheme(pref: ThemePref): ResolvedTheme {
  return pref === "auto" ? systemTheme() : pref;
}

/** 写入主题偏好。优先复用 index.html 注入的 window.StratArkTheme，保证与 FOUC 预解析同源。 */
export function setThemePref(pref: ThemePref): void {
  if (window.StratArkTheme) {
    window.StratArkTheme.set(pref);
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, pref);
  } catch {
    /* ignore */
  }
  applyThemeAttributes(pref);
  window.dispatchEvent(new CustomEvent("stratark:theme", { detail: { pref } }));
}

function applyThemeAttributes(pref: ThemePref): void {
  const root = document.documentElement;
  root.setAttribute("data-theme", resolveTheme(pref));
  root.setAttribute("data-theme-pref", pref);
}

function subscribe(callback: () => void): () => void {
  window.addEventListener("stratark:theme", callback);
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", callback);
  return () => {
    window.removeEventListener("stratark:theme", callback);
    mq.removeEventListener("change", callback);
  };
}

export interface ThemeState {
  pref: ThemePref;
  resolved: ResolvedTheme;
  setPref: (pref: ThemePref) => void;
}

export function useTheme(): ThemeState {
  const pref = useSyncExternalStore(subscribe, getThemePref, () => "dark" as ThemePref);
  return { pref, resolved: resolveTheme(pref), setPref: setThemePref };
}
