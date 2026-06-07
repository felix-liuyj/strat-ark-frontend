import { useCallback, useEffect, useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "@/shell/Sidebar";
import { ShellContext, type ShellApi } from "@/shell/ShellContext";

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

  return (
    <ShellContext.Provider value={api}>
      <div className={`app ${collapsed ? "side-collapsed" : ""}`}>
        <Sidebar mobileOpen={mobileOpen} onToggleCollapse={toggleCollapse} />
        <div className="main">
          <Outlet />
        </div>
      </div>
    </ShellContext.Provider>
  );
}
