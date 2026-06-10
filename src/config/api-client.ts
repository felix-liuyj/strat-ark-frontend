import { appEnv } from "@/config/env";
import { clearSession, getAccessToken, getAccessTokenExpiry, getRefreshToken, setTokens } from "@/auth/session";

type QueryValue = boolean | number | string | null | undefined;

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  query?: Record<string, QueryValue>;
  /** 跳过自动注入 Authorization 与 401 刷新（用于登录 / 注册 / 刷新本身）。 */
  skipAuth?: boolean;
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const baseUrl = `${appEnv.apiBaseUrl.replace(/\/+$/, "")}/`;
  const apiPath = path.replace(/^\/+/, "");
  const url = new URL(apiPath, baseUrl);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
  }
  return url.toString();
}

function buildHeaders(headers: HeadersInit | undefined, body: unknown, withAuth: boolean): Headers {
  const next = new Headers(headers);
  if (body !== undefined && !next.has("Content-Type")) next.set("Content-Type", "application/json");
  if (withAuth && !next.has("Authorization")) {
    const token = getAccessToken();
    if (token) next.set("Authorization", `Bearer ${token}`);
  }
  return next;
}

async function parseJson<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

/** 从错误响应体解出后端 message，失败回退状态码文案。 */
async function readErrorMessage(response: Response): Promise<string> {
  try {
    const payload = (await response.json()) as { message?: string };
    if (payload?.message) return payload.message;
  } catch {
    /* ignore */
  }
  return `API request failed: ${response.status}`;
}

/* ---- 401 静默刷新：并发请求共享同一 inflight Promise，避免 rotation 互相失效 ---- */
let refreshInflight: Promise<boolean> | null = null;

async function refreshSession(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;
  const response = await fetch(buildUrl("/auth/refresh"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  if (!response.ok) return false;
  const payload = (await response.json()) as { code?: string; data?: { accessToken: string; refreshToken: string } | null };
  if (payload.code !== "0000" || !payload.data) return false;
  setTokens(payload.data.accessToken, payload.data.refreshToken);
  return true;
}

function ensureRefresh(): Promise<boolean> {
  if (!refreshInflight) {
    refreshInflight = refreshSession()
      .catch(() => false)
      .finally(() => {
        refreshInflight = null;
      });
  }
  return refreshInflight;
}

async function rawFetch(path: string, options: ApiRequestOptions, withAuth: boolean): Promise<Response> {
  const { body, headers, query, skipAuth: _skip, ...init } = options;
  return fetch(buildUrl(path, query), {
    ...init,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: buildHeaders(headers, body, withAuth),
  });
}

/** access 距过期不足 60s（或已过期）视为"快过期"，请求前主动刷新，避免请求中途 401。 */
const EXPIRY_SKEW_SECONDS = 60;

function accessTokenExpiring(): boolean {
  const exp = getAccessTokenExpiry();
  if (exp === null) return false;
  return exp - Date.now() / 1000 < EXPIRY_SKEW_SECONDS;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const withAuth = !options.skipAuth;
  if (withAuth && getRefreshToken() && accessTokenExpiring()) {
    await ensureRefresh();
  }
  let response = await rawFetch(path, options, withAuth);

  if (response.status === 401 && withAuth && getRefreshToken()) {
    const refreshed = await ensureRefresh();
    if (refreshed) {
      response = await rawFetch(path, options, true);
    } else {
      clearSession();
    }
  }

  if (!response.ok) throw new Error(await readErrorMessage(response));
  return parseJson<T>(response);
}

export const apiClient = {
  delete: <T>(path: string, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, method: "DELETE" }),
  get: <T>(path: string, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, method: "GET" }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, body, method: "PATCH" }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, body, method: "POST" }),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, body, method: "PUT" }),
};
