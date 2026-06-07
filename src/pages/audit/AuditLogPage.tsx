import { useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { Badge } from "@/components/Badge";
import { Seg } from "@/components/Seg";
import {
  AV,
  CAT,
  CAT_FILTERS,
  ENTRIES,
  META_LABELS,
  RES,
  eventId,
  roleLabel,
  signatureHash,
  type AuditEntry,
} from "@/pages/audit/data";

import "@/pages/audit/audit.css";

/** 详情展开行（含元数据栅格 + 链式签名行），开启时 GSAP 淡入。 */
function DetailRow({ entry, index, open }: { entry: AuditEntry; index: number; open: boolean }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const t = useT();

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!open || !el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(el, { opacity: 0, y: -6 }, { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" });
  }, [open]);

  if (!open) return null;

  return (
    <tr className="aud-detail">
      <td colSpan={9}>
        <div className="adw" ref={wrapRef}>
          <div className="aud-meta">
            {Object.entries(entry.meta).map(([k, v]) => {
              const cls = k === "after" ? "v add" : k === "before" ? "v rem" : "v";
              return (
                <div className="row" key={k}>
                  <div className="k">{t(META_LABELS[k] || k)}</div>
                  <div className={cls}>{t(v)}</div>
                </div>
              );
            })}
          </div>
          <div className="aud-sig">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M9 12l2 2 4-4" />
              <circle cx="12" cy="12" r="9" />
            </svg>
            {t("事件 ID")} <span className="mono">{eventId(index)}</span> · {t("链式签名")}{" "}
            <span className="mono">{signatureHash(index)}</span> · {t("已校验完整性")}
          </div>
        </div>
      </td>
    </tr>
  );
}

/** 单条审计行 + 其详情行。 */
function AuditRow({
  entry,
  index,
  open,
  onToggle,
}: {
  entry: AuditEntry;
  index: number;
  open: boolean;
  onToggle: (i: number) => void;
}) {
  const t = useT();
  const av = AV[entry.actor] ?? ["?", ""];
  const cat = CAT[entry.cat];
  const res = RES[entry.result];
  const catDot = entry.cat === "live" || entry.cat === "risk";
  const resDot = entry.result === "ok" || entry.result === "blocked";

  return (
    <>
      <tr className={`row-hover audit-row ${open ? "open" : ""}`} onClick={() => onToggle(index)}>
        <td className="mono tiny" style={{ paddingLeft: 20, whiteSpace: "nowrap" }}>
          {entry.time}
        </td>
        <td>
          <div className="aud-actor">
            <span className={`aud-av ${av[1]}`.trim()}>{av[0]}</span>
            <span style={{ fontWeight: 600, fontSize: 13 }}>{entry.actor}</span>
          </div>
        </td>
        <td>
          <span className={`role-tag ${entry.role}`}>{t(roleLabel(entry.role))}</span>
        </td>
        <td className="cat-cell">
          <Badge variant={cat.variant} height={22} dot={catDot}>
            {t(cat.label)}
          </Badge>
        </td>
        <td style={{ fontWeight: 500 }}>{t(entry.action)}</td>
        <td className="tiny" style={{ color: "var(--text-dim)" }}>
          {t(entry.target)}
        </td>
        <td className="res-cell">
          <Badge variant={res.variant} height={22} dot={resDot}>
            {t(res.label)}
          </Badge>
        </td>
        <td className="mono tiny muted">{entry.ip}</td>
        <td style={{ textAlign: "right", paddingRight: 18 }}>
          <svg className="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M9 6l6 6-6 6" />
          </svg>
        </td>
      </tr>
      <DetailRow entry={entry} index={index} open={open} />
    </>
  );
}

export function AuditLogPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();

  const [cat, setCat] = useState<string>("all");
  const [query, setQuery] = useState<string>("");
  const [openRows, setOpenRows] = useState<Set<number>>(new Set());

  const toggleRow = (i: number) =>
    setOpenRows((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  /** 同时按类别 chip 与搜索词过滤；保留原索引以保证 eid/sig 推导一致。 */
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ENTRIES.map((e, i) => ({ e, i })).filter(({ e, i }) => {
      if (cat !== "all" && e.cat !== cat) return false;
      if (!q) return true;
      const hay = `${e.actor} ${e.target} ${e.ip} ${eventId(i)}`.toLowerCase();
      return hay.includes(q);
    });
  }, [cat, query]);

  return (
    <>
      <Topbar
        title={t("Audit Log 审计日志")}
        subtitle={t("全平台操作审计 · 交易 / 风控 / 实盘 / 安全 · 不可篡改记录")}
        right={
          <>
            <span className="mode-pill mode-ok">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                <rect x="4" y="11" width="16" height="9" rx="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" />
              </svg>
              {t("Append-only 不可篡改")}
            </span>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => ui.toast(t("审计日志导出中 · 将打包为 CSV"), "ok")}
            >
              {t("导出 CSV")}
            </button>
          </>
        }
      />
      <div className="content pg-audit" ref={contentRef}>
        {/* KPIs */}
        <div className="grid g-4" style={{ marginBottom: 18 }}>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">
              <span className="ic ico-brand">∑</span>
              {t("Events Today · 今日事件")}
            </div>
            <div className="m-v">
              <CountUp value={1284} comma />
            </div>
            <div className="m-d">
              <span className="muted">{t("较昨日")}</span> <span className="pos">+8.2%</span>
            </div>
          </div>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">
              <span className="ic ico-amber">
                <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />
                </svg>
              </span>
              {t("Live-mode 实盘操作")}
            </div>
            <div className="m-v">
              <CountUp value={7} />
            </div>
            <div className="m-d">{t("需 2FA + 风控确认")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">
              <span className="ic ico-red">
                <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M4.9 4.9 19 19M9 12h.01" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
              </span>
              {t("Risk Blocks · 风控拦截")}
            </div>
            <div className="m-v neg">
              <CountUp value={3} />
            </div>
            <div className="m-d">{t("订单 / 实盘切换被拦截")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">
              <span className="ic ico-blue">
                <svg width="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M12 2a5 5 0 0 1 5 5v3a5 5 0 0 1-10 0V7a5 5 0 0 1 5-5zM5 21a7 7 0 0 1 14 0" />
                </svg>
              </span>
              {t("Auth Events · 认证")}
            </div>
            <div className="m-v">
              <CountUp value={96} />
            </div>
            <div className="m-d">{t("登录 / 2FA / OAuth 绑定")}</div>
          </div>
        </div>

        {/* toolbar */}
        <div className="toolbar" data-rise data-order={3}>
          <div className="search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4-4" />
            </svg>
            <input
              placeholder={t("搜索操作者 / 对象 / IP / 事件 ID…")}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="chips">
            {CAT_FILTERS.map((f) => (
              <span
                key={f.key}
                className={`chip ${cat === f.key ? "on" : ""}`}
                role="button"
                onClick={() => setCat(f.key)}
              >
                {t(f.label)}
              </span>
            ))}
          </div>
          <div className="spacer" />
          <Seg options={[t("今日"), "7D", "30D"]} defaultIndex={1} />
        </div>

        {/* table */}
        <div className="panel card" data-rise data-order={4} style={{ padding: 0, overflow: "hidden" }}>
          <table className="tbl">
            <thead>
              <tr>
                <th style={{ paddingLeft: 20 }}>{t("时间")}</th>
                <th>{t("操作者")}</th>
                <th>{t("角色")}</th>
                <th>{t("类别")}</th>
                <th>{t("操作")}</th>
                <th>{t("对象")}</th>
                <th>{t("结果")}</th>
                <th>{t("来源 IP")}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map(({ e, i }) => (
                <AuditRow key={i} entry={e} index={i} open={openRows.has(i)} onToggle={toggleRow} />
              ))}
            </tbody>
          </table>
        </div>

        <div className="risk-strip" style={{ marginTop: 18 }} data-rise data-order={5}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
          <p className="risk-note">
            {t("审计日志为")}<b style={{ color: "#86EFAC" }}> {t("仅追加（append-only）")}</b>{t("记录，每条事件均带链式签名哈希，不可被编辑或删除。所有交易、实盘切换、风控与安全相关操作均强制记录，保留期可在「设置 · 数据」中配置。")}
          </p>
        </div>
      </div>
    </>
  );
}
