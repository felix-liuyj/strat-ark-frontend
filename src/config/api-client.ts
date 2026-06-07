import { appEnv } from "@/config/env";

type QueryValue = boolean | number | string | null | undefined;

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  query?: Record<string, QueryValue>;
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

function buildHeaders(headers?: HeadersInit, body?: unknown): Headers {
  const next = new Headers(headers);
  if (body !== undefined && !next.has("Content-Type")) next.set("Content-Type", "application/json");
  return next;
}

async function parseJson<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { body, headers, query, ...init } = options;
  const response = await fetch(buildUrl(path, query), {
    ...init,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: buildHeaders(headers, body),
  });
  if (!response.ok) throw new Error(`API request failed: ${response.status}`);
  return parseJson<T>(response);
}

export const apiClient = {
  delete: <T>(path: string, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, method: "DELETE" }),
  get: <T>(path: string, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, method: "GET" }),
  patch: <T>(path: string, body?: unknown, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, body, method: "PATCH" }),
  post: <T>(path: string, body?: unknown, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, body, method: "POST" }),
  put: <T>(path: string, body?: unknown, options?: ApiRequestOptions) => apiRequest<T>(path, { ...options, body, method: "PUT" }),
};
