import type { ReactNode } from "react";
import { useShell } from "@/shell/ShellContext";
import { useT } from "@/i18n/i18n";

/** 顶栏，对应设计稿 .topbar。各页面自带标题/副标题与右侧操作区。 */
export function Topbar({ title, subtitle, right }: { title: ReactNode; subtitle?: ReactNode; right?: ReactNode }) {
  const { toggleMobile } = useShell();
  const t = useT();
  return (
    <header className="topbar">
      <button className="icon-btn burger-btn" id="burger" aria-label={t("a11y.menu")} onClick={toggleMobile}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      <div>
        <div className="tb-title">{title}</div>
        {subtitle && <div className="tb-sub">{subtitle}</div>}
      </div>
      <div className="tb-spacer" />
      {right}
    </header>
  );
}
