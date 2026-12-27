import { useRef, useState } from "react";
import { clearMarketCache } from "@/api/market";
import { downloadExport } from "@/pages/settings/download";
import { Topbar } from "@/shell/Topbar";
import { useReveal } from "@/hooks/useReveal";
import { useApi } from "@/hooks/useApi";
import { useUI } from "@/ui/UIProvider";
import { useT } from "@/i18n/i18n";
import { Badge } from "@/components/Badge";
import { Switch } from "@/components/Switch";
import { FG } from "@/components/Field";
import { Ptabs } from "@/components/Ptabs";
import type { PtabItem } from "@/components/Ptabs";
import {
  clearData,
  createPromptTemplate,
  deletePromptTemplate,
  exportData,
  getSettings,
  testLlmConnection,
  updateConfigGroup,
  updatePromptTemplate,
} from "@/api/settings";
import type { PromptTemplate, PromptTemplatePayload, SettingsGroup, SettingsOverview } from "@/types/settings";
import {
  ACCENT_COLORS,
  AUDIT_RETENTION_OPTIONS,
  CLEAR_TARGET_BOTS,
  COLOR_MODE_OPTIONS,
  DENSITY_OPTIONS,
  EXCHANGE_OPTIONS,
  LANGUAGE_OPTIONS,
  MODEL_OPTIONS,
  optionIndex,
  PROVIDER_OPTIONS,
  QUOTE_OPTIONS,
  readBool,
  readNumber,
  readString,
  TIMEZONE_OPTIONS,
  type SettingsOption,
} from "@/pages/settings/data";
import "@/pages/settings/settings.css";

type Translate = (key: string) => string;

/** 写操作通用回调：成功 toast(ok)+refetch，失败 toast(message,"danger")。 */
interface PanelActions {
  t: Translate;
  toast: (msg: string, type?: "ok" | "danger" | "warn") => void;
  fail: (err: unknown) => void;
  refetch: () => void;
}

/** 受控下拉：选项 value 入 draft，labelKey 优先展示翻译，无则展示原始 value。 */
function DraftSelect({
  label,
  options,
  value,
  onChange,
  full,
}: {
  label: string;
  options: SettingsOption[];
  value: string;
  onChange: (value: string) => void;
  full?: boolean;
}) {
  const t = useT();
  return (
    <FG label={label} full={full}>
      <select defaultValue={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.labelKey ? t(opt.labelKey) : opt.value}
          </option>
        ))}
      </select>
    </FG>
  );
}

/** 受控文本/密码输入：值写入 draft。密码态用占位提示，初值由调用方决定。 */
function DraftInput({
  label,
  value,
  onChange,
  password,
  placeholder,
  full,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  password?: boolean;
  placeholder?: string;
  full?: boolean;
}) {
  return (
    <FG label={label} full={full}>
      <input
        type={password ? "password" : undefined}
        defaultValue={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
      />
    </FG>
  );
}

/** 受控分段控件（替代非受控 Seg，复刻 .seg/.seg-lg 标记），选中项 value 回传。 */
function DraftSeg({
  options,
  value,
  onChange,
}: {
  options: SettingsOption[];
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useT();
  const active = optionIndex(options, value);
  return (
    <div className="seg seg-lg">
      {options.map((opt, i) => (
        <button
          key={opt.value}
          type="button"
          className={i === active ? "on" : ""}
          onClick={() => onChange(opt.value)}
        >
          {opt.labelKey ? t(opt.labelKey) : opt.value}
        </button>
      ))}
    </div>
  );
}

/** 顶栏「保存按钮」位（保留原视觉），点击触发当前分组保存由各面板自管，故此处仅做整体保存提示入口。 */
function buildSaveButton(onSave: () => void, label: string) {
  return (
    <button className="btn btn-primary btn-sm" onClick={onSave}>
      {label}
    </button>
  );
}

/** 把分组保存收敛为一个调用：成功 toast + refetch，失败 toast(danger)。 */
function saveGroup(group: SettingsGroup, items: Record<string, unknown>, actions: PanelActions) {
  updateConfigGroup({ group, items })
    .then(() => {
      actions.toast(actions.t("settings.savedToast"), "ok");
      actions.refetch();
    })
    .catch(actions.fail);
}

function GeneralPanel({ data, actions }: { data: SettingsOverview; actions: PanelActions }) {
  const t = actions.t;
  const draft = useRef({
    language: readString(data.general, "language", "zh-CN"),
    timezone: readString(data.general, "timezone", "UTC+8"),
    defaultExchange: readString(data.general, "defaultExchange", "Binance Futures"),
    quoteCurrency: readString(data.general, "quoteCurrency", "USDT"),
    confirmLiveActions: readBool(data.general, "confirmLiveActions", true),
    defaultDryRun: readBool(data.general, "defaultDryRun", true),
    showRiskBanner: readBool(data.general, "showRiskBanner", true),
  }).current;

  const save = () =>
    saveGroup(
      "general",
      {
        language: draft.language,
        timezone: draft.timezone,
        defaultExchange: draft.defaultExchange,
        quoteCurrency: draft.quoteCurrency,
        confirmLiveActions: draft.confirmLiveActions,
        defaultDryRun: draft.defaultDryRun,
        showRiskBanner: draft.showRiskBanner,
      },
      actions,
    );

  return (
    <>
      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("settings.preferences")}</h3>
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <DraftSelect
            label={t("settings.uiLanguage")}
            options={LANGUAGE_OPTIONS}
            value={draft.language}
            onChange={(v) => (draft.language = v)}
          />
          <DraftSelect
            label={t("settings.timezone")}
            options={TIMEZONE_OPTIONS}
            value={draft.timezone}
            onChange={(v) => (draft.timezone = v)}
          />
          <DraftSelect
            label={t("settings.defaultExchange")}
            options={EXCHANGE_OPTIONS}
            value={draft.defaultExchange}
            onChange={(v) => (draft.defaultExchange = v)}
          />
          <DraftSelect
            label={t("settings.quoteCurrency")}
            options={QUOTE_OPTIONS}
            value={draft.quoteCurrency}
            onChange={(v) => (draft.quoteCurrency = v)}
          />
        </div>
      </div>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("settings.behavior")}</h3>
          {buildSaveButton(save, t("common.saveChanges"))}
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("settings.confirmLive")}</div>
            <div className="sr-d">{t("settings.confirmLiveDesc")}</div>
          </div>
          <Switch defaultOn={draft.confirmLiveActions} onChange={(on) => (draft.confirmLiveActions = on)} />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("settings.defaultDryRun")}</div>
            <div className="sr-d">{t("settings.defaultDryRunDesc")}</div>
          </div>
          <Switch defaultOn={draft.defaultDryRun} onChange={(on) => (draft.defaultDryRun = on)} />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("settings.showRiskBanner")}</div>
            <div className="sr-d">{t("settings.showRiskBannerDesc")}</div>
          </div>
          <Switch defaultOn={draft.showRiskBanner} onChange={(on) => (draft.showRiskBanner = on)} />
        </div>
      </div>
    </>
  );
}

function LlmPanel({ data, actions }: { data: SettingsOverview; actions: PanelActions }) {
  const t = actions.t;
  const draft = useRef({
    provider: readString(data.llm, "provider", "Anthropic"),
    model: readString(data.llm, "model", "claude-sonnet"),
    temperature: readString(data.llm, "temperature", "0.3"),
    maxTokens: readString(data.llm, "maxTokens", "4096"),
    endpoint: readString(data.llm, "endpoint", "https://api.anthropic.com"),
    // 掩码占位（含圆点），仅展示；用户不改则不回传，避免把明文写成掩码。
    apiKey: "",
  }).current;
  const apiKeyMask = readString(data.llm, "apiKey", "");
  const tokenQuota = readNumber(data.llm, "monthlyTokenQuota", 0);
  const analysisQuota = readNumber(data.llm, "monthlyAnalysisQuota", 0);

  const buildLlmItems = (): Record<string, unknown> => {
    const items: Record<string, unknown> = {
      provider: draft.provider,
      model: draft.model,
      temperature: draft.temperature,
      maxTokens: draft.maxTokens,
      endpoint: draft.endpoint,
    };
    // 仅当用户实际输入了新密钥才回传（空表示保持不变）。
    if (draft.apiKey.trim()) items.apiKey = draft.apiKey.trim();
    return items;
  };

  const save = () => saveGroup("llm", buildLlmItems(), actions);

  const test = () => {
    testLlmConnection({
      provider: draft.provider,
      model: draft.model,
      endpoint: draft.endpoint,
      apiKey: draft.apiKey.trim() || undefined,
    })
      .then((res) => actions.toast(res.message || t("settings.gatewayOkToast"), res.ok ? "ok" : "danger"))
      .catch(actions.fail);
  };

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
          <DraftSelect
            label={t("settings.provider")}
            options={PROVIDER_OPTIONS}
            value={draft.provider}
            onChange={(v) => (draft.provider = v)}
          />
          <DraftSelect
            label={t("settings.analysisModel")}
            options={MODEL_OPTIONS}
            value={draft.model}
            onChange={(v) => (draft.model = v)}
          />
          <DraftInput label={t("settings.temperature")} value={draft.temperature} onChange={(v) => (draft.temperature = v)} />
          <DraftInput label={t("settings.maxTokens")} value={draft.maxTokens} onChange={(v) => (draft.maxTokens = v)} />
          <DraftInput label={t("settings.apiEndpoint")} value={draft.endpoint} onChange={(v) => (draft.endpoint = v)} />
          <DraftInput
            password
            label={t("settings.apiKey")}
            value=""
            placeholder={apiKeyMask || t("settings.apiKeyPlaceholder")}
            onChange={(v) => (draft.apiKey = v)}
          />
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
          <button className="btn btn-ghost btn-sm" onClick={test}>
            {t("common.testConnection")}
          </button>
          <button className="btn btn-primary btn-sm" onClick={save}>
            {t("common.saveChanges")}
          </button>
        </div>
      </div>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("settings.usage")}</h3>
        </div>
        <div className="risk-row">
          <span className="rl">{t("settings.tokenQuota")}</span>
          <span className="rv mono">{tokenQuota.toLocaleString()}</span>
        </div>
        <div className="risk-row">
          <span className="rl">{t("settings.analysisQuota")}</span>
          <span className="rv mono">{analysisQuota.toLocaleString()}</span>
        </div>
      </div>
    </>
  );
}

function PromptPanel({ data, actions }: { data: SettingsOverview; actions: PanelActions }) {
  const t = actions.t;
  const ui = useUI();
  const templates = data.promptTemplates;

  /** 模板表单弹窗内容（受控写入外部 draft）。 */
  const formContent = (draft: { name: string; description: string; content: string; enabled: boolean }) => (
    <div className="form-grid">
      <FG label={t("settings.tplName")}>
        <input
          defaultValue={draft.name}
          placeholder={t("settings.tplNamePh")}
          onChange={(e) => (draft.name = e.target.value)}
        />
      </FG>
      <FG label={t("settings.tplDesc")}>
        <input defaultValue={draft.description} onChange={(e) => (draft.description = e.target.value)} />
      </FG>
      <FG label={t("settings.tplContent")} full>
        <textarea
          className="ipt"
          rows={5}
          style={{ height: "auto", padding: "10px 13px", resize: "vertical", lineHeight: 1.6 }}
          defaultValue={draft.content}
          placeholder={t("settings.tplContentPh")}
          onChange={(e) => (draft.content = e.target.value)}
        />
      </FG>
      <div className="set-row" style={{ borderBottom: 0, padding: "4px 0" }}>
        <div className="sr-main">
          <div className="sr-t">{t("settings.tplEnable")}</div>
          <div className="sr-d">{t("settings.tplEnableDesc")}</div>
        </div>
        <Switch defaultOn={draft.enabled} onChange={(on) => (draft.enabled = on)} />
      </div>
    </div>
  );

  const submit = (draft: { name: string; description: string; content: string; enabled: boolean }, id?: string) => {
    if (!draft.name.trim()) {
      actions.toast(t("settings.tplNameRequired"), "warn");
      return false;
    }
    const payload: PromptTemplatePayload = {
      name: draft.name.trim(),
      description: draft.description.trim(),
      content: draft.content,
      enabled: draft.enabled,
    };
    const request = id ? updatePromptTemplate(id, payload) : createPromptTemplate(payload);
    request
      .then(() => {
        actions.toast(id ? t("settings.tplUpdatedToast") : t("settings.tplCreatedToast"), "ok");
        actions.refetch();
      })
      .catch(actions.fail);
  };

  const openCreate = () => {
    const draft = { name: "", description: "", content: "", enabled: false };
    ui.modal({
      title: t("settings.newTemplate"),
      subtitle: t("settings.tplCreateSubtitle"),
      tone: "brand",
      size: "lg",
      content: formContent(draft),
      buttons: [
        { label: t("common.cancel") },
        { label: t("common.create"), primary: true, onClick: () => submit(draft) },
      ],
    });
  };

  const openEdit = (tpl: PromptTemplate) => {
    const draft = { name: tpl.name, description: tpl.description, content: tpl.content, enabled: tpl.enabled };
    ui.modal({
      title: `${t("settings.editTemplate")} · ${tpl.name}`,
      subtitle: t("settings.tplEditSubtitle"),
      tone: "brand",
      size: "lg",
      content: formContent(draft),
      buttons: [
        { label: t("common.cancel") },
        { label: t("common.saveChanges"), primary: true, onClick: () => submit(draft, tpl.id) },
      ],
    });
  };

  const remove = (tpl: PromptTemplate) => {
    ui.confirm({
      title: `${t("common.delete")} ${tpl.name}？`,
      body: t("settings.tplDeleteBody"),
      okText: t("common.delete"),
      danger: true,
      onConfirm: () => {
        deletePromptTemplate(tpl.id)
          .then(() => {
            actions.toast(t("settings.tplDeletedToast"), "danger");
            actions.refetch();
          })
          .catch(actions.fail);
      },
    });
  };

  return (
    <div className="panel card">
      <div className="card-head">
        <h3>{t("settings.promptTemplates")}</h3>
        <button className="btn btn-ghost btn-sm" onClick={openCreate}>
          {t("settings.newTemplate")}
        </button>
      </div>
      {templates.length === 0 && (
        <div className="panel panel-pad muted" style={{ textAlign: "center" }}>
          {t("common.empty")}
        </div>
      )}
      {templates.map((tpl, index) => (
        <div className="list-item" key={tpl.id} style={index < templates.length - 1 ? { marginBottom: 10 } : undefined}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{tpl.name}</div>
            <div className="tiny muted">{tpl.description || t("settings.tplNoDesc")}</div>
          </div>
          <Badge variant={tpl.enabled ? "run" : "neutral"} height={22}>
            {tpl.enabled ? t("settings.tplEnabled") : t("settings.tplBackup")}
          </Badge>
          <button className="mini-btn" style={{ marginLeft: 12 }} onClick={() => openEdit(tpl)}>
            {t("common.edit")}
          </button>
          <button className="mini-btn no" onClick={() => remove(tpl)}>
            {t("common.delete")}
          </button>
        </div>
      ))}
    </div>
  );
}

/** 品牌强调色选择（受控写入 draft，点击切换唯一 .on）。 */
function AccentSwatches({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  return (
    <div className="sw-list">
      {ACCENT_COLORS.map((c) => (
        <span
          key={c}
          className={`sw-opt ${c.toLowerCase() === value.toLowerCase() ? "on" : ""}`}
          style={{ background: c }}
          onClick={() => onChange(c)}
        />
      ))}
    </div>
  );
}

function AppearancePanel({ data, actions }: { data: SettingsOverview; actions: PanelActions }) {
  const t = actions.t;
  const draft = useRef({
    colorMode: readString(data.appearance, "colorMode", "dark"),
    accent: readString(data.appearance, "accent", ACCENT_COLORS[0]),
    density: readString(data.appearance, "density", "standard"),
    reduceMotion: readBool(data.appearance, "reduceMotion", false),
  }).current;

  const save = () =>
    saveGroup(
      "appearance",
      {
        colorMode: draft.colorMode,
        accent: draft.accent,
        density: draft.density,
        reduceMotion: draft.reduceMotion,
      },
      actions,
    );

  return (
    <div className="panel card" style={{ marginBottom: 16 }}>
      <div className="card-head">
        <h3>{t("settings.theme")}</h3>
        {buildSaveButton(save, t("common.saveChanges"))}
      </div>
      <div className="set-row">
        <div className="sr-main">
          <div className="sr-t">{t("settings.colorScheme")}</div>
          <div className="sr-d">{t("settings.colorSchemeDesc")}</div>
        </div>
        <DraftSeg options={COLOR_MODE_OPTIONS} value={draft.colorMode} onChange={(v) => (draft.colorMode = v)} />
      </div>
      <div className="set-row">
        <div className="sr-main">
          <div className="sr-t">{t("settings.accent")}</div>
          <div className="sr-d">{t("settings.accentDesc")}</div>
        </div>
        <AccentSwatches value={draft.accent} onChange={(c) => (draft.accent = c)} />
      </div>
      <div className="set-row">
        <div className="sr-main">
          <div className="sr-t">{t("settings.density")}</div>
          <div className="sr-d">{t("settings.densityDesc")}</div>
        </div>
        <DraftSeg options={DENSITY_OPTIONS} value={draft.density} onChange={(v) => (draft.density = v)} />
      </div>
      <div className="set-row">
        <div className="sr-main">
          <div className="sr-t">{t("settings.reduceMotion")}</div>
          <div className="sr-d">{t("settings.reduceMotionDesc")}</div>
        </div>
        <Switch defaultOn={draft.reduceMotion} onChange={(on) => (draft.reduceMotion = on)} />
      </div>
    </div>
  );
}

function DataPanel({ data, actions }: { data: SettingsOverview; actions: PanelActions }) {
  const t = actions.t;
  const ui = useUI();
  const draft = useRef({
    auditRetention: readString(data.data, "auditRetention", "1y"),
  }).current;

  const saveRetention = (value: string) => {
    draft.auditRetention = value;
    saveGroup("data", { auditRetention: value }, actions);
  };

  const [exporting, setExporting] = useState<"csv" | "json" | null>(null);
  const [exportFeedback, setExportFeedback] = useState("");
  const [clearing, setClearing] = useState(false);

  const runExport = async (fmt: "csv" | "json") => {
    if (exporting) return;
    setExporting(fmt);
    setExportFeedback("");
    try {
      const res = await exportData({ fmt, scope: "all" });
      if (!downloadExport(res.downloadUrl, fmt)) throw new Error();
      setExportFeedback(t("settings.exportStartedToast"));
    } catch {
      setExportFeedback(t("settings.exportFailed"));
    } finally {
      setExporting(null);
    }
  };

  const runClear = async () => {
    if (clearing) return;
    setClearing(true);
    try {
      await clearData({ target: CLEAR_TARGET_BOTS });
      actions.toast(t("settings.clearedAllToast"), "ok");
    } catch (err) {
      actions.fail(err);
    } finally {
      setClearing(false);
    }
  };

  return (
    <>
      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("settings.data")}</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("settings.exportTrades")}</div>
            <div className="sr-d" role="status">{exportFeedback || t("settings.exportTradesDesc")}</div>
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {(["csv", "json"] as const).map((fmt) => (
              <button key={fmt} className="btn btn-ghost btn-sm" disabled={!!exporting}
                aria-label={`${t("common.export")} ${fmt.toUpperCase()}`} onClick={() => void runExport(fmt)}>
                {exporting === fmt ? t("settings.exporting") : fmt.toUpperCase()}
              </button>
            ))}
          </div>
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
                onConfirm: () => {
                  clearMarketCache();
                  actions.toast(t("settings.cacheClearedToast"));
                },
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
          <DraftSeg options={AUDIT_RETENTION_OPTIONS} value={draft.auditRetention} onChange={saveRetention} />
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
            disabled={clearing}
            onClick={() =>
              ui.confirm({
                title: t("settings.clearAllBotsTitle"),
                body: t("settings.clearAllBotsBody"),
                okText: t("settings.clearAllOk"),
                danger: true,
                onConfirm: runClear,
              })
            }
          >
            {t(clearing ? "settings.clearing" : "settings.clearAllBtn")}
          </button>
        </div>
      </div>
    </>
  );
}

function buildTabs(data: SettingsOverview, actions: PanelActions): PtabItem[] {
  const t = actions.t;
  return [
    { key: "general", label: t("settings.tabGeneral"), content: <GeneralPanel data={data} actions={actions} /> },
    { key: "llm", label: t("settings.tabLlm"), content: <LlmPanel data={data} actions={actions} /> },
    { key: "prompt", label: t("settings.tabPrompt"), content: <PromptPanel data={data} actions={actions} /> },
    { key: "appearance", label: t("settings.tabAppearance"), content: <AppearancePanel data={data} actions={actions} /> },
    { key: "data", label: t("settings.tabData"), content: <DataPanel data={data} actions={actions} /> },
  ];
}

/** Settings 设置页：四个标量分组 + Prompt 模板，数据取自 /settings，写操作即时落库。 */
export function SettingsPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();
  const ui = useUI();
  const { data, loading, error, refetch } = useApi<SettingsOverview>(() => getSettings(), []);

  const actions: PanelActions = {
    t,
    toast: (msg, type = "ok") => ui.toast(msg, type),
    fail: (err: unknown) => ui.toast(err instanceof Error ? err.message : String(err), "danger"),
    refetch,
  };

  return (
    <>
      <Topbar title={t("settings.title")} subtitle={t("settings.subtitle")} />
      <div className="content pg-settings" ref={contentRef}>
        {loading && !data && <div className="panel panel-pad">{t("common.loading")}</div>}
        {error && !loading && <div className="panel panel-pad neg">{error}</div>}
        {data && (
          <div data-rise data-order={1} style={{ maxWidth: 860 }}>
            <Ptabs items={buildTabs(data, actions)} defaultKey="general" />
          </div>
        )}
      </div>
    </>
  );
}
