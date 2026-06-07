import { defineConfig, loadEnv, type Plugin } from "vite";
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";

const DEFAULT_ALLOWED_HOSTS = ["sta.cambria-tech.com"];
const DEV_SERVER_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Expires: "0",
  Pragma: "no-cache",
};

function readPort(value: string | undefined, fallback: number): number {
  const port = Number(value);
  return Number.isInteger(port) && port > 0 ? port : fallback;
}

function readHost(value: string | undefined): boolean | string {
  return value?.trim() || true;
}

function readBase(value: string | undefined): string {
  if (!value) return "/";
  const prefixed = value.startsWith("/") ? value : `/${value}`;
  return prefixed.endsWith("/") ? prefixed : `${prefixed}/`;
}

function readAllowedHosts(value: string | undefined): string[] {
  const hosts = value?.split(",").map((host) => host.trim()).filter(Boolean) ?? [];
  return Array.from(new Set([...DEFAULT_ALLOWED_HOSTS, ...hosts]));
}

function readOptionalPort(value: string | undefined): number | undefined {
  const port = Number(value);
  return Number.isInteger(port) && port > 0 ? port : undefined;
}

function readHmr(env: Record<string, string>): { protocol?: string; host?: string; clientPort?: number } | undefined {
  const hmr = {
    protocol: env.VITE_DEV_HMR_PROTOCOL?.trim() || undefined,
    host: env.VITE_DEV_HMR_HOST?.trim() || undefined,
    clientPort: readOptionalPort(env.VITE_DEV_HMR_CLIENT_PORT),
  };
  return Object.values(hmr).some(Boolean) ? hmr : undefined;
}

function htmlEnvPlugin(env: Record<string, string>): Plugin {
  return {
    name: "stratark-html-env",
    transformIndexHtml(html) {
      return html
        .replaceAll("__STRATARK_APP_TITLE__", env.VITE_APP_TITLE || "策舟 StratArk · AI Crypto Trading Platform")
        .replaceAll("__STRATARK_DEFAULT_THEME__", env.VITE_DEFAULT_THEME || "dark")
        .replaceAll("__STRATARK_DEFAULT_LANG__", env.VITE_DEFAULT_LANG || "zh");
    },
  };
}

function cloudflareModuleScriptPlugin(): Plugin {
  return {
    name: "stratark-cloudflare-module-script",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        return html.replaceAll("<script type=\"module\"", "<script type=\"module\" data-cfasync=\"false\"");
      },
    },
  };
}

// StratArk 前端：React 18 + Vite 6。端口、host、base 均可由 .env 覆盖。
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  return {
    base: readBase(env.VITE_BASE_PATH),
    plugins: [react(), htmlEnvPlugin(env), cloudflareModuleScriptPlugin()],
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      port: readPort(env.VITE_DEV_PORT, 3000),
      host: readHost(env.VITE_DEV_HOST),
      allowedHosts: readAllowedHosts(env.VITE_ALLOWED_HOSTS),
      headers: DEV_SERVER_HEADERS,
      hmr: readHmr(env),
    },
    preview: {
      port: readPort(env.VITE_PREVIEW_PORT, 3000),
      host: readHost(env.VITE_PREVIEW_HOST),
      allowedHosts: readAllowedHosts(env.VITE_ALLOWED_HOSTS),
    },
  };
});
