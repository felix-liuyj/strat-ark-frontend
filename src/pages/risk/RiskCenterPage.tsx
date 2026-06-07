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

function ArrowRightIcon() {
  return (
    <svg className="inline-svg-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

/** 风控规则行（当前 / 限额）。 */
interface RuleRow {
  label: string;
  width: string;
  color: string;
  value: string;
  valueColor?: string;
}

const RULES: RuleRow[] = [
  { label: "risk.ruleDailyLoss", width: "40%", color: "var(--success)", value: "1.2% / 3%" },
  { label: "risk.ruleMaxDrawdown", width: "62%", color: "var(--warn)", value: "6.2% / 10%" },
  { label: "risk.ruleMaxPosition", width: "82%", color: "var(--warn)", value: "4.1% / 5%" },
  { label: "risk.ruleMaxLeverage", width: "33%", color: "var(--success)", value: "1x / 3x" },
  { label: "risk.ruleCooldown", width: "33%", color: "var(--success)", value: "1 / 3" },
  { label: "risk.ruleNews", width: "100%", color: "var(--success)", value: "risk.ruleOn", valueColor: "var(--success)" },
  { label: "risk.ruleVolatility", width: "100%", color: "var(--success)", value: "risk.ruleOn", valueColor: "var(--success)" },
  { label: "risk.ruleLiquidity", width: "100%", color: "var(--success)", value: "risk.ruleOn", valueColor: "var(--success)" },
];

/** 触发记录事件。 */
interface RiskEvent {
  dot: string;
  title: string;
  desc: string;
  time: string;
}

const EVENTS: RiskEvent[] = [
  { dot: "var(--warn)", title: "risk.evVolatility", desc: "risk.evVolatilityDesc", time: "08:15" },
  { dot: "var(--danger)", title: "risk.evRejected", desc: "risk.evRejectedDesc", time: "08:50" },
  { dot: "var(--warn)", title: "risk.evExposure", desc: "risk.evExposureDesc", time: "09:30" },
  { dot: "var(--success)", title: "risk.evApproved", desc: "risk.evApprovedDesc", time: "10:28" },
  { dot: "var(--blue)", title: "risk.evScan", desc: "risk.evScanDesc", time: "10:00" },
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
    title: "risk.levelAccount",
    sub: "risk.levelAccountSub",
    badge: "run",
    badgeLabel: "status.normal",
  },
  {
    ico: "ico-green",
    icon: (
      <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
        <rect x="4" y="8" width="16" height="12" rx="2" />
        <path d="M9 8V5a3 3 0 0 1 6 0v3" />
      </svg>
    ),
    title: "risk.levelBot",
    sub: "risk.levelBotSub",
    badge: "run",
    badgeLabel: "status.normal",
  },
  {
    ico: "ico-amber",
    icon: (
      <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
        <path d="M3 17l5-6 4 4 7-9" />
      </svg>
    ),
    title: "risk.levelStrategy",
    sub: "risk.levelStrategySub",
    badge: "warn",
    badgeLabel: "status.watch",
  },
  {
    ico: "ico-amber",
    icon: (
      <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
        <path d="M4 7h16M4 12h16M4 17h10" />
      </svg>
    ),
    title: "risk.levelPosition",
    sub: "risk.levelPositionSub",
    badge: "warn",
    badgeLabel: "status.watch",
  },
  {
    ico: "ico-green",
    icon: (
      <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
        <path d="M4 7h16M4 12h16M4 17h10" />
      </svg>
    ),
    title: "risk.levelOrder",
    sub: "risk.levelOrderSub",
    badge: "run",
    badgeLabel: "status.normal",
  },
  {
    ico: "ico-brand",
    icon: (
      <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
      </svg>
    ),
    title: "risk.levelSignal",
    sub: "risk.levelSignalSub",
    badge: "run",
    badgeLabel: "status.normal",
  },
];

/** 编辑规则弹窗内容。 */
function EditRulesContent() {
  const t = useT();
  return (
    <>
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <FG label={t("risk.dailyLossCap")}>
          <input defaultValue="3" />
        </FG>
        <FG label={t("risk.maxDrawdown")}>
          <input defaultValue="10" />
        </FG>
        <FG label={t("risk.maxPosition")}>
          <input defaultValue="5" />
        </FG>
        <FG label={t("risk.maxLeverage")}>
          <input defaultValue="3" />
        </FG>
        <FG label={t("risk.cooldownCount")}>
          <input defaultValue="3" />
        </FG>
        <FG label={t("risk.cooldownHours")}>
          <input defaultValue="6" />
        </FG>
      </div>
      <div className="set-row" style={{ padding: "12px 0" }}>
        <div className="sr-main">
          <div className="sr-t">{t("risk.newsFilter")}</div>
        </div>
        <Switch defaultOn />
      </div>
      <div className="set-row" style={{ padding: "12px 0" }}>
        <div className="sr-main">
          <div className="sr-t">{t("risk.volatilityFilter")}</div>
        </div>
        <Switch defaultOn />
      </div>
      <div className="set-row" style={{ padding: "12px 0" }}>
        <div className="sr-main">
          <div className="sr-t">{t("risk.liquidityFilter")}</div>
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
        <span>{t("risk.modeDry")}</span>
      </span>
      <button className="btn btn-ghost btn-sm" onClick={onEdit}>
        {t("risk.editRules")}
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
      title: t("risk.editTitle"),
      subtitle: t("risk.editSubtitle"),
      tone: "warn",
      size: "lg",
      content: <EditRulesContent />,
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("risk.saveRules"),
          primary: true,
          onClick: () => {
            ui.toast(t("risk.savedToast"), "ok");
          },
        },
      ],
    });
  };

  return (
    <>
      <Topbar
        title={t("risk.title")}
        subtitle={t("risk.subtitle")}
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
                {t("risk.overall")}
              </div>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 19 }}>
                {t("risk.systemNormal")}{" "}
                <span className="badge badge-run" style={{ marginLeft: 8 }}>
                  <span className="dot" />
                  {t("risk.pendingAlerts")}
                </span>
              </div>
            </div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 30 }}>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-mut)" }}>{t("risk.todayLoss")}</div>
              <div className="mono" style={{ fontWeight: 700, marginTop: 3 }}>
                1.2% <span className="muted">/ 3%</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-mut)" }}>{t("risk.accountDrawdown")}</div>
              <div className="mono" style={{ fontWeight: 700, marginTop: 3 }}>
                6.2% <span className="muted">/ 10%</span>
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "var(--text-mut)" }}>{t("risk.totalExposure")}</div>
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
              <h3>{t("risk.rules")}</h3>
              <span className="tiny muted">{t("risk.currentLimit")}</span>
            </div>
            {RULES.map((r) => (
              <div className="risk-row" key={r.label}>
                <span className="rl">{t(r.label)}</span>
                <Meter width={r.width} color={r.color} />
                <span className="rv" style={r.valueColor ? { color: r.valueColor } : undefined}>
                  {t(r.value)}
                </span>
              </div>
            ))}
          </div>

          <div className="panel card" data-rise data-order={2}>
            <div className="card-head">
              <h3>{t("risk.events")}</h3>
              <Link className="tiny" style={{ color: "var(--brand)", display: "inline-flex", alignItems: "center", gap: 5 }} to="/notifications">
                {t("common.viewAll")}
                <ArrowRightIcon />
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
          <p className="risk-note">{t("risk.note")}</p>
        </div>
      </div>
    </>
  );
}
