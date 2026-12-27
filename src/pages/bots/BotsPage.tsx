import { useMemo, useRef, useState, type MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { Badge } from "@/components/Badge";
import { listBots, startBot, stopBot, restartBot } from "@/api/bots";
import { useBotConfirmation } from "@/pages/bots/useBotConfirmation";
import type { BotAction, BotListItem } from "@/types/bots";
import { STATUS_FILTERS, botIconKind, type BotIconKind, type StatusFilter } from "@/pages/bots/data";
import "@/pages/bots/bots.css";

/** 状态筛选项（逻辑值）到 i18n key（展示走 key，过滤逻辑仍用原值）。 */
const STATUS_FILTER_KEY: Record<StatusFilter, string> = {
  all: "bots.filterAll",
  running: "bots.filterRunning",
  dry: "bots.filterDry",
  stopped: "bots.filterStopped",
};

const STATUS_KEY = { unknown: "bots.unknown", running: "status.running", stopped: "status.stopped" } as const;

interface BotKpis {
  averagePnl: number | null;
  dryCount: number;
  liveCount: number;
  openPositions: number | null;
  runningCount: number;
  runtimeCount: number;
  totalCount: number;
}

/** 在前端基于真实数据过滤：running 看状态，dry 看运行模式，stopped 看状态。 */
function matchesFilter(bot: BotListItem, filter: StatusFilter): boolean {
  if (filter === "all") return true;
  if (filter === "running") return bot.status === "running";
  if (filter === "dry") return bot.runMode === "dry_run";
  return bot.status === "stopped";
}

function deriveBotKpis(bots: BotListItem[]): BotKpis {
  const pnlValues = bots.map((bot) => bot.todayPnlPct).filter((value): value is number => value !== null);
  const positionValues = bots.map((bot) => bot.positions).filter((value): value is number => value !== null);
  return {
    averagePnl: pnlValues.length ? pnlValues.reduce((sum, value) => sum + value, 0) / pnlValues.length : null,
    dryCount: bots.filter((bot) => bot.runMode === "dry_run").length,
    liveCount: bots.filter((bot) => bot.runMode === "live").length,
    openPositions: positionValues.length ? positionValues.reduce((sum, value) => sum + value, 0) : null,
    runningCount: bots.filter((bot) => bot.status === "running").length,
    runtimeCount: Math.max(pnlValues.length, positionValues.length),
    totalCount: bots.length,
  };
}

function metricSourceText(t: (key: string) => string, count: number): string {
  if (count <= 0) return t("bots.runtimeUnavailable");
  return `${count} ${t("bots.runtimeMetricCount")}`;
}

function PercentMetric({ value }: { value: number | null }) {
  if (value === null) return <>—</>;
  return (
    <>
      {value > 0 ? "+" : value < 0 ? "-" : ""}
      <CountUp value={Math.abs(value)} dec={1} />%
    </>
  );
}

function BotIcon({ kind }: { kind: BotIconKind }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      {kind === "trend" && <path d="M4 16l5-5 4 4 7-8M16 7h4v4" />}
      {kind === "mean" && (
        <>
          <path d="M4 12c2.8-5.4 6.2-5.4 8 0s5.2 5.4 8 0" />
          <path d="M4 17h16M4 7h16" />
        </>
      )}
      {kind === "breakout" && (
        <>
          <path d="M4 17h16M7 17V9M12 17V5M17 17v-7" />
          <path d="M12 5l3 3M12 5 9 8" />
        </>
      )}
    </svg>
  );
}

function MetricIcon({ kind }: { kind: "active" | "exposure" | "wallet" }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      {kind === "active" && <path d="M8.5 12l2.5 2.5L16 9M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />}
      {kind === "exposure" && <path d="M4 12h6l2-4 3 8 2-4h3" />}
      {kind === "wallet" && <path d="M4 7h16v12H4zM4 7l3-3h10l3 3M16 13h3" />}
    </svg>
  );
}

/** 顶栏右侧：Dry-run 标签 + 创建 Bot 入口（跳向导）。 */
function TopbarActions() {
  const t = useT();
  return (
    <>
      <Link className="btn btn-primary btn-sm" to="/bot-wizard">
        {t("bots.createBot")}
      </Link>
    </>
  );
}

interface BotRowProps {
  bot: BotListItem;
  index: number;
  busy: boolean;
  onLifecycle: (bot: BotListItem, action: "start" | "stop" | "restart") => void;
}

/** 单个机器人行（点击进入详情）。展示串（runModeLabel / todayPnlLabel）直接渲染。 */
function BotTableRow({ bot, index, busy, onLifecycle }: BotRowProps) {
  const navigate = useNavigate();
  const t = useT();
  const running = bot.status === "running";
  const stopped = bot.status === "stopped";

  const stop = (e: MouseEvent) => e.stopPropagation();

  return (
    <tr
      className="row-hover"
      style={stopped ? { cursor: "pointer", opacity: 0.72 } : { cursor: "pointer" }}
      onClick={() => navigate(`/bot-detail?id=${bot.id}`)}
    >
      <td>
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <span className="bot-ico" style={{ width: 34, height: 34, fontSize: 15 }}>
            <BotIcon kind={botIconKind(index)} />
          </span>
          <div>
            <div className="sym">{bot.name}</div>
            <div className="tiny muted">{bot.subtitle}</div>
          </div>
        </div>
      </td>
      <td>
        <Badge variant={bot.runMode === "live" ? "live" : "dry"} height={22}>
          {bot.runModeLabel}
        </Badge>
      </td>
      <td>{bot.strategyName}</td>
      <td>{bot.exchangeName}</td>
      <td>
        {running ? (
          <Badge variant="run" height={22}>
            {busy ? t("bots.pending") : t(STATUS_KEY[bot.status])}
          </Badge>
        ) : (
          <span className="badge badge-neutral" style={{ height: 22 }}>
            <span className="dot" style={{ background: "var(--text-mut)" }} />
            {busy ? t("bots.pending") : t(STATUS_KEY[bot.status])}
          </span>
        )}
      </td>
      <td className={`mono ${bot.todayPnlPct === null ? "muted" : bot.pnlPositive ? "pos" : "neg"}`}>{bot.todayPnlLabel}</td>
      <td className="mono">{bot.positions ?? "—"}</td>
      <td>
        <div className="act-btns" style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
          {!stopped ? (
            <>
              <button
                className="mini-btn"
                disabled={busy}
                onClick={(e) => {
                  stop(e);
                  onLifecycle(bot, "stop");
                }}
              >
                {t("common.pause")}
              </button>
              <button
                className="mini-btn"
                disabled={busy || !running}
                onClick={(e) => {
                  stop(e);
                  onLifecycle(bot, "restart");
                }}
              >
                {t("bots.restart")}
              </button>
            </>
          ) : (
            <button
              className="mini-btn ok"
              disabled={busy}
              onClick={(e) => {
                stop(e);
                onLifecycle(bot, "start");
              }}
            >
              {t("common.start")}
            </button>
          )}
          <button
            className="mini-btn"
            onClick={(e) => {
              stop(e);
              navigate(`/bot-detail?id=${bot.id}`);
            }}
          >
            {t("common.view")}
          </button>
        </div>
      </td>
    </tr>
  );
}

export function BotsPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();

  const { data, loading, error, refetch } = useApi<BotListItem[]>(() => listBots(), []);
  const allBots = data ?? [];
  const kpis = useMemo(() => deriveBotKpis(allBots), [allBots]);

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [busyIds, setBusyIds] = useState<number[]>([]);
  const confirmAction = useBotConfirmation();

  const rows = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return allBots.filter((bot) => bot.name.toLowerCase().includes(keyword) && matchesFilter(bot, filter));
  }, [allBots, query, filter]);

  /** 启动 / 暂停 / 重启：确认后调真实接口，成功 refetch，失败 toast err.message。 */
  const runLifecycle = async (bot: BotListItem, action: "start" | "stop" | "restart", form: BotAction) => {
    if (busyIds.includes(bot.id)) return;
    setBusyIds((ids) => [...ids, bot.id]);
    try {
      if (action === "start") await startBot(bot.id, form);
      else if (action === "stop") await stopBot(bot.id);
      else await restartBot(bot.id, form);
      const toastKey =
        action === "start" ? "bots.startedToast" : action === "stop" ? "bots.pausedToast" : "bots.restartedToast";
      ui.toast(`${bot.name} ${t(toastKey)}`, "ok");
    } catch (err: unknown) {
      ui.toast(err instanceof Error ? err.message : String(err), "danger");
    } finally {
      refetch();
      setBusyIds((ids) => ids.filter((id) => id !== bot.id));
    }
  };

  /** 操作前二次确认（复刻设计稿脚本：确认后执行接口）。 */
  const handleLifecycle = (bot: BotListItem, action: "start" | "stop" | "restart") => {
    const actionLabel =
      action === "start" ? t("common.start") : action === "stop" ? t("common.pause") : t("bots.restart");
    const body =
      action === "start" ? t("bots.startBody") : action === "stop" ? t("bots.pauseBody") : t("bots.restartBody");
    const live = action !== "stop" && bot.runMode === "live";
    confirmAction(`${actionLabel} ${bot.name}${t("bots.actionQuestion")}`, live ? t("bots.liveBody") : body,
      actionLabel, live, (form) => void runLifecycle(bot, action, form));
  };

  return (
    <>
      <Topbar
        title={t("bots.title")}
        subtitle={t("bots.subtitle")}
        right={<TopbarActions />}
      />
      <div className="content pg-bots" ref={contentRef}>
        <div className="grid g-4" style={{ marginBottom: 18 }}>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">
              <span className="ic ico-green">
                <MetricIcon kind="active" />
              </span>
              {t("bots.kpiActive")}
            </div>
            <div className="m-v">
              <CountUp value={kpis.runningCount} />
              <span className="muted" style={{ fontSize: 16 }}>
                /{kpis.totalCount}
              </span>
            </div>
            <div className="m-d">
              {kpis.dryCount} {t("bots.dryRunShort")} · {kpis.liveCount} {t("bots.liveShort")}
            </div>
          </div>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">
              <span className="ic ico-brand">
                <MetricIcon kind="wallet" />
              </span>
              {t("bots.kpiTodayPnl")}
            </div>
            <div className={`m-v ${kpis.averagePnl === null ? "muted" : kpis.averagePnl >= 0 ? "pos" : "neg"}`}>
              <PercentMetric value={kpis.averagePnl} />
            </div>
            <div className="m-d">{metricSourceText(t, kpis.runtimeCount)}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">
              <span className="ic ico-blue">
                <MetricIcon kind="exposure" />
              </span>
              {t("bots.kpiOpenTrades")}
            </div>
            <div className="m-v">
              {kpis.openPositions === null ? "—" : <CountUp value={kpis.openPositions} />}
            </div>
            <div className="m-d">{metricSourceText(t, kpis.runtimeCount)}</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">
              <span className="ic ico-amber">
                <svg width="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                </svg>
              </span>
              {t("bots.kpiRiskStatus")}
            </div>
            <div className="m-v muted" style={{ fontSize: 22 }}>
              {t("bots.riskByBot")}
            </div>
            <div className="m-d">{t("bots.riskByBotDesc")}</div>
          </div>
        </div>

        <div className="toolbar" data-rise data-order={3}>
          <div className="search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4-4" />
            </svg>
            <input placeholder={t("bots.searchBot")} value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="chips">
            {STATUS_FILTERS.map((s) => (
              <span
                key={s}
                className={`chip ${filter === s ? "on" : ""}`}
                role="button"
                onClick={() => setFilter(s)}
              >
                {t(STATUS_FILTER_KEY[s])}
              </span>
            ))}
          </div>
        </div>

        <div className="panel card" data-rise data-order={4}>
          <table className="tbl">
            <thead>
              <tr>
                <th>{t("bots.thBot")}</th>
                <th>{t("th.mode")}</th>
                <th>{t("bots.thStrategy")}</th>
                <th>{t("bots.thExchange")}</th>
                <th>{t("th.status")}</th>
                <th className="mono">{t("bots.thTodayReturn")}</th>
                <th>{t("bots.thPositions")}</th>
                <th style={{ textAlign: "right" }}>{t("th.actions")}</th>
              </tr>
            </thead>
            <tbody>
              {loading && !data && (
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
              {!loading && !error && rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="muted" style={{ textAlign: "center", padding: "26px 0" }}>
                    {t("common.empty")}
                  </td>
                </tr>
              )}
              {rows.map((bot, index) => (
                  <BotTableRow
                    key={bot.id}
                    bot={bot}
                    index={index}
                    busy={busyIds.includes(bot.id) || loading}
                    onLifecycle={handleLifecycle}
                  />
                ))}
            </tbody>
          </table>
        </div>

        <div className="risk-strip" style={{ marginTop: 22 }} data-rise data-order={5}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
          <p className="risk-note">
            {t("bots.riskNote")}
          </p>
        </div>
      </div>
    </>
  );
}
