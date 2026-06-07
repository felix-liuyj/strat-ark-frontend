import { Link } from "react-router-dom";
import { useT } from "@/i18n/i18n";
import { Topbar } from "@/shell/Topbar";

function EmptyCard({ title }: { title: string }) {
  const t = useT();
  return (
    <div className="panel card" style={{ textAlign: "center", padding: "56px 24px" }}>
      <div className="eyebrow" style={{ justifyContent: "center", marginBottom: 14 }}>
        {t("placeholder.eyebrow")}
      </div>
      <h3 style={{ fontSize: 20, marginBottom: 8 }}>{title}</h3>
      <p className="muted" style={{ maxWidth: 520, margin: "0 auto" }}>
        {t("placeholder.body")}
      </p>
      <div style={{ marginTop: 20 }}>
        <Link className="btn btn-primary btn-sm" to="/dashboard">
          {t("placeholder.dashboard")}
        </Link>
      </div>
    </div>
  );
}

/** 通用占位页。standalone=true 时不含侧栏/顶栏（用于 /login 登出落地）。 */
export function Placeholder({
  title,
  titleKey,
  subtitle,
  standalone,
}: {
  title?: string;
  titleKey?: string;
  subtitle?: string;
  standalone?: boolean;
}) {
  const t = useT();
  const displayTitle = titleKey ? t(titleKey) : (title ?? "");
  if (standalone) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
        <div style={{ width: "100%", maxWidth: 460 }}>
          <EmptyCard title={displayTitle} />
        </div>
      </div>
    );
  }
  return (
    <>
      <Topbar title={displayTitle} subtitle={subtitle} />
      <div className="content">
        <EmptyCard title={displayTitle} />
      </div>
    </>
  );
}
