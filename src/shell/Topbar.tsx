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
        ≡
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
