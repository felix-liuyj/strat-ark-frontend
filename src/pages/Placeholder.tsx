import { Link } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";

function EmptyCard({ title }: { title: string }) {
  return (
    <div className="panel card" style={{ textAlign: "center", padding: "56px 24px" }}>
      <div className="eyebrow" style={{ justifyContent: "center", marginBottom: 14 }}>
        StratArk 脚手架
      </div>
      <h3 style={{ fontSize: 20, marginBottom: 8 }}>{title}</h3>
      <p className="muted" style={{ maxWidth: 520, margin: "0 auto" }}>
        该模块为占位页。本次交付聚焦「引擎管理 Engine Management」，其余模块的设计稿尚未实现。
      </p>
      <div style={{ marginTop: 20 }}>
        <Link className="btn btn-primary btn-sm" to="/engines">
          前往引擎管理
        </Link>
      </div>
    </div>
  );
}

/** 通用占位页。standalone=true 时不含侧栏/顶栏（用于 /login 登出落地）。 */
export function Placeholder({ title, subtitle, standalone }: { title: string; subtitle?: string; standalone?: boolean }) {
  if (standalone) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
        <div style={{ width: "100%", maxWidth: 460 }}>
          <EmptyCard title={title} />
        </div>
      </div>
    );
  }
  return (
    <>
      <Topbar title={title} subtitle={subtitle} />
      <div className="content">
        <EmptyCard title={title} />
      </div>
    </>
  );
}
