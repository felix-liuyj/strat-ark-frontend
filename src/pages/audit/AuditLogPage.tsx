import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { Badge } from "@/components/Badge";
import { exportAuditLogs, getAuditKpi, listAuditLogs, verifyAuditChain } from "@/api/audit";
import type { AuditActorType, AuditCategory, AuditEntry, AuditKpi, AuditList } from "@/types/audit";
import {
  CAT_FILTERS,
  ROLE_FILTERS,
  actorInitial,
  auditTime,
  avatarClass,
  categoryBadge,
  detailValue,
  roleLabel,
  statusBadge,
} from "@/pages/audit/data";

import "@/pages/audit/audit.css";

const PAGE_SIZE = 20;

/** 触发浏览器下载 JSON 文本（文件名用带连字符串，避免被 i18n 校验误判为 key）。 */
function downloadJson(filename: string, payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** 详情元数据行（label + 值）；值走 mono 展示（.aud-meta .v 已定义 mono 字体）。 */
function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="row">
      <div className="k">{label}</div>
      <div className="v">{value}</div>
    </div>
  );
}

/** 详情展开行：请求元数据 + details 网格 + 链式签名行，开启时 GSAP 淡入。 */
function DetailRow({ entry, open }: { entry: AuditEntry; open: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const t = useT();

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!open || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(el, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" });
  }, [open]);

  if (!open) return null;

  const detailEntries = Object.entries(entry.details ?? {});
  const hasMeta =
    detailEntries.length > 0 ||
    entry.endpoint ||
    entry.method ||
    entry.resource ||
    entry.userAgent ||
    entry.errorMessage;

  return (
    <tr className="aud-detail">
      <td colSpan={8}>
        <div className="adw" ref={wrapRef}>
          {hasMeta ? (
            <div className="aud-meta">
              {entry.endpoint && <MetaRow label={t("audit.detailEndpoint")} value={entry.endpoint} />}
              {entry.method && <MetaRow label={t("audit.detailMethod")} value={entry.method} />}
              {entry.resource && <MetaRow label={t("audit.detailResource")} value={entry.resource} />}
              {entry.resourceId && <MetaRow label={t("audit.detailResourceId")} value={entry.resourceId} />}
              {entry.actorId && <MetaRow label={t("audit.detailActorId")} value={entry.actorId} />}
              {entry.errorMessage && (
                <div className="row">
                  <div className="k">{t("audit.detailErrorMessage")}</div>
                  <div className="v rem">{entry.errorMessage}</div>
                </div>
              )}
              {entry.userAgent && <MetaRow label={t("audit.detailUserAgent")} value={entry.userAgent} />}
              {detailEntries.map(([key, value]) => (
                <MetaRow key={key} label={key} value={detailValue(value)} />
              ))}
            </div>
          ) : (
            <div className="muted tiny">{t("audit.noDetails")}</div>
          )}
          <div className="aud-sig">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M9 12l2 2 4-4" />
              <circle cx="12" cy="12" r="9" />
            </svg>
            {entry.prevSignature && (
              <>
                {t("audit.prevSignature")} <span className="mono">{entry.prevSignature}</span> ·{" "}
              </>
            )}
            {t("audit.signature")} <span className="mono">{entry.signature ?? "-"}</span> ·{" "}
            {t("audit.integrityVerified")}
          </div>
        </div>
      </td>
    </tr>
  );
}

/** 单条审计行 + 其详情行。 */
function AuditRow({ entry, open, onToggle }: { entry: AuditEntry; open: boolean; onToggle: (id: number) => void }) {
  const t = useT();
  const cat = categoryBadge(entry.category);
  const res = statusBadge(entry.status);
  const catDot = entry.category === "risk" || entry.category === "engine";
  const resDot = entry.status === "success" || entry.status === "failed";

  return (
    <>
      <tr className={`row-hover audit-row ${open ? "open" : ""}`} onClick={() => onToggle(entry.id)}>
        <td className="mono tiny" style={{ paddingLeft: 20, whiteSpace: "nowrap" }}>
          {auditTime(entry.createdAt)}
        </td>
        <td>
          <div className="aud-actor">
            <span className={`aud-av ${avatarClass(entry.actorType)}`.trim()}>{actorInitial(entry.actor)}</span>
            <span style={{ fontWeight: 600, fontSize: 13 }}>{entry.actor}</span>
          </div>
        </td>
        <td>
          <span className={`role-tag ${entry.actorType}`}>{t(roleLabel(entry.actorType))}</span>
        </td>
        <td className="cat-cell">
          <Badge variant={cat.variant} height={22} dot={catDot}>
            {t(cat.label)}
          </Badge>
        </td>
        <td style={{ fontWeight: 500 }}>{entry.action}</td>
        <td className="tiny" style={{ color: "var(--text-dim)" }}>
          {entry.resource}
        </td>
        <td className="res-cell">
          <Badge variant={res.variant} height={22} dot={resDot}>
            {t(res.label)}
          </Badge>
        </td>
        <td style={{ textAlign: "right", paddingRight: 18 }}>
          <svg className="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M9 6l6 6-6 6" />
          </svg>
        </td>
      </tr>
      <DetailRow entry={entry} open={open} />
    </>
  );
}

/** KPI 指标卡组，数据取自 /audit-logs/kpi。 */
function KpiCards({ kpi }: { kpi: AuditKpi | null }) {
  const t = useT();
  return (
    <div className="grid g-4" style={{ marginBottom: 18 }}>
      <div className="panel metric" data-rise data-order={1}>
        <div className="m-k">
          <span className="ic ico-brand">
            <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M5 5h14M5 12h14M5 19h14M8 5v14" />
            </svg>
          </span>
          {t("audit.kpiTotalEvents")}
        </div>
        <div className="m-v">{kpi ? <CountUp value={kpi.total} comma /> : "—"}</div>
        <div className="m-d">
          <span className="muted">{t("audit.kpiTotalDesc")}</span>
        </div>
      </div>
      <div className="panel metric" data-rise data-order={1}>
        <div className="m-k">
          <span className="ic ico-red">
            <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M4.9 4.9 19 19M9 12h.01" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </span>
          {t("audit.kpiBlocked")}
        </div>
        <div className="m-v neg">{kpi ? <CountUp value={kpi.blockedCount} /> : "—"}</div>
        <div className="m-d">{t("audit.kpiBlockedEvents")}</div>
      </div>
      <div className="panel metric" data-rise data-order={2}>
        <div className="m-k">
          <span className="ic ico-amber">
            <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M12 2a5 5 0 0 1 5 5v3a5 5 0 0 1-10 0V7a5 5 0 0 1 5-5zM5 21a7 7 0 0 1 14 0" />
            </svg>
          </span>
          {t("audit.kpiAdminEvents")}
        </div>
        <div className="m-v">{kpi ? <CountUp value={kpi.adminCount} /> : "—"}</div>
        <div className="m-d">{t("audit.kpiAdminDesc")}</div>
      </div>
      <div className="panel metric" data-rise data-order={2}>
        <div className="m-k">
          <span className="ic ico-blue">
            <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M4 7h16v12H4zM4 7l3-3h10l3 3" />
            </svg>
          </span>
          {t("audit.kpiSystemEvents")}
        </div>
        <div className="m-v">{kpi ? <CountUp value={kpi.systemCount} /> : "—"}</div>
        <div className="m-d">{t("audit.kpiSystemDesc")}</div>
      </div>
    </div>
  );
}

/** 顶栏右侧：仅追加标识 + 校验签名链 + 导出 JSON。 */
function TopbarActions({ category, role }: { category: AuditCategory | null; role: AuditActorType | null }) {
  const ui = useUI();
  const t = useT();
  const [verifying, setVerifying] = useState(false);
  const [exporting, setExporting] = useState(false);

  const onVerify = async () => {
    if (verifying) return;
    setVerifying(true);
    try {
      const result = await verifyAuditChain();
      if (result.valid) {
        ui.toast(`${t("audit.verifyValid")} · ${result.checked}`, "ok");
      } else {
        ui.toast(`${t("audit.verifyBroken")} · ${result.brokenAtId ?? "-"}`, "danger");
      }
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : String(err), "danger");
    } finally {
      setVerifying(false);
    }
  };

  const onExport = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const result = await exportAuditLogs({ category, role });
      downloadJson("stratark-audit.json", result.items);
      ui.toast(`${t("audit.exportedToast")} · ${result.exported}`, "ok");
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : String(err), "danger");
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <span className="mode-pill mode-ok">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
          <rect x="4" y="11" width="16" height="9" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
        {t("audit.appendOnly")}
      </span>
      <button className="btn btn-ghost btn-sm" onClick={onVerify} disabled={verifying}>
        {t("audit.verifyChain")}
      </button>
      <button className="btn btn-ghost btn-sm" onClick={onExport} disabled={exporting}>
        {t("audit.exportJson")}
      </button>
    </>
  );
}

/** 分页控件：上一页 / 页码信息 / 下一页，绑定 pageNo + hasMore。 */
function Pager({
  pageNo,
  total,
  hasMore,
  onPrev,
  onNext,
}: {
  pageNo: number;
  total: number;
  hasMore: boolean;
  onPrev: () => void;
  onNext: () => void;
}) {
  const t = useT();
  return (
    <div
      className="toolbar"
      style={{ marginTop: 14, justifyContent: "flex-end", gap: 12 }}
      data-rise
      data-order={5}
    >
      <span className="tiny muted">{t("audit.pageInfo")} {pageNo} / {total}</span>
      <button className="btn btn-ghost btn-sm" onClick={onPrev} disabled={pageNo <= 1}>
        {t("audit.pagePrev")}
      </button>
      <button className="btn btn-ghost btn-sm" onClick={onNext} disabled={!hasMore}>
        {t("audit.pageNext")}
      </button>
    </div>
  );
}

export function AuditLogPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();

  const [category, setCategory] = useState<AuditCategory | null>(null);
  const [role, setRole] = useState<AuditActorType | null>(null);
  const [pageNo, setPageNo] = useState(1);
  const [openRows, setOpenRows] = useState<Set<number>>(new Set());

  const toggleRow = (id: number) =>
    setOpenRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  /** 切换筛选时回到第一页并收起所有展开行。 */
  const applyCategory = (next: AuditCategory | null) => {
    setCategory(next);
    setPageNo(1);
    setOpenRows(new Set());
  };
  const applyRole = (next: AuditActorType | null) => {
    setRole(next);
    setPageNo(1);
    setOpenRows(new Set());
  };

  const { data: kpi } = useApi<AuditKpi>(() => getAuditKpi(), []);
  const { data, loading, error } = useApi<AuditList>(
    () =>
      listAuditLogs({
        category: category ?? undefined,
        role: role ?? undefined,
        pageNo,
        pageSize: PAGE_SIZE,
      }),
    [category, role, pageNo],
  );

  const items = data?.items ?? [];

  return (
    <>
      <Topbar
        title={t("audit.title")}
        subtitle={t("audit.subtitle")}
        right={<TopbarActions category={category} role={role} />}
      />
      <div className="content pg-audit" ref={contentRef}>
        <KpiCards kpi={kpi ?? null} />

        {/* toolbar：类别 chip + 角色筛选 */}
        <div className="toolbar" data-rise data-order={3}>
          <div className="chips">
            {CAT_FILTERS.map((f) => {
              const active = f.key === "all" ? category === null : category === f.key;
              return (
                <span
                  key={f.key}
                  className={`chip ${active ? "on" : ""}`}
                  role="button"
                  onClick={() => applyCategory(f.key === "all" ? null : f.key)}
                >
                  {t(f.label)}
                </span>
              );
            })}
          </div>
          <div className="spacer" />
          <div className="chips">
            {ROLE_FILTERS.map((f) => (
              <span
                key={f.key ?? "all"}
                className={`chip ${role === f.key ? "on" : ""}`}
                role="button"
                onClick={() => applyRole(f.key)}
              >
                {t(f.label)}
              </span>
            ))}
          </div>
        </div>

        {/* table */}
        <div className="panel card" data-rise data-order={4} style={{ padding: 0, overflow: "hidden" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th style={{ paddingLeft: 20 }}>{t("th.time")}</th>
                <th>{t("audit.thActor")}</th>
                <th>{t("audit.thRole")}</th>
                <th>{t("audit.thCategory")}</th>
                <th>{t("audit.thAction")}</th>
                <th>{t("audit.thTarget")}</th>
                <th>{t("audit.thResult")}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={8} className="muted" style={{ textAlign: "center", padding: "26px 0" }}>
                    {t("common.loading")}
                  </td>
                </tr>
              )}
              {error && !loading && (
                <tr>
                  <td colSpan={8} className="neg" style={{ textAlign: "center", padding: "26px 0" }}>
                    {error}
                  </td>
                </tr>
              )}
              {!loading && !error && items.length === 0 && (
                <tr>
                  <td colSpan={8} className="muted" style={{ textAlign: "center", padding: "26px 0" }}>
                    {t("common.empty")}
                  </td>
                </tr>
              )}
              {!loading &&
                !error &&
                items.map((entry) => (
                  <AuditRow key={entry.id} entry={entry} open={openRows.has(entry.id)} onToggle={toggleRow} />
                ))}
            </tbody>
          </table>
        </div>

        {!loading && !error && items.length > 0 && (
          <Pager
            pageNo={data?.pageNo ?? pageNo}
            total={data?.total ?? 0}
            hasMore={data?.hasMore ?? false}
            onPrev={() => setPageNo((p) => Math.max(1, p - 1))}
            onNext={() => setPageNo((p) => p + 1)}
          />
        )}

        <div className="risk-strip" style={{ marginTop: 18 }} data-rise data-order={6}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
          <p className="risk-note">
            {t("audit.noteIsAppendOnlyLead")}
            <b style={{ color: "#86EFAC" }}> {t("audit.noteAppendOnly")}</b>
            {t("audit.noteRest")}
          </p>
        </div>
      </div>
    </>
  );
}
