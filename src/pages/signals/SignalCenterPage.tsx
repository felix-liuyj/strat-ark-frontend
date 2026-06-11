import { useMemo, useRef, useState } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { Badge, type BadgeVariant } from "@/components/Badge";
import { useUI } from "@/ui/UIProvider";
import { approveSignal, createSignal, executeSignal, listSignals, rejectSignal } from "@/api/signals";
import type {
  SignalData,
  SignalDirection,
  SignalRiskLevel,
  SignalSource,
  SignalStatus,
} from "@/types/signals";
import "@/pages/signals/signals.css";

type StatusFilter = "all" | "pending" | "approved" | "executed" | "rejected";
type SourceFilter = "all" | SignalSource;

const STATUS_FILTERS: StatusFilter[] = ["all", "pending", "approved", "executed", "rejected"];
const SOURCE_FILTERS: SourceFilter[] = ["all", "ai", "strategy", "ai_strategy", "webhook", "manual"];

/** 状态筛选项到 i18n key（值用于 listSignals 的 status 参数，all 表示不传）。 */
const STATUS_FILTER_KEY: Record<StatusFilter, string> = {
  all: "signals.filterAll",
  pending: "signals.filterPending",
  approved: "signals.filterApproved",
  executed: "signals.filterExecuted",
  rejected: "signals.filterRejected",
};

const DIR_KEY: Record<SignalDirection, string> = {
  long: "signals.side.long",
  short: "signals.side.short",
  neutral: "signals.side.neutral",
};

const SOURCE_KEY: Record<SignalSource, string> = {
  ai: "signals.source.ai",
  strategy: "signals.source.strategy",
  ai_strategy: "signals.source.aiStrategy",
  webhook: "signals.source.webhook",
  manual: "signals.source.manual",
};

/** 状态到 i18n key：generated/reviewed 为信号页专属，其余复用 common status.*。 */
const STATUS_KEY: Record<SignalStatus, string> = {
  generated: "signals.status.generated",
  reviewed: "signals.status.reviewed",
  approved: "status.approved",
  executed: "status.executed",
  rejected: "status.rejected",
  expired: "status.expired",
};

const RISK_KEY: Record<SignalRiskLevel, string> = {
  low: "strategy.riskLow",
  medium: "strategy.riskMed",
  high: "strategy.riskHigh",
};

const dirCls = (d: SignalDirection): string => (d === "long" ? "pos" : d === "short" ? "neg" : "muted");

function riskVariant(risk: SignalRiskLevel): BadgeVariant {
  if (risk === "low") return "run";
  if (risk === "high") return "live";
  return "warn";
}

function statusVariant(status: SignalStatus): BadgeVariant {
  if (status === "approved" || status === "executed") return "run";
  if (status === "generated" || status === "reviewed") return "dry";
  return "neutral";
}

/** 待人工处理：仅 generated / reviewed 可批准或拒绝。 */
const isPendingReview = (status: SignalStatus): boolean => status === "generated" || status === "reviewed";

/** 把 createdAt 转为 HH:MM；解析失败回退原串。 */
function timeLabel(createdAt: string): string {
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return createdAt;
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

/** 后端 confidence 为 0..1 小数，页面按百分比展示。 */
const confPct = (confidence: number): number => Math.round(confidence * 100);

/** 单个价格格式化，空值回退 —。 */
const priceLabel = (value: number | null): string => (value == null ? "—" : String(value));

/** 入场 / 止损 / 止盈 串。 */
const levelsLabel = (signal: SignalData): string =>
  `${priceLabel(signal.entryPrice)} / ${priceLabel(signal.stopLoss)} / ${priceLabel(signal.takeProfit)}`;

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

/** 创建表单：uncontrolled，提交时由各 ref 读取 DOM 值，避免在静态 modal 内做受控渲染。 */
interface CreateFormRefs {
  symbol: HTMLInputElement | null;
  direction: HTMLSelectElement | null;
  entry: HTMLInputElement | null;
  confidence: HTMLInputElement | null;
  stop: HTMLInputElement | null;
  target: HTMLInputElement | null;
  risk: HTMLSelectElement | null;
  note: HTMLInputElement | null;
}

export function SignalCenterPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sourceFilter, setSourceFilter] = useState<SourceFilter>("all");

  const status = statusFilter === "all" ? undefined : statusFilter;
  const source = sourceFilter === "all" ? undefined : sourceFilter;
  const { data, loading, error, refetch } = useApi<SignalData[]>(
    () => listSignals({ source, status }),
    [source, status],
  );

  const rows = data ?? [];

  /** 交易对本地搜索（来源/状态已走后端 query）。 */
  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => r.symbol.toLowerCase().includes(q));
  }, [rows, query]);

  const kpi = useMemo(() => {
    let pending = 0;
    let approved = 0;
    let executed = 0;
    let rejected = 0;
    for (const r of rows) {
      if (isPendingReview(r.status)) pending += 1;
      else if (r.status === "approved") approved += 1;
      else if (r.status === "executed") executed += 1;
      else if (r.status === "rejected") rejected += 1;
    }
    return { pending, approved, executed, rejected };
  }, [rows]);

  /** 写操作统一封装：成功 toast + refetch，失败 toast(message)。 */
  const runAction = async (action: () => Promise<unknown>, okMsg: string) => {
    try {
      await action();
      ui.toast(okMsg, "ok");
      refetch();
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : String(err), "danger");
    }
  };

  const onApprove = (r: SignalData) =>
    ui.confirm({
      title: `${t("signals.approveTitle")} · ${r.symbol}${t("signals.approveQ")}`,
      body: t("signals.approveBody"),
      okText: t("common.approve"),
      onConfirm: () => void runAction(() => approveSignal(r.id), `${r.symbol} ${t("signals.approvedToast")}`),
    });

  const onReject = (r: SignalData) =>
    ui.confirm({
      title: `${t("signals.rejectTitle")} · ${r.symbol}${t("signals.approveQ")}`,
      body: t("signals.rejectBody"),
      okText: t("common.reject"),
      danger: true,
      onConfirm: () => void runAction(() => rejectSignal(r.id), `${r.symbol} ${t("signals.rejectedToast")}`),
    });

  const onExecute = (r: SignalData) =>
    ui.confirm({
      title: `${t("signals.executeTitle")} · ${r.symbol}${t("signals.approveQ")}`,
      body: t("signals.executeBody"),
      okText: t("signals.execute"),
      onConfirm: () => void runAction(() => executeSignal(r.id), `${r.symbol} ${t("signals.executedToast")}`),
    });

  const onView = (r: SignalData) =>
    ui.modal({
      title: `${r.symbol} · ${t("signals.detail")}`,
      subtitle: `${t(SOURCE_KEY[r.source])} · ${t(DIR_KEY[r.direction])}`,
      tone: "brand",
      content: (
        <>
          <div className="kv"><span className="k">{t("signals.thLevels")}</span><span className="v mono tiny">{levelsLabel(r)}</span></div>
          <div className="kv"><span className="k">{t("th.confidence")}</span><span className="v mono">{confPct(r.confidence)}%</span></div>
          <div className="kv"><span className="k">{t("th.risk")}</span><span className="v">{t(RISK_KEY[r.riskLevel])}</span></div>
          <div className="kv"><span className="k">{t("th.status")}</span><span className="v">{t(STATUS_KEY[r.status])}</span></div>
          {r.note && <div className="kv"><span className="k">{t("signals.formNote")}</span><span className="v tiny">{r.note}</span></div>}
        </>
      ),
      buttons: [{ label: t("common.close"), primary: true }],
    });

  const onCreate = () => {
    const refs: CreateFormRefs = {
      symbol: null,
      direction: null,
      entry: null,
      confidence: null,
      stop: null,
      target: null,
      risk: null,
      note: null,
    };

    /** 解析可选数字输入：空串 → null，非法 → null。 */
    const numOrNull = (el: HTMLInputElement | null): number | null => {
      const raw = el?.value.trim() ?? "";
      if (!raw) return null;
      const n = Number(raw);
      return Number.isFinite(n) ? n : null;
    };

    const submit = (): boolean => {
      const symbol = refs.symbol?.value.trim() ?? "";
      const pct = numOrNull(refs.confidence);
      if (!symbol || pct == null) {
        ui.toast(t("signals.createFailed"), "danger");
        return false; // 保持弹窗打开
      }
      const payload = {
        symbol,
        direction: (refs.direction?.value as SignalDirection) ?? "long",
        riskLevel: (refs.risk?.value as SignalRiskLevel) ?? "medium",
        confidence: pct / 100, // 百分比录入 → 0..1 小数
        entryPrice: numOrNull(refs.entry),
        stopLoss: numOrNull(refs.stop),
        takeProfit: numOrNull(refs.target),
        note: refs.note?.value.trim() || null,
      };
      void runAction(() => createSignal(payload), t("signals.createdToast"));
      return true;
    };

    ui.modal({
      title: t("signals.createTitle"),
      tone: "brand",
      size: "lg",
      content: (
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div className="fg"><label>{t("signals.formSymbol")}</label><input ref={(el) => { refs.symbol = el; }} placeholder={t("signals.symbolPlaceholder")} /></div>
          <div className="fg">
            <label>{t("th.side")}</label>
            <select ref={(el) => { refs.direction = el; }} defaultValue="long">
              <option value="long">{t(DIR_KEY.long)}</option>
              <option value="short">{t(DIR_KEY.short)}</option>
              <option value="neutral">{t(DIR_KEY.neutral)}</option>
            </select>
          </div>
          <div className="fg"><label>{t("signals.entryPrice")}</label><input ref={(el) => { refs.entry = el; }} placeholder={t("signals.pricePlaceholder")} /></div>
          <div className="fg"><label>{t("signals.confidencePct")}</label><input ref={(el) => { refs.confidence = el; }} placeholder={t("signals.confidencePlaceholder")} /></div>
          <div className="fg"><label>{t("signals.stopLoss")}</label><input ref={(el) => { refs.stop = el; }} placeholder={t("signals.pricePlaceholder")} /></div>
          <div className="fg"><label>{t("signals.takeProfit")}</label><input ref={(el) => { refs.target = el; }} placeholder={t("signals.pricePlaceholder")} /></div>
          <div className="fg">
            <label>{t("signals.formRisk")}</label>
            <select ref={(el) => { refs.risk = el; }} defaultValue="medium">
              <option value="low">{t(RISK_KEY.low)}</option>
              <option value="medium">{t(RISK_KEY.medium)}</option>
              <option value="high">{t(RISK_KEY.high)}</option>
            </select>
          </div>
          <div className="fg"><label>{t("signals.formNote")}</label><input ref={(el) => { refs.note = el; }} placeholder={t("signals.formNotePlaceholder")} /></div>
        </div>
      ),
      buttons: [{ label: t("common.cancel") }, { label: t("signals.submit"), primary: true, onClick: submit }],
    });
  };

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
            <div className="m-v" style={{ color: "var(--warn)" }}><CountUp value={kpi.pending} /></div>
            <div className="m-d">{t("signals.needApproval")}</div>
          </div>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k"><MetricIcon className="ico-green" />{t("signals.kpiApprovedToday")}</div>
            <div className="m-v pos"><CountUp value={kpi.approved} /></div>
            <div className="m-d">{t("signals.today")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k"><MetricIcon className="ico-blue" />{t("signals.kpiExecuted")}</div>
            <div className="m-v"><CountUp value={kpi.executed} /></div>
            <div className="m-d">{t("signals.toTrading")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k"><MetricIcon className="ico-red" />{t("signals.kpiRejected")}</div>
            <div className="m-v"><CountUp value={kpi.rejected} /></div>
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
          <div className="chips">
            {SOURCE_FILTERS.map((s) => (
              <span key={s} className={`chip ${sourceFilter === s ? "on" : ""}`} role="button" onClick={() => setSourceFilter(s)}>
                {s === "all" ? t("signals.filterSourceAll") : t(SOURCE_KEY[s])}
              </span>
            ))}
          </div>
        </div>

        <div className="panel card" data-rise data-order={4}>
          {loading && <div className="panel-pad">{t("common.loading")}</div>}
          {error && !loading && <div className="panel-pad neg">{error}</div>}
          {!loading && !error && visibleRows.length === 0 && <div className="panel-pad muted">{t("common.empty")}</div>}
          {!loading && !error && visibleRows.length > 0 && (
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
                {visibleRows.map((r) => {
                  const pct = confPct(r.confidence);
                  return (
                    <tr className="row-hover" key={r.id}>
                      <td className="mono">{timeLabel(r.createdAt)}</td>
                      <td className="sym">{r.symbol}</td>
                      <td className={dirCls(r.direction)}>{t(DIR_KEY[r.direction])}</td>
                      <td className="tiny">{t(SOURCE_KEY[r.source])}</td>
                      <td>
                        <span className="conf-bar"><i style={{ width: `${pct}%` }} /></span>
                        <span className="mono tiny">{pct}%</span>
                      </td>
                      <td className="mono tiny muted">{levelsLabel(r)}</td>
                      <td>
                        <Badge variant={riskVariant(r.riskLevel)} height={22}>{t(RISK_KEY[r.riskLevel])}</Badge>
                      </td>
                      <td>
                        <Badge variant={statusVariant(r.status)} height={22}>{t(STATUS_KEY[r.status])}</Badge>
                      </td>
                      <td>
                        <div className="act-btns">
                          {isPendingReview(r.status) ? (
                            <>
                              <button className="mini-btn ok" onClick={() => onApprove(r)}>{t("common.approve")}</button>
                              <button className="mini-btn no" onClick={() => onReject(r)}>{t("common.reject")}</button>
                            </>
                          ) : r.status === "approved" ? (
                            <>
                              <button className="mini-btn ok" onClick={() => onExecute(r)}>{t("signals.execute")}</button>
                              <button className="mini-btn" onClick={() => onView(r)}>{t("common.view")}</button>
                            </>
                          ) : (
                            <button className="mini-btn" onClick={() => onView(r)}>{t("common.view")}</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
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
