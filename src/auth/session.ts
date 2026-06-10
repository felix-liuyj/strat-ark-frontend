/* =========================================================================
   会话存储：accessToken / refreshToken / 用户档案，持久化到 localStorage。
   被 api-client（注入 Authorization、401 刷新）与 auth.tsx（AuthProvider）共用，
   不反向依赖 api-client，避免循环引用。状态变更经 CustomEvent 驱动 React 重渲染。
   ========================================================================= */
import type { AuthTokens, UserProfile } from "@/types/auth";

const ACCESS_KEY = "stratark-access";
const REFRESH_KEY = "stratark-refresh";
const USER_KEY = "stratark-user";

const EVT = "stratark:auth";

function emit(): void {
  window.dispatchEvent(new CustomEvent(EVT));
}

export function subscribeSession(cb: () => void): () => void {
  window.addEventListener(EVT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVT, cb);
    window.removeEventListener("storage", cb);
  };
}

function readString(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function getAccessToken(): string | null {
  return readString(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  return readString(REFRESH_KEY);
}

/** 解出 access token 的过期时间（epoch 秒）；解析失败返回 null。 */
export function getAccessTokenExpiry(): number | null {
  const token = getAccessToken();
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"))) as { exp?: number };
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
}

/** 当前用户档案快照；getSnapshot 需缓存引用，避免 useSyncExternalStore 无限渲染。 */
let _userCache: UserProfile | null = null;
let _userRaw = "";
export function getStoredUser(): UserProfile | null {
  const raw = readString(USER_KEY) ?? "";
  if (raw === _userRaw) return _userCache;
  _userRaw = raw;
  try {
    _userCache = raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    _userCache = null;
  }
  return _userCache;
}

export function setUser(user: UserProfile): void {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    /* ignore */
  }
  emit();
}

export function setSession(tokens: AuthTokens): void {
  try {
    localStorage.setItem(ACCESS_KEY, tokens.accessToken);
    localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(tokens.user));
  } catch {
    /* ignore */
  }
  emit();
}

export function setTokens(accessToken: string, refreshToken: string): void {
  try {
    localStorage.setItem(ACCESS_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, refreshToken);
  } catch {
    /* ignore */
  }
}

export function clearSession(): void {
  try {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
  } catch {
    /* ignore */
  }
  emit();
}

export function isAuthenticated(): boolean {
  return Boolean(getAccessToken());
}
