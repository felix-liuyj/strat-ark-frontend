import { useMemo, useRef, useState } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { useUI } from "@/ui/UIProvider";
import "@/pages/signals/signals.css";

type Status = "Pending" | "Approved" | "Executed" | "Rejected" | "Expired";
type BadgeVar = "run" | "dry" | "live" | "warn" | "neutral" | "blue";

interface SignalRow {
  id: number;
  time: string;
  pair: string;
  dir: string;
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
  { id: 0, time: "10:30", pair: "BTC/USDT", dir: "Long", source: "AI + Strategy", conf: 72, levels: "68,100 / 66,500 / 70.5K", riskVar: "warn", riskLabel: "Med", status: "Pending", pending: true },
  { id: 1, time: "10:12", pair: "ETH/USDT", dir: "Long", source: "Strategy", conf: 64, levels: "3,448 / 3,360 / 3,640", riskVar: "run", riskLabel: "Low", status: "Approved", pending: false },
  { id: 2, time: "10:05", pair: "AVAX/USDT", dir: "Long", source: "AI", conf: 61, levels: "37.2 / 35.8 / 41.0", riskVar: "run", riskLabel: "Low", status: "Pending", pending: true },
  { id: 3, time: "09:48", pair: "SOL/USDT", dir: "Short", source: "AI", conf: 58, levels: "174 / 181 / 162", riskVar: "live", riskLabel: "High", status: "Rejected", pending: false },
  { id: 4, time: "09:36", pair: "LINK/USDT", dir: "Long", source: "Strategy", conf: 66, levels: "18.4 / 17.6 / 20.2", riskVar: "run", riskLabel: "Low", status: "Executed", pending: false },
  { id: 5, time: "09:30", pair: "BNB/USDT", dir: "Neutral", source: "Webhook", conf: 51, levels: "— / — / —", riskVar: "warn", riskLabel: "Med", status: "Expired", pending: false },
  { id: 6, time: "09:18", pair: "XRP/USDT", dir: "Long", source: "AI + Strategy", conf: 69, levels: "0.512 / 0.494 / 0.548", riskVar: "warn", riskLabel: "Med", status: "Pending", pending: true },
  { id: 7, time: "09:02", pair: "BTC/USDT", dir: "Long", source: "Strategy", conf: 63, levels: "67,900 / 66,400 / 70.0K", riskVar: "run", riskLabel: "Low", status: "Executed", pending: false },
  { id: 8, time: "08:50", pair: "DOGE/USDT", dir: "Short", source: "AI", conf: 44, levels: "0.146 / 0.152 / 0.131", riskVar: "live", riskLabel: "High", status: "Rejected", pending: false },
];

const STATUS_FILTERS = ["全部", "Pending", "Approved", "Executed", "Rejected"] as const;
const SOURCE_FILTERS = ["AI", "Strategy", "Webhook"] as const;

const dirCls = (d: string) => (d === "Long" ? "pos" : d === "Short" ? "neg" : "muted");
const statusVar: Record<Status, BadgeVar> = { Pending: "dry", Approved: "run", Executed: "blue", Rejected: "neutral", Expired: "neutral" };

function StatusBadge({ status }: { status: Status }) {
  const dot = status === "Approved" || status === "Executed";
  return (
    <span className={`badge badge-${statusVar[status]}`} style={{ height: 22 }}>
      {dot && <span className="dot" />}
      {status}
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
  const [statusFilter, setStatusFilter] = useState<string>("全部");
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
      if (statusFilter !== "全部" && r.status !== statusFilter) return false;
      if (!matchSource(r.source, sourceFilter)) return false;
      return true;
    });
  }, [rows, query, statusFilter, sourceFilter]);

  const setStatus = (id: number, status: Status) =>
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, status, pending: false } : r)));

  const onApprove = (r: SignalRow) =>
    ui.confirm({
      title: `${t("批准信号")} · ${r.pair}${t("？")}`,
      body: t("批准后该信号可被策略使用。批准不等于自动下单——是否进入实盘仍受 Live Mode 流程与风控规则约束。"),
      okText: t("批准"),
      onConfirm: () => setStatus(r.id, "Approved"),
      toast: `${r.pair} ${t("信号已批准")}`,
    });

  const onReject = (r: SignalRow) =>
    ui.confirm({
      title: `${t("拒绝信号")} · ${r.pair}${t("？")}`,
      body: t("拒绝后该信号将不可被策略使用，可在历史记录中查看。"),
      okText: t("拒绝"),
      danger: true,
      onConfirm: () => setStatus(r.id, "Rejected"),
      toast: `${r.pair} ${t("信号已拒绝")}`,
    });

  const onView = (r: SignalRow) =>
    ui.modal({
      title: `${r.pair} · ${t("信号详情")}`,
      subtitle: `${r.source} · ${r.dir}`,
      tone: "brand",
      content: (
        <>
          <div className="kv"><span className="k">{t("入场 / 止损 / 止盈")}</span><span className="v mono tiny">{r.levels}</span></div>
          <div className="kv"><span className="k">{t("置信度")}</span><span className="v mono">{r.conf}%</span></div>
          <div className="kv"><span className="k">{t("风险")}</span><span className="v">{r.riskLabel}</span></div>
          <div className="kv"><span className="k">{t("状态")}</span><span className="v">{r.status}</span></div>
        </>
      ),
      buttons: [{ label: t("关闭"), primary: true }],
    });

  const onCreate = () =>
    ui.modal({
      title: t("手动创建信号"),
      tone: "brand",
      size: "lg",
      content: (
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <div className="fg"><label>{t("交易对")}</label><input placeholder="BTC/USDT" /></div>
          <div className="fg"><label>{t("方向")}</label><select><option>Long</option><option>Short</option><option>Neutral</option></select></div>
          <div className="fg"><label>{t("入场价")}</label><input placeholder="68,100" /></div>
          <div className="fg"><label>{t("置信度 %")}</label><input placeholder="70" /></div>
          <div className="fg"><label>{t("止损")}</label><input placeholder="66,500" /></div>
          <div className="fg"><label>{t("止盈")}</label><input placeholder="70,500" /></div>
        </div>
      ),
      buttons: [{ label: t("取消") }, { label: t("提交信号"), primary: true, onClick: () => ui.toast(t("信号已创建 · 待风控审核"), "ok") }],
    });

  return (
    <>
      <Topbar
        title="Signal Center"
        subtitle={t("集中管理 AI、策略与外部来源生成的交易信号")}
        right={
          <>
            <span className="mode-pill mode-dry">
              <span className="dot" />
              <span>{t("Dry-run 模拟盘")}</span>
            </span>
            <button className="btn btn-ghost btn-sm" onClick={onCreate}>{t("+ 手动创建信号")}</button>
          </>
        }
      />
      <div className="content pg-signals" ref={contentRef}>
        <div className="grid g-4" style={{ marginBottom: 18 }}>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k"><span className="ic ico-amber">●</span>{t("Pending · 待审核")}</div>
            <div className="m-v" style={{ color: "var(--warn)" }}><CountUp value={3} /></div>
            <div className="m-d">{t("需人工确认")}</div>
          </div>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k"><span className="ic ico-green">●</span>{t("Approved Today · 已批准")}</div>
            <div className="m-v pos"><CountUp value={8} /></div>
            <div className="m-d">{t("今日")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k"><span className="ic ico-blue">●</span>{t("Executed · 已执行")}</div>
            <div className="m-v"><CountUp value={5} /></div>
            <div className="m-d">{t("进入交易")}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k"><span className="ic" style={{ background: "rgba(239,68,68,.12)", color: "var(--danger)" }}>●</span>{t("Rejected · 已拒绝")}</div>
            <div className="m-v"><CountUp value={2} /></div>
            <div className="m-d">{t("风控 / 人工")}</div>
          </div>
        </div>

        <div className="flow-legend" data-rise data-order={3}>
          <span>{t("状态流：")}</span>
          <span className="fl">Generated</span><span className="arr">→</span>
          <span className="fl">Reviewed</span><span className="arr">→</span>
          <span className="fl" style={{ color: "#86EFAC", borderColor: "rgba(34,197,94,.3)" }}>Approved</span><span className="arr">→</span>
          <span className="fl" style={{ color: "#93C5FD", borderColor: "rgba(59,130,246,.3)" }}>Executed</span>
          <span className="arr">·</span>
          <span className="fl" style={{ color: "var(--text-mut)" }}>Rejected / Expired</span>
        </div>

        <div className="toolbar" data-rise data-order={3}>
          <div className="search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4-4" />
            </svg>
            <input placeholder={t("搜索交易对…")} value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="chips">
            {STATUS_FILTERS.map((s) => (
              <span key={s} className={`chip ${statusFilter === s ? "on" : ""}`} role="button" onClick={() => setStatusFilter(s)}>
                {t(s)}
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
                <th>{t("时间")}</th>
                <th>{t("交易对")}</th>
                <th>{t("方向")}</th>
                <th>{t("来源")}</th>
                <th>{t("置信度")}</th>
                <th className="mono">{t("入场 / 止损 / 止盈")}</th>
                <th>{t("风险")}</th>
                <th>{t("状态")}</th>
                <th style={{ textAlign: "right" }}>{t("操作")}</th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((r) => (
                <tr className="row-hover" key={r.id}>
                  <td className="mono">{r.time}</td>
                  <td className="sym">{r.pair}</td>
                  <td className={dirCls(r.dir)}>{r.dir}</td>
                  <td className="tiny">{r.source}</td>
                  <td>
                    <span className="conf-bar"><i style={{ width: `${r.conf}%` }} /></span>
                    <span className="mono tiny">{r.conf}%</span>
                  </td>
                  <td className="mono tiny muted">{r.levels}</td>
                  <td>
                    <span className={`badge badge-${r.riskVar}`} style={{ height: 22 }}><span className="dot" />{r.riskLabel}</span>
                  </td>
                  <td><StatusBadge status={r.status} /></td>
                  <td>
                    <div className="act-btns">
                      {r.pending ? (
                        <>
                          <button className="mini-btn ok" onClick={() => onApprove(r)}>{t("批准")}</button>
                          <button className="mini-btn no" onClick={() => onReject(r)}>{t("拒绝")}</button>
                        </>
                      ) : (
                        <button className="mini-btn" onClick={() => onView(r)}>{t("查看")}</button>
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
            {t("信号需经风控审核与人工批准后方可被策略使用。批准信号不等于自动下单——是否进入实盘仍受 Live Mode 流程与风控规则约束。")}
          </p>
        </div>
      </div>
    </>
  );
}
