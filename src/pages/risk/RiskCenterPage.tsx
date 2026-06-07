import { useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { Meter } from "@/components/Meter";
import { FG } from "@/components/Field";
import { Switch } from "@/components/Switch";
import "@/pages/risk/risk.css";

/** 风控规则行（当前 / 限额）。 */
interface RuleRow {
  label: string;
  width: string;
  color: string;
  value: string;
  valueColor?: string;
}

const RULES: RuleRow[] = [
  { label: "Daily Loss Limit", width: "40%", color: "var(--success)", value: "1.2% / 3%" },
  { label: "Max Drawdown", width: "62%", color: "var(--warn)", value: "6.2% / 10%" },
  { label: "Max Position Size", width: "82%", color: "var(--warn)", value: "4.1% / 5%" },
  { label: "Max Leverage", width: "33%", color: "var(--success)", value: "1x / 3x" },
  { label: "Cooldown (连亏)", width: "33%", color: "var(--success)", value: "1 / 3" },
  { label: "News Risk Filter", width: "100%", color: "var(--success)", value: "开启", valueColor: "var(--success)" },
  { label: "Volatility Filter", width: "100%", color: "var(--success)", value: "开启", valueColor: "var(--success)" },
  { label: "Liquidity Filter", width: "100%", color: "var(--success)", value: "开启", valueColor: "var(--success)" },
];

/** 触发记录事件。 */
interface RiskEvent {
  dot: string;
  title: string;
  desc: string;
  time: string;
}

const EVENTS: RiskEvent[] = [
  { dot: "var(--warn)", title: "波动率过滤触发", desc: "SOL/USDT 波动异常，仓位下调 50%", time: "08:15" },
  { dot: "var(--danger)", title: "信号被拒绝", desc: "DOGE/USDT 置信度 44% < 阈值", time: "08:50" },
  { dot: "var(--warn)", title: "单币种敞口预警", desc: "BTC 敞口达 4.1% / 5%", time: "09:30" },
  { dot: "var(--success)", title: "订单风控通过", desc: "BTC/USDT 入场已批准", time: "10:28" },
  { dot: "var(--blue)", title: "每日风控扫描完成", desc: "未发现高风险项", time: "10:00" },
];

/** 风控分层概览卡。 */
interface RiskLevelCard {
  ico: string;
  icon: ReactNode;
  title: string;
  sub: string;
  badge: "run" | "warn";
  badgeLabel: string;
}

const LEVELS: RiskLevelCard[] = [
  {
    ico: "ico-green",
    icon: (
      <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
        <circle cx="12" cy="12" r="9" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
    title: "账户级风险",
    sub: "权益、回撤、总敞口",
    badge: "run",
    badgeLabel: "正常",
  },
  {
    ico: "ico-green",
    icon: (
      <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
        <rect x="4" y="8" width="16" height="12" rx="2" />
        <path d="M9 8V5a3 3 0 0 1 6 0v3" />
      </svg>
    ),
    title: "Bot 级风险",
    sub: "3 个 Bot 全部正常",
    badge: "run",
    badgeLabel: "正常",
  },
  {
    ico: "ico-amber",
    icon: (
      <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
        <path d="M3 17l5-6 4 4 7-9" />
      </svg>
    ),
    title: "策略级风险",
    sub: "Donchian 接近回撤阈值",
    badge: "warn",
    badgeLabel: "关注",
  },
  {
    ico: "ico-amber",
    icon: (
      <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
        <path d="M4 7h16M4 12h16M4 17h10" />
      </svg>
    ),
    title: "持仓级风险",
    sub: "单币种敞口偏高",
    badge: "warn",
    badgeLabel: "关注",
  },
  {
    ico: "ico-green",
    icon: (
      <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
        <path d="M4 7h16M4 12h16M4 17h10" />
      </svg>
    ),
    title: "订单级风险",
    sub: "单笔规模、滑点检查",
    badge: "run",
    badgeLabel: "正常",
  },
  {
    ico: "ico-brand",
    icon: (
      <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      </svg>
    ),
    title: "AI 信号级风险",
    sub: "置信度过滤、新闻风险",
    badge: "run",
    badgeLabel: "正常",
  },
];

/** 编辑规则弹窗内容。 */
function EditRulesContent() {
  const t = useT();
  return (
    <>
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <FG label={t("每日亏损上限 %")}>
          <input defaultValue="3" />
        </FG>
        <FG label={t("最大回撤 %")}>
          <input defaultValue="10" />
        </FG>
        <FG label={t("单笔最大仓位 %")}>
          <input defaultValue="5" />
        </FG>
        <FG label={t("最大杠杆")}>
          <input defaultValue="3" />
        </FG>
        <FG label={t("连亏冷却次数")}>
          <input defaultValue="3" />
        </FG>
        <FG label={t("冷却时长 (h)")}>
          <input defaultValue="6" />
        </FG>
      </div>
      <div className="set-row" style={{ padding: "12px 0" }}>
        <div className="sr-main">
          <div className="sr-t">{t("新闻风险过滤")}</div>
        </div>
        <Switch defaultOn />
      </div>
      <div className="set-row" style={{ padding: "12px 0" }}>
        <div className="sr-main">
          <div className="sr-t">{t("波动率过滤")}</div>
        </div>
        <Switch defaultOn />
      </div>
      <div className="set-row" style={{ padding: "12px 0" }}>
        <div className="sr-main">
          <div className="sr-t">{t("流动性过滤")}</div>
        </div>
        <Switch defaultOn />
      </div>
    </>
  );
}

function TopbarActions({ onEdit }: { onEdit: () => void }) {
  const t = useT();
  return (
    <>
      <span className="mode-pill mode-dry">
        <span className="dot" />
        <span>{t("Dry-run 模拟盘")}</span>
      </span>
      <button className="btn btn-ghost btn-sm" onClick={onEdit}>
        {t("编辑规则")}
      </button>
    </>
  );
}

export function RiskCenterPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();

  const openEditRules = () => {
    ui.modal({
      title: t("编辑风控规则"),
      subtitle: t("调整后对全部 Bot 即时生效"),
      tone: "warn",
      size: "lg",
      content: <EditRulesContent />,
      buttons: [
        { label: t("取消") },
        {
          label: t("保存规则"),
          primary: true,
          onClick: () => {
            ui.toast(t("风控规则已更新 · 已下发全部 Bot"), "ok");
          },
        },
      ],
    });
  };

  return (
    <>
      <Topbar
        title={t("Risk Center 风控中心")}
        subtitle={t("将风险约束置于收益追求之前 · 多层风控拦截")}
        right={<TopbarActions onEdit={openEditRules} />}
      />
      <div className="content pg-risk" ref={contentRef}>
        {/* overview */}
        <div
          className="panel panel-pad"
          data-rise
          data-order={0}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 22,
            marginBottom: 18,
            borderColor: "rgba(34,197,94,.28)",
            background: "linear-gradient(180deg,rgba(34,197,94,.06),rgba(var(--tint),.6))",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 13 }}>
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 13,
                background: "rgba(34,197,94,.14)",
                display: "grid",
                placeItems: "center",
                color: "var(--success)",
              }}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8}>
                <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 12, color: "var(--text-mut)", textTransform: "uppercase", letterSpacing: ".06em" }}>
                {t("Overall Risk · 总体风险")}
              </div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 19 }}>
                {t("系统正常 · Normal")}{" "}
                <span className="badge badge-run" style={{ marginLeft: 8 }}>
                  <span className="dot" />
                  {t("0 待处理告警")}
                </span>
              </div>
            </div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 30 }}>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-mut)" }}>{t("今日亏损")}</div>
              <div className="mono" style={{ fontWeight: 700, marginTop: 3 }}>
                1.2% <span className="muted">/ 3%</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-mut)" }}>{t("账户回撤")}</div>
              <div className="mono" style={{ fontWeight: 700, marginTop: 3 }}>
                6.2% <span className="muted">/ 10%</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-mut)" }}>{t("总敞口")}</div>
              <div className="mono" style={{ fontWeight: 700, marginTop: 3 }}>
                17% <span className="muted">/ 60%</span>
              </div>
            </div>
          </div>
        </div>

        {/* risk levels */}
        <div className="grid g-3" style={{ marginBottom: 18 }} data-rise data-order={1}>
          {LEVELS.map((lv) => (
            <div className="risk-level" key={lv.title}>
              <span className={`rl-ic ${lv.ico}`}>{lv.icon}</span>
              <div style={{ flex: 1 }}>
                <div className="rl-t">{t(lv.title)}</div>
                <div className="rl-s">{t(lv.sub)}</div>
              </div>
              <span className={`badge badge-${lv.badge}`} style={{ height: 22 }}>
                <span className="dot" />
                {t(lv.badgeLabel)}
              </span>
            </div>
          ))}
        </div>

        {/* rules + events */}
        <div className="grid" style={{ gridTemplateColumns: "1.4fr 1fr" }}>
          <div className="panel card" data-rise data-order={2}>
            <div className="card-head">
              <h3>{t("Risk Rules · 风控规则")}</h3>
              <span className="tiny muted">{t("当前 / 限额")}</span>
            </div>
            {RULES.map((r) => (
              <div className="risk-row" key={r.label}>
                <span className="rl">{r.label}</span>
                <Meter width={r.width} color={r.color} />
                <span className="rv" style={r.valueColor ? { color: r.valueColor } : undefined}>
                  {t(r.value)}
                </span>
              </div>
            ))}
          </div>

          <div className="panel card" data-rise data-order={2}>
            <div className="card-head">
              <h3>{t("Risk Events · 触发记录")}</h3>
              <Link className="tiny" style={{ color: "var(--brand)" }} to="/notifications">
                {t("全部 →")}
              </Link>
            </div>
            {EVENTS.map((ev) => (
              <div className="ev" key={ev.title}>
                <span className="ev-dot" style={{ background: ev.dot }} />
                <div style={{ flex: 1 }}>
                  <div className="ev-t">{t(ev.title)}</div>
                  <div className="ev-d">{t(ev.desc)}</div>
                </div>
                <span className="ev-time">{ev.time}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="risk-strip" style={{ marginTop: 22 }} data-rise data-order={3}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
          <p className="risk-note">
            {t("高风险告警始终静态可见，不依赖动画呈现。所有下单与切换实盘前必须经过风控服务评估；触发硬性限额将自动拦截订单或停止策略。")}
          </p>
        </div>
      </div>
    </>
  );
}
