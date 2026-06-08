/// <reference types="vite/client" />

import type { ThemePref } from "@/theme/theme";

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_APP_TITLE?: string;
  readonly VITE_BASE_PATH?: string;
  readonly VITE_DEFAULT_LANG?: string;
  readonly VITE_DEFAULT_THEME?: string;
  readonly VITE_OAUTH_GOOGLE_CLIENT_ID?: string;
  readonly VITE_OAUTH_MICROSOFT_CLIENT_ID?: string;
  readonly VITE_OAUTH_MICROSOFT_TENANT?: string;
  readonly VITE_OAUTH_REDIRECT_URI?: string;
  readonly VITE_DEV_HOST?: string;
  readonly VITE_DEV_PORT?: string;
  readonly VITE_PREVIEW_HOST?: string;
  readonly VITE_PREVIEW_PORT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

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
