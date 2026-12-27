import { appEnv } from "@/config/env";
import { clearSession, getAccessToken, getAccessTokenExpiry, getRefreshToken, sessionScope, setTokens } from "@/auth/session";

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
  const url = new URL(apiPath, new URL(baseUrl, window.location.origin));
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
const refreshInflight = new Map<string, Promise<boolean>>();

async function refreshSession(refreshToken: string): Promise<boolean> {
  if (refreshToken !== getRefreshToken()) return Boolean(getRefreshToken());
  const response = await fetch(buildUrl("/auth/refresh"), {
    method: "POST",
    signal: AbortSignal.timeout(15000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });
  if (refreshToken !== getRefreshToken()) return Boolean(getRefreshToken());
  if (!response.ok) {
    if (response.status === 401) clearSession();
    return false;
  }
  const payload = (await response.json()) as { code?: string; data?: { accessToken: string; refreshToken: string } | null };
  if (refreshToken !== getRefreshToken()) return Boolean(getRefreshToken());
  if (payload.code !== "0000" || !payload.data) {
    if (payload.code === "2002") clearSession();
    return false;
  }
  setTokens(payload.data.accessToken, payload.data.refreshToken);
  return true;
}

export function ensureRefresh(): Promise<boolean> {
  const token = getRefreshToken();
  if (!token) return Promise.resolve(false);
  const pending = refreshInflight.get(token);
  if (pending) return pending;
  const refresh = () => refreshSession(token);
  const task = (navigator.locks ? navigator.locks.request("stratark-refresh", refresh) : refresh())
    .catch(() => false)
    .finally(() => refreshInflight.delete(token));
  refreshInflight.set(token, task);
  return task;
}

async function rawFetch(path: string, options: ApiRequestOptions, withAuth: boolean): Promise<Response> {
  const { body, headers, query, skipAuth: _skip, ...init } = options;
  return fetch(buildUrl(path, query), {
    ...init,
    signal: init.signal ?? AbortSignal.timeout(60000),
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
  const scope = sessionScope();
  const checkScope = () => {
    if (withAuth && scope !== sessionScope()) throw new DOMException("Session changed", "AbortError");
  };
  if (withAuth && getRefreshToken() && accessTokenExpiring()) {
    await ensureRefresh();
  }
  checkScope();
  let sentToken = getAccessToken();
  let response = await rawFetch(path, options, withAuth);

  checkScope();
  if (response.status === 401 && withAuth && getRefreshToken()) {
    const refreshed = sentToken !== getAccessToken() || await ensureRefresh();
    checkScope();
    if (refreshed) {
      sentToken = getAccessToken();
      response = await rawFetch(path, options, true);
    }
  }
  checkScope();
  if (!response.ok) {
    const message = await readErrorMessage(response);
    checkScope();
    if (response.status === 401 && withAuth && sentToken === getAccessToken() && !getRefreshToken()) clearSession();
    throw new Error(message);
  }
  const result = await parseJson<T>(response);
  checkScope();
  if (withAuth && options.method === "POST" && result && typeof result === "object" &&
      "code" in result && result.code === "0000" &&
      /^\/(?:notifications\/.*|notification-channels\/\d+\/test|signals(?:\/.*)?|bots\/\d+\/(?:start|stop|restart)|backtests|ai\/market-analysis)$/.test(path)) {
    window.dispatchEvent(new Event("stratark:navigation-changed"));
  }
  return result;
}

export const apiClient = {
  delete: <T>(path: string, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, method: "DELETE" }),
  get: <T>(path: string, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, method: "GET" }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, body, method: "PATCH" }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, body, method: "POST" }),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, body, method: "PUT" }),
};
