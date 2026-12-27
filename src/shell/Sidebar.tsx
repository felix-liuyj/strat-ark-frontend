import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { getNavigationCounts } from "@/api/navigation";
import { useApi } from "@/hooks/useApi";
import { NAV_GROUPS, NAV_ICONS, type NavItem } from "@/shell/nav";
import { AccountMenu } from "@/shell/AccountMenu";
import { useAuth } from "@/auth/auth";
import { useT } from "@/i18n/i18n";
import type { NavigationCounts } from "@/types/navigation";
import { SettingsLogo } from "@/ui/SettingsLogo";

function NavIcon({ name }: { name: string }) {
  if (name === "settings") return <SettingsLogo />;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
      {NAV_ICONS[name] ?? null}
    </svg>
  );
}

function badgeText(item: NavItem, counts: NavigationCounts | null): string | null {
  if (!item.badgeKey || !counts) return null;
  const value = counts[item.badgeKey] ?? 0;
  if (value <= 0) return null;
  return value > 99 ? "99+" : String(value);
}

export function Sidebar({ mobileOpen, onToggleCollapse }: { mobileOpen: boolean; onToggleCollapse: () => void }) {
  const { pathname } = useLocation();
  const { isAdmin } = useAuth();
  const { data: counts, refetch } = useApi<NavigationCounts>(getNavigationCounts, []);
  useEffect(() => {
    window.addEventListener("stratark:navigation-changed", refetch);
    return () => window.removeEventListener("stratark:navigation-changed", refetch);
  }, [refetch]);
  const t = useT();
  // 按角色过滤：adminOnly 项（引擎管理 / 审计日志）仅管理员可见
  const groups = NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((it) => !it.adminOnly || isAdmin),
  })).filter((g) => g.items.length);
  const activeKey = groups.flatMap((g) => g.items).find((it) => pathname.startsWith(it.to))?.key ?? "";

  return (
    <aside className={`side ${mobileOpen ? "open" : ""}`} id="appSide">
      <div className="side-head">
        <Link className="side-brand" to="/" title={t("brand.title")}>
          <img src="/mark.svg" alt="StratArk" className="mark" />
          <span className="wordmark">
            <span className="wm-en">
              Strat<span className="ark">Ark</span>
            </span>
            <span className="wm-zh">
              策<span className="ark">舟</span>
            </span>
          </span>
        </Link>
        <button className="side-rail" onClick={onToggleCollapse} aria-label={t("a11y.toggleSidebar")} title={t("a11y.toggleSidebar")}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
      </div>

      <div className="side-scroll">
        {groups.map((group) => (
          <div className="nav-group" key={group.key}>
            <h6>{t(`nav.group.${group.key}`)}</h6>
            {group.items.map((it) => {
              const badge = badgeText(it, counts);
              return (
                <Link
                  key={it.key}
                  className={`side-item ${it.key === activeKey ? "active" : ""}`}
                  to={it.to}
                  title={t(`nav.${it.key}`)}
                >
                  <NavIcon name={it.key} />
                  <span>{t(`nav.${it.key}`)}</span>
                  {badge ? <span className="si-badge">{badge}</span> : null}
                </Link>
              );
            })}
          </div>
        ))}
      </div>

      <div className="side-foot">
        <AccountMenu active={activeKey === "user"} />
      </div>
    </aside>
  );
}
