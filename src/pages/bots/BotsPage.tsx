import { useMemo, useRef, useState, type MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { Badge } from "@/components/Badge";
import { BOTS, STATUS_FILTERS, type BotIconKind, type BotRow, type StatusFilter } from "@/pages/bots/data";
import "@/pages/bots/bots.css";

/** 状态筛选项（逻辑值）到 i18n key（展示走 key，过滤逻辑仍用原值）。 */
const STATUS_FILTER_KEY: Record<StatusFilter, string> = {
  all: "bots.filterAll",
  running: "bots.filterRunning",
  dry: "bots.filterDry",
  stopped: "bots.filterStopped",
};

const MODE_KEY = { dry: "bots.modeDry" } as const;
const STATUS_KEY = { running: "status.running", stopped: "status.stopped" } as const;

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

/** 单个机器人行（点击进入详情）。 */
function BotTableRow({ bot, onPauseToggle }: { bot: BotRow; onPauseToggle: (bot: BotRow) => void }) {
  const navigate = useNavigate();
  const t = useT();
  const running = bot.status === "running";

  const stop = (e: MouseEvent) => e.stopPropagation();

  return (
    <tr
      className="row-hover"
      style={bot.dim ? { cursor: "pointer", opacity: 0.72 } : { cursor: "pointer" }}
      onClick={() => navigate("/bot-detail")}
    >
      <td>
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <span className="bot-ico" style={{ width: 34, height: 34, fontSize: 15, ...bot.iconStyle }}>
            <BotIcon kind={bot.icon} />
          </span>
          <div>
            <div className="sym">{bot.name}</div>
            <div className="tiny muted">{bot.sub}</div>
          </div>
        </div>
      </td>
      <td>
        <Badge variant="dry" height={22}>
          {t(MODE_KEY[bot.mode])}
        </Badge>
      </td>
      <td>{bot.strategy}</td>
      <td>{bot.exchange}</td>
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
      <td className={`mono ${bot.pnlPos ? "pos" : "muted"}`}>{bot.todayPnl}</td>
      <td className="mono">{bot.positions}</td>
      <td>
        <div className="act-btns" style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
          {running ? (
            <button
              className="mini-btn"
              onClick={(e) => {
                stop(e);
                onPauseToggle(bot);
              }}
            >
              {t("common.pause")}
            </button>
          ) : (
            <button
              className="mini-btn ok"
              onClick={(e) => {
                stop(e);
                onPauseToggle(bot);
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

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");

  const rows = useMemo(() => {
    return BOTS.filter((b) => {
      const matchQuery = b.name.toLowerCase().includes(query.trim().toLowerCase());
      const matchFilter =
        filter === "all" || filter === "dry"
          ? true
          : filter === "running"
            ? b.status === "running"
            : b.status === "stopped";
      return matchQuery && matchFilter;
    });
  }, [query, filter]);

  /** 暂停 / 启动确认（复刻设计稿脚本：确认后弹 toast）。 */
  const handlePauseToggle = (bot: BotRow) => {
    const start = bot.status === "stopped";
    const action = start ? t("common.start") : t("common.pause");
    ui.confirm({
      title: `${action} ${bot.name}${t("bots.actionQuestion")}`,
      body: start ? t("bots.startBody") : t("bots.pauseBody"),
      okText: action,
      toast: `${bot.name} ${start ? t("bots.startedToast") : t("bots.pausedToast")}`,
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
              {rows.map((b) => (
                <BotTableRow key={b.name} bot={b} onPauseToggle={handlePauseToggle} />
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
