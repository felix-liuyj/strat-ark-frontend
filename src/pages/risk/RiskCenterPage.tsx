import { useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { Meter } from "@/components/Meter";
import { FG } from "@/components/Field";
import { Switch } from "@/components/Switch";
import {
  bulkUpdateRiskRules,
  getRiskOverview,
  listRiskEvents,
  listRiskLevels,
  listRiskRules,
  updateRiskRule,
} from "@/api/risk";
import type {
  RiskEvent,
  RiskLevelCard,
  RiskMetric,
  RiskOverview,
  RiskRule,
  RiskRuleScope,
  RiskRuleType,
  RiskRulesBulkPayload,
} from "@/types/risk";
import "@/pages/risk/risk.css";

function ArrowRightIcon() {
  return (
    <svg className="inline-svg-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </svg>
  );
}

/* ---- 分层卡：scope → 图标 + 行内信息块，与设计稿同序 ---- */
const SCOPE_ICON: Record<RiskRuleScope, ReactNode> = {
  account: (
    <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  bot: (
    <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
      <rect x="4" y="8" width="16" height="12" rx="2" />
      <path d="M9 8V5a3 3 0 0 1 6 0v3" />
    </svg>
  ),
  strategy: (
    <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
      <path d="M3 17l5-6 4 4 7-9" />
    </svg>
  ),
  symbol: (
    <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
      <path d="M4 7h16M4 12h16M4 17h10" />
    </svg>
  ),
  order: (
    <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
      <path d="M4 7h16M4 12h16M4 17h10" />
    </svg>
  ),
  signal: (
    <svg width="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
  ),
};

/** 分层卡 status → 图标底色类。run=绿，warn=琥珀。 */
function levelIconClass(status: string): string {
  return status === "warn" ? "ico-amber" : "ico-green";
}

/** 事件 level → 圆点颜色 token。 */
const EVENT_DOT: Record<string, string> = {
  warn: "var(--warn)",
  danger: "var(--danger)",
  success: "var(--success)",
  info: "var(--blue)",
};

/** 后端文案字段兼容渲染：i18n key 形态（域.键）过 t()，自由文本（真实落库事件等）原样显示。 */
const I18N_KEY_RE = /^[a-z][a-zA-Z0-9]*(\.[a-zA-Z0-9]+)+$/;
function tField(t: (key: string) => string, value: string): string {
  return I18N_KEY_RE.test(value) ? t(value) : value;
}

/** 总览 overallStatus token → 展示文案 key。 */
const OVERALL_STATUS_KEY: Record<string, string> = {
  normal: "risk.systemNormal",
  warning: "risk.statusWarning",
  critical: "risk.statusCritical",
};

/** 规则占比颜色：>=80% 危险红，>=60% 警示琥珀，否则正常绿。 */
function ratioColor(ratio: number): string {
  if (ratio >= 0.8) return "var(--danger)";
  if (ratio >= 0.6) return "var(--warn)";
  return "var(--success)";
}

/** 由 current / limit 推导进度条宽度（0..100%），缺值回退满格。 */
function meterMetrics(rule: RiskRule): { width: string; color: string } {
  if (rule.currentValue == null || rule.limitValue == null || rule.limitValue <= 0) {
    return { width: "100%", color: "var(--success)" };
  }
  const ratio = Math.min(rule.currentValue / rule.limitValue, 1);
  return { width: `${Math.round(ratio * 100)}%`, color: ratioColor(ratio) };
}

/** 规则展示值：开关型规则显示开/关，阈值型显示「当前 / 限额 单位」。 */
const TOGGLE_RULES: RiskRuleType[] = ["news_filter", "volatility_filter", "liquidity_filter"];

function ruleValueLabel(rule: RiskRule, t: (key: string) => string): { text: string; color?: string } {
  if (TOGGLE_RULES.includes(rule.ruleType)) {
    return rule.enabled
      ? { text: t("risk.ruleOn"), color: "var(--success)" }
      : { text: t("risk.ruleOff"), color: "var(--text-mut)" };
  }
  const unit = rule.unit ?? "";
  const current = rule.currentValue ?? 0;
  const limit = rule.limitValue ?? 0;
  return { text: `${current}${unit} / ${limit}${unit}` };
}

/** ISO 时间 → HH:MM；解析失败回退原串。 */
function eventTime(occurredAt: string): string {
  const date = new Date(occurredAt);
  if (Number.isNaN(date.getTime())) return occurredAt;
  return date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", hour12: false });
}

/** 把扁平规则集合映射为 bulk 表单初值；缺失项给安全默认。 */
function rulesToBulk(rules: RiskRule[]): RiskRulesBulkPayload {
  const byType = new Map<RiskRuleType, RiskRule>(rules.map((r) => [r.ruleType, r]));
  const limitOf = (type: RiskRuleType, fallback: number): number => byType.get(type)?.limitValue ?? fallback;
  const enabledOf = (type: RiskRuleType): boolean => byType.get(type)?.enabled ?? true;
  return {
    dailyLossLimit: limitOf("daily_loss_limit", 3),
    maxDrawdown: limitOf("max_drawdown", 10),
    maxPositionSize: limitOf("max_position_size", 5),
    maxLeverage: limitOf("max_leverage", 3),
    cooldownCount: byType.get("cooldown")?.limitValue ?? 3,
    cooldownHours: byType.get("cooldown")?.currentValue ?? 6,
    newsFilter: enabledOf("news_filter"),
    volatilityFilter: enabledOf("volatility_filter"),
    liquidityFilter: enabledOf("liquidity_filter"),
  };
}

/** 编辑规则弹窗内容：受控收集为 bulk 表单。 */
function EditRulesContent({ value, onChange }: { value: RiskRulesBulkPayload; onChange: (next: RiskRulesBulkPayload) => void }) {
  const t = useT();
  const num = (key: keyof RiskRulesBulkPayload, raw: string) => onChange({ ...value, [key]: Number(raw) });
  const bool = (key: keyof RiskRulesBulkPayload) => (checked: boolean) => onChange({ ...value, [key]: checked });
  return (
    <>
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <FG label={t("risk.dailyLossCap")}>
          <input value={value.dailyLossLimit} onChange={(e) => num("dailyLossLimit", e.target.value)} />
        </FG>
        <FG label={t("risk.maxDrawdown")}>
          <input value={value.maxDrawdown} onChange={(e) => num("maxDrawdown", e.target.value)} />
        </FG>
        <FG label={t("risk.maxPosition")}>
          <input value={value.maxPositionSize} onChange={(e) => num("maxPositionSize", e.target.value)} />
        </FG>
        <FG label={t("risk.maxLeverage")}>
          <input value={value.maxLeverage} onChange={(e) => num("maxLeverage", e.target.value)} />
        </FG>
        <FG label={t("risk.cooldownCount")}>
          <input value={value.cooldownCount} onChange={(e) => num("cooldownCount", e.target.value)} />
        </FG>
        <FG label={t("risk.cooldownHours")}>
          <input value={value.cooldownHours} onChange={(e) => num("cooldownHours", e.target.value)} />
        </FG>
      </div>
      <div className="set-row" style={{ padding: "12px 0" }}>
        <div className="sr-main">
          <div className="sr-t">{t("risk.newsFilter")}</div>
        </div>
        <Switch checked={value.newsFilter} onChange={bool("newsFilter")} />
      </div>
      <div className="set-row" style={{ padding: "12px 0" }}>
        <div className="sr-main">
          <div className="sr-t">{t("risk.volatilityFilter")}</div>
        </div>
        <Switch checked={value.volatilityFilter} onChange={bool("volatilityFilter")} />
      </div>
      <div className="set-row" style={{ padding: "12px 0" }}>
        <div className="sr-main">
          <div className="sr-t">{t("risk.liquidityFilter")}</div>
        </div>
        <Switch checked={value.liquidityFilter} onChange={bool("liquidityFilter")} />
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

/* ---- 总览卡 ---- */
function OverviewMetric({ metric }: { metric: RiskMetric }) {
  const t = useT();
  const unit = metric.unit ?? "";
  return (
    <div>
      <div style={{ fontSize: 11, color: "var(--text-mut)" }}>{tField(t, metric.label)}</div>
      <div className="mono" style={{ fontWeight: 700, marginTop: 3 }}>
        {metric.current}{unit} <span className="muted">/ {metric.limit}{unit}</span>
      </div>
    </div>
  );
}

function OverviewCard({ overview }: { overview: RiskOverview }) {
  const t = useT();
  return (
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
            {t(OVERALL_STATUS_KEY[overview.overallStatus] ?? "risk.systemNormal")}{" "}
            <span className="badge badge-run" style={{ marginLeft: 8 }}>
              <span className="dot" />
              {overview.pendingAlerts} {t("risk.pendingAlertsLabel")}
            </span>
          </div>
        </div>
      </div>
      <div style={{ marginLeft: "auto", display: "flex", gap: 30 }}>
        {overview.metrics.map((metric) => (
          <OverviewMetric key={metric.key} metric={metric} />
        ))}
      </div>
    </div>
  );
}

/* ---- 分层九宫格 ---- */
function LevelsGrid({ levels }: { levels: RiskLevelCard[] }) {
  const t = useT();
  return (
    <div className="grid g-3" style={{ marginBottom: 18 }} data-rise data-order={1}>
      {levels.map((lv) => (
        <div className="risk-level" key={lv.scope}>
          <span className={`rl-ic ${levelIconClass(lv.status)}`}>{SCOPE_ICON[lv.scope]}</span>
          <div style={{ flex: 1 }}>
            <div className="rl-t">{tField(t, lv.title)}</div>
            <div className="rl-s">{tField(t, lv.subtitle)}</div>
          </div>
          <span className={`badge badge-${lv.status === "warn" ? "warn" : "run"}`} style={{ height: 22 }}>
            <span className="dot" />
            {tField(t, lv.statusLabel)}
          </span>
        </div>
      ))}
    </div>
  );
}

/* ---- 规则行：开关绑定 updateRiskRule ---- */
function RuleRow({ rule, onToggle }: { rule: RiskRule; onToggle: (rule: RiskRule, enabled: boolean) => void }) {
  const t = useT();
  const meter = meterMetrics(rule);
  const value = ruleValueLabel(rule, t);
  const label = tField(t, rule.label);
  return (
    <div className="risk-row">
      <span className="rl">{label}</span>
      {TOGGLE_RULES.includes(rule.ruleType) ? (
        <Switch checked={rule.enabled} aria-label={label} onChange={(checked) => onToggle(rule, checked)} />
      ) : (
        <Meter width={meter.width} color={meter.color} />
      )}
      <span className="rv" style={value.color ? { color: value.color } : undefined}>
        {value.text}
      </span>
    </div>
  );
}

/* ---- 事件行 ---- */
function EventRow({ event }: { event: RiskEvent }) {
  const t = useT();
  return (
    <div className="ev">
      <span className="ev-dot" style={{ background: EVENT_DOT[event.level] ?? "var(--blue)" }} />
      <div style={{ flex: 1 }}>
        <div className="ev-t">{tField(t, event.title)}</div>
        <div className="ev-d">{tField(t, event.description)}</div>
      </div>
      <span className="ev-time">{eventTime(event.occurredAt)}</span>
    </div>
  );
}

/** 区块状态壳：loading / error / empty 统一兜底，有数据时渲染 children。 */
function SectionState<T>({
  state,
  isEmpty,
  children,
}: {
  state: { data: T | null; loading: boolean; error: string | null };
  isEmpty: (data: T) => boolean;
  children: (data: T) => ReactNode;
}) {
  const t = useT();
  if (state.loading) return <div className="tiny muted" style={{ padding: "12px 0" }}>{t("common.loading")}</div>;
  if (state.error) return <div className="tiny neg" style={{ padding: "12px 0" }}>{state.error}</div>;
  if (!state.data || isEmpty(state.data)) return <div className="tiny muted" style={{ padding: "12px 0" }}>{t("common.empty")}</div>;
  return <>{children(state.data)}</>;
}

export function RiskCenterPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const ui = useUI();
  const t = useT();

  const overviewState = useApi<RiskOverview>(() => getRiskOverview(), []);
  const levelsState = useApi<RiskLevelCard[]>(() => listRiskLevels(), []);
  const rulesState = useApi<RiskRule[]>(() => listRiskRules(), []);
  const eventsState = useApi<RiskEvent[]>(() => listRiskEvents(), []);

  // 弹窗按钮闭包在打开时固化，用 ref 取编辑器内最新表单值。
  const bulkFormRef = useRef<RiskRulesBulkPayload | null>(null);

  /** 单条开关：调用 updateRiskRule，成功重拉规则，失败 toast。 */
  const toggleRule = async (rule: RiskRule, enabled: boolean) => {
    try {
      await updateRiskRule(rule.id, { enabled });
      rulesState.refetch();
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : String(err), "danger");
    }
  };

  /** 保存 bulk 表单：成功重拉规则 + 总览 + 分层，失败 toast。 */
  const saveBulk = async () => {
    const payload = bulkFormRef.current;
    if (!payload) return;
    try {
      await bulkUpdateRiskRules(payload);
      rulesState.refetch();
      overviewState.refetch();
      levelsState.refetch();
      ui.toast(t("risk.savedToast"), "ok");
    } catch (err) {
      ui.toast(err instanceof Error ? err.message : String(err), "danger");
    }
  };

  const openEditRules = () => {
    const form = rulesToBulk(rulesState.data ?? []);
    bulkFormRef.current = form;
    ui.modal({
      title: t("risk.editTitle"),
      subtitle: t("risk.editSubtitle"),
      tone: "warn",
      size: "lg",
      content: <BulkEditor initial={form} onChange={(next) => (bulkFormRef.current = next)} />,
      buttons: [
        { label: t("common.cancel") },
        {
          label: t("risk.saveRules"),
          primary: true,
          onClick: () => {
            void saveBulk();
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
        <SectionState state={overviewState} isEmpty={() => false}>
          {(overview) => <OverviewCard overview={overview} />}
        </SectionState>

        {/* risk levels */}
        <SectionState state={levelsState} isEmpty={(rows) => rows.length === 0}>
          {(rows) => <LevelsGrid levels={rows} />}
        </SectionState>

        {/* rules + events */}
        <div className="grid" style={{ gridTemplateColumns: "1.4fr 1fr" }}>
          <div className="panel card" data-rise data-order={2}>
            <div className="card-head">
              <h3>{t("risk.rules")}</h3>
              <span className="tiny muted">{t("risk.currentLimit")}</span>
            </div>
            <SectionState state={rulesState} isEmpty={(rows) => rows.length === 0}>
              {(rows) => (
                <>
                  {rows.map((rule) => (
                    <RuleRow key={rule.id} rule={rule} onToggle={toggleRule} />
                  ))}
                </>
              )}
            </SectionState>
          </div>

          <div className="panel card" data-rise data-order={2}>
            <div className="card-head">
              <h3>{t("risk.events")}</h3>
              <Link className="tiny" style={{ color: "var(--brand)", display: "inline-flex", alignItems: "center", gap: 5 }} to="/notifications">
                {t("common.viewAll")}
                <ArrowRightIcon />
              </Link>
            </div>
            <SectionState state={eventsState} isEmpty={(rows) => rows.length === 0}>
              {(rows) => (
                <>
                  {rows.map((event) => (
                    <EventRow key={event.id} event={event} />
                  ))}
                </>
              )}
            </SectionState>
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

/** 弹窗内编辑器：自持状态副本，逐次回传父级 ref。挂载时同步父级初值。 */
function BulkEditor({ initial, onChange }: { initial: RiskRulesBulkPayload; onChange: (next: RiskRulesBulkPayload) => void }) {
  const [value, setValue] = useState<RiskRulesBulkPayload>(initial);
  const update = (next: RiskRulesBulkPayload) => {
    setValue(next);
    onChange(next);
  };
  return <EditRulesContent value={value} onChange={update} />;
}
