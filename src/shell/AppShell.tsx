import { NavigationProvider } from "@/shell/NavigationProvider";
import { sessionScope } from "@/auth/session";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/shell/Sidebar";
import { ShellContext, type ShellApi } from "@/shell/ShellContext";
import { useAuth } from "@/auth/auth";

const SIDEBAR_KEY = "stratark-sidebar";

function initialCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === "collapsed";
  } catch {
    return false;
  }
}

/** 应用骨架：.app 栅格 + 侧栏 + 主列。管理侧栏折叠（桌面）与抽屉（移动）。 */
export function AppShell() {
  const [collapsed, setCollapsed] = useState(initialCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();
  const { isAuthenticated, loading, user } = useAuth();

  // 路由切换后自动收起移动端抽屉
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const toggleCollapse = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_KEY, next ? "collapsed" : "expanded");
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const api = useMemo<ShellApi>(() => ({ toggleMobile: () => setMobileOpen((v) => !v) }), []);

  // 鉴权守卫：未登录跳登录页；恢复登录态期间显示占位，避免闪烁。
  // 所有 hooks 之后再分支，遵守 hooks 规则。
  if (loading) return <div className="app-boot" aria-busy="true" />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <ShellContext.Provider key={sessionScope() || user?.id} value={api}>
      <NavigationProvider>
        <div className={`app ${collapsed ? "side-collapsed" : ""}`}>
          <Sidebar mobileOpen={mobileOpen} onToggleCollapse={toggleCollapse} />
          <div className="main">
            <Outlet />
          </div>
        </div>
      </NavigationProvider>
    </ShellContext.Provider>
  );
}
