import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { ensureRefresh } from "@/config/api-client";
import { login as apiLogin, logout as apiLogout, fetchMe, register as apiRegister } from "@/api/auth";
import {
  clearSession,
  getRefreshToken,
  getStoredUser,
  isAuthenticated as hasToken,
  sessionScope,
  setSession,
  setUser as persistUser,
  subscribeSession,
} from "@/auth/session";
import type { LoginPayload, RegisterPayload, UserProfile } from "@/types/auth";

/* =========================================================================
   鉴权层：自家 session（accessToken / refreshToken）为唯一登录凭证，按记住登录选项持久化。
   user 由 /auth/me 提供，映射为前端 Account；管理员判定以后端 isAdmin 为准。
   ========================================================================= */
export type Role = "admin" | "user";
export type Plan = "free" | "pro" | "team";

const ROLE_MAP: Record<string, Role> = {
  admin: "admin",
  administrator: "admin",
  super_admin: "admin",
  staff: "admin",
  user: "user",
  client: "user",
  member: "user",
  subscriber: "user",
  guest: "user",
};

/** 后端 userType 必须经映射层再进入展示；管理员权限以 isAdmin 字段为准。 */
export function mapRole(value: string | null | undefined): Role {
  return ROLE_MAP[(value ?? "").toLowerCase()] ?? "user";
}

export interface Account {
  id: string;
  name: string;
  email: string;
  letter: string;
  role: Role;
  plan: Plan;
  avatarUrl: string | null;
}

/** 账号身份标签的 i18n key（交由 t() 取双语文案，见 [[i18n-architecture]]）。 */
export function accountTagline(a: Account): string {
  if (a.role === "admin") return "account.tagline.admin";
  if (a.plan === "team") return "account.tagline.team";
  if (a.plan === "pro") return "account.tagline.pro";
  return "account.tagline.free";
}

function toAccount(profile: UserProfile): Account {
  const display = profile.displayName || profile.email;
  return {
    id: String(profile.id),
    name: display,
    email: profile.email,
    letter: display.charAt(0).toUpperCase(),
    role: profile.isAdmin ? "admin" : "user",
    plan: profile.plan,
    avatarUrl: profile.avatarUrl,
  };
}

/** 由存储的 UserProfile 派生 Account，缓存引用避免 useSyncExternalStore 无限渲染。 */
let _acctCache: Account | null = null;
let _acctKey = "";
function resolveAccount(): Account | null {
  const profile = getStoredUser();
  if (!profile || !hasToken()) {
    _acctCache = null;
    _acctKey = "";
    return null;
  }
  const key = `${sessionScope()}:${profile.id}:${profile.email}:${profile.plan}:${profile.displayName}:${profile.isAdmin}:${profile.avatarUrl ?? ""}`;
  if (_acctCache && _acctKey === key) return _acctCache;
  _acctKey = key;
  _acctCache = toAccount(profile);
  return _acctCache;
}

export interface AuthApi {
  user: Account | null;
  isAdmin: boolean;
  isAuthenticated: boolean;
  loading: boolean;
  login: (payload: LoginPayload, remember?: boolean) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => void;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthApi | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const user = useSyncExternalStore(subscribeSession, resolveAccount, () => null);
  const [loading, setLoading] = useState(hasToken);

  useEffect(() => {
    if (!hasToken()) {
      setLoading(false);
      return;
    }
    const scope = sessionScope();
    let active = true;
    ensureRefresh()
      .then(() => active && sessionScope() === scope && hasToken() ? fetchMe() : null)
      .then((profile) => { if (active && profile && sessionScope() === scope) persistUser(profile); })
      .catch(() => {
        // 明确失效由请求层清除，断网不应撤销仍有效的会话。
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const login = useCallback(async (payload: LoginPayload, remember = true) => {
    setSession(await apiLogin(payload), remember);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    setSession(await apiRegister(payload));
  }, []);

  const logout = useCallback(() => {
    // 先吊销后端 refresh jti（尽力而为，失败不阻塞本地登出），再清本地会话。
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      void apiLogout(refreshToken).catch(() => undefined);
    }
    clearSession();
  }, []);

  const refreshProfile = useCallback(async () => {
    const scope = sessionScope();
    const profile = await fetchMe();
    if (sessionScope() === scope) persistUser(profile);
  }, []);

  const api = useMemo<AuthApi>(
    () => ({
      user,
      isAdmin: user?.role === "admin",
      isAuthenticated: user !== null,
      loading,
      login,
      register,
      logout,
      refreshProfile,
    }),
    [user, loading, login, register, logout, refreshProfile],
  );
  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthApi {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
