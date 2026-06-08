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
import type { BotListItem } from "@/types/bots";
import { STATUS_FILTERS, botIconKind, type BotIconKind, type StatusFilter } from "@/pages/bots/data";
import "@/pages/bots/bots.css";

/** 状态筛选项（逻辑值）到 i18n key（展示走 key，过滤逻辑仍用原值）。 */
const STATUS_FILTER_KEY: Record<StatusFilter, string> = {
  all: "bots.filterAll",
  running: "bots.filterRunning",
  dry: "bots.filterDry",
  stopped: "bots.filterStopped",
};

const STATUS_KEY = { running: "status.running", stopped: "status.stopped" } as const;

/** 在前端基于真实数据过滤：running 看状态，dry 看运行模式，stopped 看状态。 */
function matchesFilter(bot: BotListItem, filter: StatusFilter): boolean {
  if (filter === "all") return true;
  if (filter === "running") return bot.status === "running";
  if (filter === "dry") return bot.runMode === "dry_run";
  return bot.status === "stopped";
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
      <span className="mode-pill mode-dry">
        <span className="dot" />
        <span>{t("bots.modeDry")}</span>
      </span>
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
      onClick={() => navigate("/bot-detail")}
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
        <Badge variant="dry" height={22}>
          {bot.runModeLabel}
        </Badge>
      </td>
      <td>{bot.strategyName}</td>
      <td>{bot.exchangeName}</td>
      <td>
        {running ? (
          <Badge variant="run" height={22}>
            {t(STATUS_KEY[bot.status])}
          </Badge>
        ) : (
          <span className="badge badge-neutral" style={{ height: 22 }}>
            <span className="dot" style={{ background: "var(--text-mut)" }} />
            {t(STATUS_KEY[bot.status])}
          </span>
        )}
      </td>
      <td className={`mono ${bot.pnlPositive ? "pos" : "muted"}`}>{bot.todayPnlLabel}</td>
      <td className="mono">{bot.positions}</td>
      <td>
        <div className="act-btns" style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
          {running ? (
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
                disabled={busy}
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
              navigate("/bot-detail");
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

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [busyId, setBusyId] = useState<number | null>(null);

  const rows = useMemo(() => {
    const bots = data ?? [];
    const keyword = query.trim().toLowerCase();
    return bots.filter((bot) => bot.name.toLowerCase().includes(keyword) && matchesFilter(bot, filter));
  }, [data, query, filter]);

  /** 启动 / 暂停 / 重启：确认后调真实接口，成功 refetch，失败 toast err.message。 */
  const runLifecycle = async (bot: BotListItem, action: "start" | "stop" | "restart") => {
    setBusyId(bot.id);
    try {
      if (action === "start") await startBot(bot.id);
      else if (action === "stop") await stopBot(bot.id);
      else await restartBot(bot.id);
      const toastKey =
        action === "start" ? "bots.startedToast" : action === "stop" ? "bots.pausedToast" : "bots.restartedToast";
      ui.toast(`${bot.name} ${t(toastKey)}`, "ok");
      refetch();
    } catch (err: unknown) {
      ui.toast(err instanceof Error ? err.message : String(err), "danger");
    } finally {
      setBusyId(null);
    }
  };

  /** 操作前二次确认（复刻设计稿脚本：确认后执行接口）。 */
  const handleLifecycle = (bot: BotListItem, action: "start" | "stop" | "restart") => {
    const actionLabel =
      action === "start" ? t("common.start") : action === "stop" ? t("common.pause") : t("bots.restart");
    const body =
      action === "start" ? t("bots.startBody") : action === "stop" ? t("bots.pauseBody") : t("bots.restartBody");
    ui.confirm({
      title: `${actionLabel} ${bot.name}${t("bots.actionQuestion")}`,
      body,
      okText: actionLabel,
      onConfirm: () => {
        void runLifecycle(bot, action);
      },
    });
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
              <CountUp value={2} />
              <span className="muted" style={{ fontSize: 16 }}>
                /3
              </span>
            </div>
            <div className="m-d">{t("bots.dryLiveSummary")}</div>
          </div>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">
              <span className="ic ico-brand">
                <MetricIcon kind="wallet" />
              </span>
              {t("bots.kpiTodayPnl")}
            </div>
            <div className="m-v pos">
              +<CountUp value={1.9} dec={1} />%
            </div>
            <div className="m-d">
              <span className="pos">+$2,340</span> {t("bots.total")}
            </div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">
              <span className="ic ico-blue">
                <MetricIcon kind="exposure" />
              </span>
              {t("bots.kpiOpenTrades")}
            </div>
            <div className="m-v">
              <CountUp value={3} />
            </div>
            <div className="m-d">{t("bots.totalExposure")} $42,180</div>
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
            <div className="m-v" style={{ color: "var(--success)", fontSize: 22 }}>
              {t("status.normal")}
            </div>
            <div className="m-d">{t("bots.allNormal")}</div>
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
              {!loading && !error && rows.length === 0 && (
                <tr>
                  <td colSpan={8} className="muted" style={{ textAlign: "center", padding: "26px 0" }}>
                    {t("common.empty")}
                  </td>
                </tr>
              )}
              {!loading &&
                !error &&
                rows.map((bot, index) => (
                  <BotTableRow
                    key={bot.id}
                    bot={bot}
                    index={index}
                    busy={busyId === bot.id}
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
