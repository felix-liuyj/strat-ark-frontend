import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { CountUp } from "@/components/CountUp";
import { Badge } from "@/components/Badge";
import { BOTS, STATUS_FILTERS, type BotRow, type StatusFilter } from "@/pages/bots/data";
import "@/pages/bots/bots.css";

/** 状态筛选项（逻辑值）→ i18n key（展示走 key，过滤逻辑仍用原值）。 */
const STATUS_FILTER_KEY: Record<StatusFilter, string> = {
  全部: "bots.filterAll",
  Running: "bots.filterRunning",
  "Dry-run": "bots.filterDry",
  Stopped: "bots.filterStopped",
};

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
  const running = bot.status === "Running";

  const stop = (e: React.MouseEvent) => e.stopPropagation();

  return (
    <tr
      className="row-hover"
      style={bot.dim ? { cursor: "pointer", opacity: 0.72 } : { cursor: "pointer" }}
      onClick={() => navigate("/bot-detail")}
    >
      <td>
        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
          <span className="bot-ico" style={{ width: 34, height: 34, fontSize: 15, ...bot.symStyle }}>
            {bot.sym}
          </span>
          <div>
            <div className="sym">{bot.name}</div>
            <div className="tiny muted">{bot.sub}</div>
          </div>
        </div>
      </td>
      <td>
        <Badge variant="dry" height={22}>
          {bot.mode}
        </Badge>
      </td>
      <td>{bot.strategy}</td>
      <td>{bot.exchange}</td>
      <td>
        {running ? (
          <Badge variant="run" height={22}>
            Running
          </Badge>
        ) : (
          <span className="badge badge-neutral" style={{ height: 22 }}>
            <span className="dot" style={{ background: "var(--text-mut)" }} />
            Stopped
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
  const [filter, setFilter] = useState<StatusFilter>("全部");

  const rows = useMemo(() => {
    return BOTS.filter((b) => {
      const matchQuery = b.name.toLowerCase().includes(query.trim().toLowerCase());
      const matchFilter =
        filter === "全部" || filter === "Dry-run"
          ? true
          : filter === "Running"
            ? b.status === "Running"
            : b.status === "Stopped";
      return matchQuery && matchFilter;
    });
  }, [query, filter]);

  /** 暂停 / 启动确认（复刻设计稿脚本：确认后弹 toast）。 */
  const handlePauseToggle = (bot: BotRow) => {
    const start = bot.status === "Stopped";
    const action = start ? t("common.start") : t("common.pause");
    ui.confirm({
      title: `${action} ${bot.name}？`,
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
              <span className="ic ico-green">●</span>
              {t("bots.kpiActive")}
            </div>
            <div className="m-v">
              <CountUp value={2} />
              <span className="muted" style={{ fontSize: 16 }}>
                /3
              </span>
            </div>
            <div className="m-d">2 Dry-run · 0 Live</div>
          </div>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">
              <span className="ic ico-brand">$</span>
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
              <span className="ic ico-blue">◎</span>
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
              Normal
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
                <th>Bot</th>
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
