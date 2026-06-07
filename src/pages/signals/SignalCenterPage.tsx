import { useMemo, useRef, useState } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { useUI } from "@/ui/UIProvider";
import "@/pages/signals/signals.css";

type Status = "pending" | "approved" | "executed" | "rejected" | "expired";
type Direction = "long" | "short" | "neutral";
type StatusFilter = "all" | Exclude<Status, "expired">;
type BadgeVar = "run" | "dry" | "live" | "warn" | "neutral" | "blue";

interface SignalRow {
  id: number;
  time: string;
  pair: string;
  dir: Direction;
  source: string;
  conf: number;
  levels: string; // 入场 / 止损 / 止盈
  riskVar: BadgeVar;
  riskLabel: string;
  status: Status;
  pending: boolean;
}

/** 信号示例数据（与设计稿同序同值）。原 tuple: [time,pair,dir,source,conf,levels,risk,riskLabel,_,status,pending] */
const INITIAL_ROWS: SignalRow[] = [
  { id: 0, time: "10:30", pair: "BTC/USDT", dir: "long", source: "AI + Strategy", conf: 72, levels: "68,100 / 66,500 / 70.5K", riskVar: "warn", riskLabel: "strategy.riskMed", status: "pending", pending: true },
  { id: 1, time: "10:12", pair: "ETH/USDT", dir: "long", source: "Strategy", conf: 64, levels: "3,448 / 3,360 / 3,640", riskVar: "run", riskLabel: "strategy.riskLow", status: "approved", pending: false },
  { id: 2, time: "10:05", pair: "AVAX/USDT", dir: "long", source: "AI", conf: 61, levels: "37.2 / 35.8 / 41.0", riskVar: "run", riskLabel: "strategy.riskLow", status: "pending", pending: true },
  { id: 3, time: "09:48", pair: "SOL/USDT", dir: "short", source: "AI", conf: 58, levels: "174 / 181 / 162", riskVar: "live", riskLabel: "strategy.riskHigh", status: "rejected", pending: false },
  { id: 4, time: "09:36", pair: "LINK/USDT", dir: "long", source: "Strategy", conf: 66, levels: "18.4 / 17.6 / 20.2", riskVar: "run", riskLabel: "strategy.riskLow", status: "executed", pending: false },
  { id: 5, time: "09:30", pair: "BNB/USDT", dir: "neutral", source: "Webhook", conf: 51, levels: "- / - / -", riskVar: "warn", riskLabel: "strategy.riskMed", status: "expired", pending: false },
  { id: 6, time: "09:18", pair: "XRP/USDT", dir: "long", source: "AI + Strategy", conf: 69, levels: "0.512 / 0.494 / 0.548", riskVar: "warn", riskLabel: "strategy.riskMed", status: "pending", pending: true },
  { id: 7, time: "09:02", pair: "BTC/USDT", dir: "long", source: "Strategy", conf: 63, levels: "67,900 / 66,400 / 70.0K", riskVar: "run", riskLabel: "strategy.riskLow", status: "executed", pending: false },
  { id: 8, time: "08:50", pair: "DOGE/USDT", dir: "short", source: "AI", conf: 44, levels: "0.146 / 0.152 / 0.131", riskVar: "live", riskLabel: "strategy.riskHigh", status: "rejected", pending: false },
];

const STATUS_FILTERS: StatusFilter[] = ["all", "pending", "approved", "executed", "rejected"];
const SOURCE_FILTERS = ["AI", "Strategy", "Webhook"] as const;

/** 状态筛选项 → i18n key（值用于过滤逻辑，展示走 key）。 */
const STATUS_FILTER_KEY: Record<StatusFilter, string> = {
  all: "signals.filterAll",
  pending: "signals.filterPending",
  approved: "signals.filterApproved",
  executed: "signals.filterExecuted",
  rejected: "signals.filterRejected",
};

const DIR_KEY: Record<Direction, string> = { long: "signals.side.long", short: "signals.side.short", neutral: "signals.side.neutral" };
const STATUS_KEY: Record<Status, string> = {
  pending: "status.pending",
  approved: "status.approved",
  executed: "status.executed",
  rejected: "status.rejected",
  expired: "status.expired",
};
const dirCls = (d: Direction) => (d === "long" ? "pos" : d === "short" ? "neg" : "muted");
const statusVar: Record<Status, BadgeVar> = { pending: "dry", approved: "run", executed: "blue", rejected: "neutral", expired: "neutral" };

function MetricIcon({ className }: { className: string }) {
  return (
    <span className={`ic ${className}`} aria-hidden="true">
      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
        <circle cx="5" cy="5" r="4" fill="currentColor" />
      </svg>
    </span>
  );
}

function FlowArrow() {
  return (
    <span className="arr" aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </svg>
    </span>
  );
}

function FlowDivider() {
  return (
    <span className="arr" aria-hidden="true">
      <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
        <circle cx="4" cy="4" r="1.6" fill="currentColor" />
      </svg>
    </span>
  );
}

function StatusBadge({ status }: { status: Status }) {
  const t = useT();
  const dot = status === "approved" || status === "executed";
  return (
    <span className={`badge badge-${statusVar[status]}`} style={{ height: 22 }}>
      {dot && <span className="dot" />}
      {t(STATUS_KEY[status])}
    </span>
  );
}

/** 信号来源是否命中已选来源集合（来源串可能为 "AI + Strategy"）。 */
function matchSource(source: string, active: Set<string>): boolean {
  if (active.size === 0) return false;
  return SOURCE_FILTERS.some((s) => active.has(s) && source.includes(s));
}

export function SignalCenterPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();

  const [rows, setRows] = useState<SignalRow[]>(INITIAL_ROWS);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sourceFilter, setSourceFilter] = useState<Set<string>>(() => new Set(["AI", "Strategy"]));

  const toggleSource = (s: string) =>
    setSourceFilter((prev) => {
      const next = new Set(prev);
      if (next.has(s)) next.delete(s);
      else next.add(s);
      return next;
    });

  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (q && !r.pair.toLowerCase().includes(q)) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (!matchSource(r.source, sourceFilter)) return false;
      return true;
    });
  }, [rows, query, statusFilter, sourceFilter]);

  const setStatus = (id: number, status: Status) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status, pending: false } : r)));

  const onApprove = (r: SignalRow) =>
    ui.confirm({
      title: `${t("signals.approveTitle")} · ${r.pair}${t("signals.approveQ")}`,
      body: t("signals.approveBody"),
      okText: t("common.approve"),
      onConfirm: () => setStatus(r.id, "approved"),
      toast: `${r.pair} ${t("signals.approvedToast")}`,
    });

  const onReject = (r: SignalRow) =>
    ui.confirm({
      title: `${t("signals.rejectTitle")} · ${r.pair}${t("signals.approveQ")}`,
      body: t("signals.rejectBody"),
      okText: t("common.reject"),
      danger: true,
      onConfirm: () => setStatus(r.id, "rejected"),
      toast: `${r.pair} ${t("signals.rejectedToast")}`,
    });

  const onView = (r: SignalRow) =>
    ui.modal({
      title: `${r.pair} · ${t("signals.detail")}`,
      subtitle: `${r.source} · ${t(DIR_KEY[r.dir])}`,
      tone: "brand",
      content: (
        <>
          <div className="kv"><span className="k">{t("signals.thLevels")}</span><span className="v mono tiny">{r.levels}</span></div>
          <div className="kv"><span className="k">{t("th.confidence")}</span><span className="v mono">{r.conf}%</span></div>
          <div className="kv"><span className="k">{t("th.risk")}</span><span className="v">{t(r.riskLabel)}</span></div>
          <div className="kv"><span className="k">{t("th.status")}</span><span className="v">{t(STATUS_KEY[r.status])}</span></div>
        </>
      ),
      buttons: [{ label: t("common.close"), primary: true }],
    });

  const onCreate = () =>
    ui.modal({
      title: t("signals.createTitle"),
      tone: "brand",
      size: "lg",
      content: (
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div className="fg"><label>{t("th.pair")}</label><input placeholder="BTC/USDT" /></div>
          <div className="fg">
            <label>{t("th.side")}</label>
            <select>
              <option value="long">{t(DIR_KEY.long)}</option>
              <option value="short">{t(DIR_KEY.short)}</option>
              <option value="neutral">{t(DIR_KEY.neutral)}</option>
            </select>
          </div>
          <div className="fg"><label>{t("signals.entryPrice")}</label><input placeholder="68,100" /></div>
          <div className="fg"><label>{t("signals.confidencePct")}</label><input placeholder="70" /></div>
          <div className="fg"><label>{t("signals.stopLoss")}</label><input placeholder="66,500" /></div>
          <div className="fg"><label>{t("signals.takeProfit")}</label><input placeholder="70,500" /></div>
        </div>
      ),
      buttons: [{ label: t("common.cancel") }, { label: t("signals.submit"), primary: true, onClick: () => ui.toast(t("signals.createdToast"), "ok") }],
    });

  return (
    <>
      <Topbar
        title={t("signals.title")}
        subtitle={t("signals.subtitle")}
        right={
          <>
            <span className="mode-pill mode-dry">
              <span className="dot" />
              <span>{t("signals.modeDry")}</span>
            </span>
            <button className="btn btn-ghost btn-sm" onClick={onCreate}>{t("signals.newSignal")}</button>
          </>
        }
      />
      <div className="content pg-signals" ref={contentRef}>
        <div className="grid g-4" style={{ marginBottom: 18 }}>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k"><MetricIcon className="ico-amber" />{t("signals.kpiPending")}</div>
            <div className="m-v" style={{ color: "var(--warn)" }}><CountUp value={3} /></div>
            <div className="m-d">{t("signals.needApproval")}</div>
          </div>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k"><MetricIcon className="ico-green" />{t("signals.kpiApprovedToday")}</div>
            <div className="m-v pos"><CountUp value={8} /></div>
            <div className="m-d">{t("signals.today")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k"><MetricIcon className="ico-blue" />{t("signals.kpiExecuted")}</div>
            <div className="m-v"><CountUp value={5} /></div>
            <div className="m-d">{t("signals.toTrading")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k"><MetricIcon className="ico-red" />{t("signals.kpiRejected")}</div>
            <div className="m-v"><CountUp value={2} /></div>
            <div className="m-d">{t("signals.riskManual")}</div>
          </div>
        </div>

        <div className="flow-legend" data-rise data-order={3}>
          <span>{t("signals.statusFlow")}</span>
          <span className="fl">{t("signals.flowGenerated")}</span><FlowArrow />
          <span className="fl">{t("signals.flowReviewed")}</span><FlowArrow />
          <span className="fl" style={{ color: "#86EFAC", borderColor: "rgba(34,197,94,.3)" }}>{t("status.approved")}</span><FlowArrow />
          <span className="fl" style={{ color: "#93C5FD", borderColor: "rgba(59,130,246,.3)" }}>{t("status.executed")}</span>
          <FlowDivider />
          <span className="fl" style={{ color: "var(--text-mut)" }}>{t("signals.flowRejectedExpired")}</span>
        </div>

        <div className="toolbar" data-rise data-order={3}>
          <div className="search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4-4" />
            </svg>
            <input placeholder={t("signals.searchPair")} value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="chips">
            {STATUS_FILTERS.map((s) => (
              <span key={s} className={`chip ${statusFilter === s ? "on" : ""}`} role="button" onClick={() => setStatusFilter(s)}>
                {t(STATUS_FILTER_KEY[s])}
              </span>
            ))}
          </div>
          <div className="spacer" />
          <div className="chips" data-multi>
            {SOURCE_FILTERS.map((s) => (
              <span key={s} className={`chip ${sourceFilter.has(s) ? "on" : ""}`} role="button" onClick={() => toggleSource(s)}>
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="panel card" data-rise data-order={4}>
          <table className="tbl">
            <thead>
              <tr>
                <th>{t("th.time")}</th>
                <th>{t("th.pair")}</th>
                <th>{t("th.side")}</th>
                <th>{t("th.source")}</th>
                <th>{t("th.confidence")}</th>
                <th className="mono">{t("signals.thLevels")}</th>
                <th>{t("th.risk")}</th>
                <th>{t("th.status")}</th>
                <th style={{ textAlign: "right" }}>{t("th.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((r) => (
                <tr className="row-hover" key={r.id}>
                  <td className="mono">{r.time}</td>
                  <td className="sym">{r.pair}</td>
                  <td className={dirCls(r.dir)}>{t(DIR_KEY[r.dir])}</td>
                  <td className="tiny">{r.source}</td>
                  <td>
                    <span className="conf-bar"><i style={{ width: `${r.conf}%` }} /></span>
                    <span className="mono tiny">{r.conf}%</span>
                  </td>
                  <td className="mono tiny muted">{r.levels}</td>
                  <td>
                    <span className={`badge badge-${r.riskVar}`} style={{ height: 22 }}><span className="dot" />{t(r.riskLabel)}</span>
                  </td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>
                    <div className="act-btns">
                      {r.pending ? (
                        <>
                          <button className="mini-btn ok" onClick={() => onApprove(r)}>{t("common.approve")}</button>
                          <button className="mini-btn no" onClick={() => onReject(r)}>{t("common.reject")}</button>
                        </>
                      ) : (
                        <button className="mini-btn" onClick={() => onView(r)}>{t("common.view")}</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="risk-strip" style={{ marginTop: 22 }} data-rise data-order={5}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
          <p className="risk-note">
            {t("signals.riskNote")}
          </p>
        </div>
      </div>
    </>
  );
}
