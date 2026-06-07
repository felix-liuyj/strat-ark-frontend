import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";

/* =========================================================================
   Mock 鉴权层（无后端）：三个角色账号 + 当前用户 + 套餐状态。
   数据全 mock，持久化到 localStorage，结构为后端接入预留：
   未来把 readState / writeState 换成 API 调用即可，组件侧 useAuth 不变。
   ========================================================================= */
export type Role = "admin" | "user";
export type Plan = "free" | "pro" | "team";

const ROLE_MAP: Record<string, Role> = {
  admin: "admin",
  administrator: "admin",
  super_admin: "admin",
  user: "user",
  member: "user",
  subscriber: "user",
};

/** 后端 role / userType 必须先经过映射层，再进入菜单、路由和按钮权限判断。 */
export function mapRole(value: string | null | undefined): Role {
  return ROLE_MAP[(value ?? "").toLowerCase()] ?? "user";
}

export interface Account {
  id: string;
  name: string;
  email: string;
  letter: string; // 头像首字母
  role: Role;
  plan: Plan;
}

/** 账号身份标签的 i18n key（交由 t() 取双语文案，见 [[i18n-architecture]]）。 */
export function accountTagline(a: Account): string {
  if (a.role === "admin") return "account.tagline.admin";
  if (a.plan === "team") return "account.tagline.team";
  if (a.plan === "pro") return "account.tagline.pro";
  return "account.tagline.free";
}

/** 三个 mock 账号：平台管理员 / 普通用户(免费) / 订阅用户(Pro)。 */
export const ACCOUNTS: Account[] = [
  { id: "u_admin", name: "Alex Chen", email: "alex@stratark.io", letter: "A", role: mapRole("admin"), plan: "pro" },
  { id: "u_free", name: "Wei Zhang", email: "wei@stratark.io", letter: "W", role: mapRole("user"), plan: "free" },
  { id: "u_pro", name: "Lin Yu", email: "lin@stratark.io", letter: "L", role: mapRole("user"), plan: "pro" },
];

const CUR_KEY = "stratark-account";
const PLAN_KEY = "stratark-plan-overrides";

interface PlanOverrides {
  [accountId: string]: Plan;
}

function readPlanOverrides(): PlanOverrides {
  try {
    return JSON.parse(localStorage.getItem(PLAN_KEY) || "{}") as PlanOverrides;
  } catch {
    return {};
  }
}

function readCurrentId(): string {
  try {
    const id = localStorage.getItem(CUR_KEY);
    if (id && ACCOUNTS.some((a) => a.id === id)) return id;
  } catch {
    /* ignore */
  }
  return ACCOUNTS[0].id; // 默认管理员，保留既有「Alex Chen」体验
}

/**
 * 解析当前账号（套餐叠加 override）。
 * 必须缓存返回引用：useSyncExternalStore 的 getSnapshot 若每次返回新对象会触发
 * 「getSnapshot should be cached」无限渲染。以 id:plan 为 key 缓存，输入不变即复用。
 */
let _userCache: Account | null = null;
let _userKey = "";
function resolveUser(): Account {
  const base = ACCOUNTS.find((a) => a.id === readCurrentId()) ?? ACCOUNTS[0];
  const plan = readPlanOverrides()[base.id] ?? base.plan;
  const key = `${base.id}:${plan}`;
  if (_userCache && _userKey === key) return _userCache;
  _userKey = key;
  _userCache = plan === base.plan ? base : { ...base, plan };
  return _userCache;
}

/* ---- 极简外部 store：用 storage 事件 + 自定义事件驱动 React 重渲染 ---- */
const EVT = "stratark:auth";
function emit() {
  window.dispatchEvent(new CustomEvent(EVT));
}
function subscribe(cb: () => void): () => void {
  window.addEventListener(EVT, cb);
  return () => window.removeEventListener(EVT, cb);
}

/** 当前用户快照（模块级，供非组件上下文读取）。 */
export function getCurrentUser(): Account {
  return resolveUser();
}

export function switchAccount(id: string): void {
  try {
    localStorage.setItem(CUR_KEY, id);
  } catch {
    /* ignore */
  }
  emit();
}

export function setCurrentPlan(plan: Plan): void {
  const id = readCurrentId();
  const next = readPlanOverrides();
  next[id] = plan;
  try {
    localStorage.setItem(PLAN_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  emit();
}

export interface AuthApi {
  user: Account;
  isAdmin: boolean;
  switchAccount: (id: string) => void;
  setPlan: (plan: Plan) => void;
}

const AuthContext = createContext<AuthApi | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const user = useSyncExternalStore(subscribe, resolveUser, () => ACCOUNTS[0]);
  const setPlan = useCallback((plan: Plan) => setCurrentPlan(plan), []);
  const api = useMemo<AuthApi>(
    () => ({ user, isAdmin: user.role === "admin", switchAccount, setPlan }),
    [user, setPlan],
  );
  return <AuthContext.Provider value={api}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthApi {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
