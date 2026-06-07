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

/** 顶栏右侧：Dry-run 标签 + 创建 Bot 入口（跳向导）。 */
function TopbarActions() {
  const t = useT();
  return (
    <>
      <span className="mode-pill mode-dry">
        <span className="dot" />
        <span>{t("Dry-run 模拟盘")}</span>
      </span>
      <Link className="btn btn-primary btn-sm" to="/bot-wizard">
        {t("+ 创建 Bot")}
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
              {t("暂停")}
            </button>
          ) : (
            <button
              className="mini-btn ok"
              onClick={(e) => {
                stop(e);
                onPauseToggle(bot);
              }}
            >
              {t("启动")}
            </button>
          )}
          <button
            className="mini-btn"
            onClick={(e) => {
              stop(e);
              navigate("/bot-detail");
            }}
          >
            {t("查看")}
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
    const action = start ? t("启动") : t("暂停");
    ui.confirm({
      title: `${action} ${bot.name}？`,
      body: start
        ? t("将以 Dry-run 模拟盘模式启动该机器人。")
        : t("将暂停该机器人，当前持仓保持不变，可随时恢复。"),
      okText: action,
      toast: `${bot.name} ${start ? t("已启动 · Dry-run") : t("已暂停")}`,
    });
  };

  return (
    <>
      <Topbar
        title={t("Bot Control")}
        subtitle={t("统一管理交易机器人，从模拟盘到实盘执行全流程可追踪")}
        right={<TopbarActions />}
      />
      <div className="content pg-bots" ref={contentRef}>
        <div className="grid g-4" style={{ marginBottom: 18 }}>
          <div className="panel metric" data-rise data-order={1}>
            <div className="m-k">
              <span className="ic ico-green">●</span>
              {t("Active Bots · 运行中")}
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
              {t("Today PnL · 今日")}
            </div>
            <div className="m-v pos">
              +<CountUp value={1.9} dec={1} />%
            </div>
            <div className="m-d">
              <span className="pos">+$2,340</span> {t("合计")}
            </div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">
              <span className="ic ico-blue">◎</span>
              {t("Open Trades · 持仓")}
            </div>
            <div className="m-v">
              <CountUp value={3} />
            </div>
            <div className="m-d">{t("总敞口")} $42,180</div>
          </div>
          <div className="panel metric" data-rise data-order={2}>
            <div className="m-k">
              <span className="ic ico-amber">
                <svg width="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
                </svg>
              </span>
              {t("Risk Status · 风险")}
            </div>
            <div className="m-v" style={{ color: "var(--success)", fontSize: 22 }}>
              Normal
            </div>
            <div className="m-d">{t("全部正常")}</div>
          </div>
        </div>

        <div className="toolbar" data-rise data-order={3}>
          <div className="search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4-4" />
            </svg>
            <input placeholder={t("搜索 Bot…")} value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="chips">
            {STATUS_FILTERS.map((s) => (
              <span
                key={s}
                className={`chip ${filter === s ? "on" : ""}`}
                role="button"
                onClick={() => setFilter(s)}
              >
                {t(s)}
              </span>
            ))}
          </div>
        </div>

        <div className="panel card" data-rise data-order={4}>
          <table className="tbl">
            <thead>
              <tr>
                <th>Bot</th>
                <th>{t("模式")}</th>
                <th>{t("策略")}</th>
                <th>{t("交易所")}</th>
                <th>{t("状态")}</th>
                <th className="mono">{t("今日收益")}</th>
                <th>{t("持仓")}</th>
                <th style={{ textAlign: "right" }}>{t("操作")}</th>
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
            {t("每个 Bot 独立容器与配置，由平台统一编排。切换实盘需完成 Dry-run、通过风控检查并确认风险声明。紧急停止按钮在 Bot 详情页固定展示。")}
          </p>
        </div>
      </div>
    </>
  );
}
