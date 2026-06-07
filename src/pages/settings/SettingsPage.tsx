import { useRef, useState } from "react";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { Badge } from "@/components/Badge";
import { Meter } from "@/components/Meter";
import { Seg } from "@/components/Seg";
import { Switch } from "@/components/Switch";
import { SelectField, TextField } from "@/components/Field";
import { Ptabs } from "@/components/Ptabs";
import type { PtabItem } from "@/components/Ptabs";
import "@/pages/settings/settings.css";

/** 品牌强调色选择（对应设计稿 .sw-list / .sw-opt，点击切换唯一 .on）。 */
function AccentSwatches() {
  const colors = ["#5EEAD4", "#3B82F6", "#22C55E", "#A78BFA"];
  const [active, setActive] = useState(0);
  return (
    <div className="sw-list">
      {colors.map((c, i) => (
        <span
          key={c}
          className={`sw-opt ${i === active ? "on" : ""}`}
          style={{ background: c }}
          onClick={() => setActive(i)}
        />
      ))}
    </div>
  );
}

/** 顶栏「保存更改」按钮（data-toast="设置已保存"）。 */
function SaveButton() {
  const ui = useUI();
  const t = useT();
  return (
    <button className="btn btn-primary btn-sm" onClick={() => ui.toast(t("settings.savedToast"), "ok")}>
      {t("common.saveChanges")}
    </button>
  );
}

function GeneralPanel() {
  const t = useT();
  return (
    <>
      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("settings.preferences")}</h3>
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <SelectField label={t("settings.uiLanguage")} options={[t("settings.langZh"), "English"]} />
          <SelectField label={t("settings.timezone")} options={[t("settings.tzBeijing"), "UTC+0 London", "UTC-5 New York"]} />
          <SelectField label={t("settings.defaultExchange")} options={["Binance Futures", "Bybit Spot"]} />
          <SelectField label={t("settings.quoteCurrency")} options={["USDT", "USD", "USDC"]} />
        </div>
      </div>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("settings.behavior")}</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("settings.confirmLive")}</div>
            <div className="sr-d">{t("settings.confirmLiveDesc")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("settings.defaultDryRun")}</div>
            <div className="sr-d">{t("settings.defaultDryRunDesc")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("settings.showRiskBanner")}</div>
            <div className="sr-d">{t("settings.showRiskBannerDesc")}</div>
          </div>
          <Switch defaultOn />
        </div>
      </div>
    </>
  );
}

function LlmPanel() {
  const ui = useUI();
  const t = useT();
  return (
    <>
      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("settings.modelGateway")}</h3>
          <Badge variant="run" height={24}>
            {t("status.connected")}
          </Badge>
        </div>
        <p className="tiny muted" style={{ marginBottom: 16 }}>
          {t("settings.gatewayDesc")}
        </p>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <SelectField label={t("settings.provider")} options={["Anthropic", "OpenAI", t("settings.localSelfHosted")]} />
          <SelectField label={t("settings.analysisModel")} options={[t("settings.claudeSonnetRec"), "claude-opus", "gpt-4o"]} />
          <TextField label={t("settings.temperature")} value="0.3" />
          <TextField label={t("settings.maxTokens")} value="4096" />
          <TextField label={t("settings.apiEndpoint")} value="https://api.anthropic.com" />
          <TextField password label={t("settings.apiKey")} value="" />
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => ui.toast(t("settings.gatewayOkToast"), "ok")}
          >
            {t("common.testConnection")}
          </button>
        </div>
      </div>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("settings.usage")}</h3>
        </div>
        <div className="risk-row">
          <span className="rl">{t("settings.tokensUsed")}</span>
          <Meter width="48%" color="var(--brand)" />
          <span className="rv">4.8M / 10M</span>
        </div>
        <div className="risk-row">
          <span className="rl">{t("settings.analyses")}</span>
          <Meter width="62%" color="var(--blue)" />
          <span className="rv">186 / 300</span>
        </div>
      </div>
    </>
  );
}

function PromptPanel() {
  const t = useT();
  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("settings.promptTemplates")}</h3>
        <button className="btn btn-ghost btn-sm">{t("settings.newTemplate")}</button>
      </div>
      <div className="list-item" style={{ marginBottom: 10 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{t("settings.tplFull")}</div>
          <div className="tiny muted">{t("settings.tplFullDesc")}</div>
        </div>
        <Badge variant="run" height={22}>
          {t("settings.tplEnabled")}
        </Badge>
      </div>
      <div className="list-item" style={{ marginBottom: 10 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{t("settings.tplTechnical")}</div>
          <div className="tiny muted">{t("settings.tplTechnicalDesc")}</div>
        </div>
        <Badge variant="neutral" height={22}>
          {t("settings.tplBackup")}
        </Badge>
      </div>
      <div className="list-item" style={{ marginBottom: 10 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{t("settings.tplBacktest")}</div>
          <div className="tiny muted">{t("settings.tplBacktestDesc")}</div>
        </div>
        <Badge variant="neutral" height={22}>
          {t("settings.tplBackup")}
        </Badge>
      </div>
      <div className="list-item">
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{t("settings.tplRisk")}</div>
          <div className="tiny muted">{t("settings.tplRiskDesc")}</div>
        </div>
        <Badge variant="neutral" height={22}>
          {t("settings.tplBackup")}
        </Badge>
      </div>
    </div>
  );
}

function AppearancePanel() {
  const t = useT();
  return (
    <div className="panel card" style={{ marginBottom: 16 }}>
      <div className="card-head">
        <h3>{t("settings.theme")}</h3>
      </div>
      <div className="set-row">
        <div className="sr-main">
          <div className="sr-t">{t("settings.colorScheme")}</div>
          <div className="sr-d">{t("settings.colorSchemeDesc")}</div>
        </div>
        <Seg large options={[t("settings.dark"), t("settings.light"), t("settings.followSystem")]} />
      </div>
      <div className="set-row">
        <div className="sr-main">
          <div className="sr-t">{t("settings.accent")}</div>
          <div className="sr-d">{t("settings.accentDesc")}</div>
        </div>
        <AccentSwatches />
      </div>
      <div className="set-row">
        <div className="sr-main">
          <div className="sr-t">{t("settings.density")}</div>
          <div className="sr-d">{t("settings.densityDesc")}</div>
        </div>
        <Seg large options={[t("settings.comfortable"), t("settings.standard"), t("settings.compact")]} defaultIndex={1} />
      </div>
      <div className="set-row">
        <div className="sr-main">
          <div className="sr-t">{t("settings.reduceMotion")}</div>
          <div className="sr-d">{t("settings.reduceMotionDesc")}</div>
        </div>
        <Switch />
      </div>
    </div>
  );
}

function DataPanel() {
  const ui = useUI();
  const t = useT();
  return (
    <>
      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("settings.data")}</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("settings.exportTrades")}</div>
            <div className="sr-d">{t("settings.exportTradesDesc")}</div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => ui.toast(t("settings.exportStartedToast"), "ok")}
          >
            {t("common.export")}
          </button>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("settings.clearCache")}</div>
            <div className="sr-d">{t("settings.clearCacheDesc")}</div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() =>
              ui.confirm({
                title: t("settings.clearCacheTitle"),
                body: t("settings.clearCacheBody"),
                okText: t("common.clear"),
                toast: t("settings.cacheClearedToast"),
              })
            }
          >
            {t("common.clear")}
          </button>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("settings.auditRetention")}</div>
            <div className="sr-d">{t("settings.auditRetentionDesc")}</div>
          </div>
          <Seg large options={[t("settings.retain90d"), t("settings.retain1y"), t("settings.retainForever")]} defaultIndex={1} />
        </div>
      </div>
      <div className="panel card" style={{ borderColor: "rgba(239,68,68,.25)" }}>
        <div className="card-head">
          <h3 style={{ color: "#FCA5A5" }}>{t("settings.dangerZone")}</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("settings.clearAllBots")}</div>
            <div className="sr-d">{t("settings.clearAllBotsDesc")}</div>
          </div>
          <button
            className="btn btn-danger btn-sm"
            onClick={() =>
              ui.confirm({
                title: t("settings.clearAllBotsTitle"),
                body: t("settings.clearAllBotsBody"),
                okText: t("settings.clearAllOk"),
                danger: true,
                toast: t("settings.clearedAllToast"),
              })
            }
          >
            {t("settings.clearAllBtn")}
          </button>
        </div>
      </div>
    </>
  );
}

function buildTabs(t: (s: string) => string): PtabItem[] {
  return [
    { key: "general", label: "General", content: <GeneralPanel /> },
    { key: "llm", label: t("settings.tabLlm"), content: <LlmPanel /> },
    { key: "prompt", label: t("settings.tabPrompt"), content: <PromptPanel /> },
    { key: "appearance", label: t("settings.tabAppearance"), content: <AppearancePanel /> },
    { key: "data", label: t("settings.tabData"), content: <DataPanel /> },
  ];
}

export function SettingsPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();

  return (
    <>
      <Topbar
        title={t("settings.title")}
        subtitle={t("settings.subtitle")}
        right={<SaveButton />}
      />
      <div className="content pg-settings" ref={contentRef}>
        <div data-rise data-order={1} style={{ maxWidth: 860 }}>
          <Ptabs items={buildTabs(t)} defaultKey="general" />
        </div>
      </div>
    </>
  );
}
