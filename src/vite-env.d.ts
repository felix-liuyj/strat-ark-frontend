/// <reference types="vite/client" />

import type { ThemePref } from "@/theme/theme";

declare global {
  interface Window {
    StratArkTheme?: {
      pref: () => ThemePref;
      resolve: (p: ThemePref) => "light" | "dark";
      apply: () => void;
      set: (p: ThemePref) => void;
    };
    toggleTheme?: () => void;
  }
}

export {};
