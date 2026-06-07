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
    <button className="btn btn-primary btn-sm" onClick={() => ui.toast(t("设置已保存"), "ok")}>
      {t("保存更改")}
    </button>
  );
}

function GeneralPanel() {
  const t = useT();
  return (
    <>
      <div className="panel card" style={{ marginBottom: 16 }}>
        <div className="card-head">
          <h3>{t("偏好设置 · Preferences")}</h3>
        </div>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <SelectField label={t("界面语言")} options={[t("简体中文"), "English"]} />
          <SelectField label={t("时区")} options={[t("UTC+8 北京"), "UTC+0 London", "UTC-5 New York"]} />
          <SelectField label={t("默认交易所")} options={["Binance Futures", "Bybit Spot"]} />
          <SelectField label={t("计价货币")} options={["USDT", "USD", "USDC"]} />
        </div>
      </div>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("行为 · Behavior")}</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("实盘操作二次确认")}</div>
            <div className="sr-d">{t("启动实盘、修改参数、紧急停止前要求确认。")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("默认以 Dry-run 创建 Bot")}</div>
            <div className="sr-d">{t("新建机器人默认进入模拟盘模式。")}</div>
          </div>
          <Switch defaultOn />
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("显示风险提示横幅")}</div>
            <div className="sr-d">{t("在交易相关页面顶部展示风险声明。")}</div>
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
          <h3>{t("Model Gateway · 模型网关")}</h3>
          <Badge variant="run" height={24}>
            {t("已连接")}
          </Badge>
        </div>
        <p className="tiny muted" style={{ marginBottom: 16 }}>
          {t("TradingAgents 多智能体分析所使用的语言模型配置。建议使用低温度以提升判断稳定性。")}
        </p>
        <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
          <SelectField label="Provider" options={["Anthropic", "OpenAI", t("本地 / 自托管")]} />
          <SelectField label={t("分析模型 Model")} options={[t("claude-sonnet (推荐)"), "claude-opus", "gpt-4o"]} />
          <TextField label="Temperature" value="0.3" />
          <TextField label="Max Tokens" value="4096" />
          <TextField label="API Endpoint" value="https://api.anthropic.com" />
          <TextField password label="API Key" value="sk-ant-••••••••••••7f3a" />
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => ui.toast(t("模型网关连接正常 · 142ms"), "ok")}
          >
            {t("测试连接")}
          </button>
        </div>
      </div>
      <div className="panel card">
        <div className="card-head">
          <h3>{t("用量 · Usage (本月)")}</h3>
        </div>
        <div className="risk-row">
          <span className="rl">{t("Tokens 消耗")}</span>
          <Meter width="48%" color="var(--brand)" />
          <span className="rv">4.8M / 10M</span>
        </div>
        <div className="risk-row">
          <span className="rl">{t("分析次数")}</span>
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
        <h3>{t("Prompt 模板 · Templates")}</h3>
        <button className="btn btn-ghost btn-sm">{t("+ 新建模板")}</button>
      </div>
      <div className="list-item" style={{ marginBottom: 10 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{t("综合市场分析 · Full Analysis")}</div>
          <div className="tiny muted">{t("8 个 Agent 协作 · 默认模板")}</div>
        </div>
        <Badge variant="run" height={22}>
          {t("启用")}
        </Badge>
      </div>
      <div className="list-item" style={{ marginBottom: 10 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{t("技术面分析 · Technical Only")}</div>
          <div className="tiny muted">{t("仅技术指标与价格结构")}</div>
        </div>
        <Badge variant="neutral" height={22}>
          {t("备用")}
        </Badge>
      </div>
      <div className="list-item" style={{ marginBottom: 10 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{t("回测复盘 · Backtest Review")}</div>
          <div className="tiny muted">{t("解释回测结果与改进建议")}</div>
        </div>
        <Badge variant="neutral" height={22}>
          {t("备用")}
        </Badge>
      </div>
      <div className="list-item">
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{t("风险摘要 · Risk Summary")}</div>
          <div className="tiny muted">{t("生成 Bot 风险评估摘要")}</div>
        </div>
        <Badge variant="neutral" height={22}>
          {t("备用")}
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
        <h3>{t("主题 · Theme")}</h3>
      </div>
      <div className="set-row">
        <div className="sr-main">
          <div className="sr-t">{t("配色模式")}</div>
          <div className="sr-d">{t("深色金融科技风（推荐用于数据密集界面）。")}</div>
        </div>
        <Seg large options={[t("深色"), t("浅色"), t("跟随系统")]} />
      </div>
      <div className="set-row">
        <div className="sr-main">
          <div className="sr-t">{t("品牌强调色 Accent")}</div>
          <div className="sr-d">{t("用于关键按钮与高亮状态。")}</div>
        </div>
        <AccentSwatches />
      </div>
      <div className="set-row">
        <div className="sr-main">
          <div className="sr-t">{t("信息密度")}</div>
          <div className="sr-d">{t("紧凑模式可在一屏展示更多数据。")}</div>
        </div>
        <Seg large options={[t("舒适"), t("标准"), t("紧凑")]} defaultIndex={1} />
      </div>
      <div className="set-row">
        <div className="sr-main">
          <div className="sr-t">{t("减弱动效")}</div>
          <div className="sr-d">{t("关闭页面转场与微交互动画（无障碍）。")}</div>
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
          <h3>{t("数据 · Data")}</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("导出交易记录")}</div>
            <div className="sr-d">{t("下载全部交易与回测数据（CSV / JSON）。")}</div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => ui.toast(t("已开始导出 · 数据将打包下载"), "ok")}
          >
            {t("导出")}
          </button>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("清除行情缓存")}</div>
            <div className="sr-d">{t("清除本地缓存的 K 线与指标数据。")}</div>
          </div>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() =>
              ui.confirm({
                title: t("清除行情缓存？"),
                body: t("将清除本地缓存的 K 线与指标数据，下次访问会重新拉取。"),
                okText: t("清除"),
                toast: t("行情缓存已清除"),
              })
            }
          >
            {t("清除")}
          </button>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("审计日志保留")}</div>
            <div className="sr-d">{t("交易操作审计日志保留时长。")}</div>
          </div>
          <Seg large options={[t("90 天"), t("1 年"), t("永久")]} defaultIndex={1} />
        </div>
      </div>
      <div className="panel card" style={{ borderColor: "rgba(239,68,68,.25)" }}>
        <div className="card-head">
          <h3 style={{ color: "#FCA5A5" }}>Danger Zone</h3>
        </div>
        <div className="set-row">
          <div className="sr-main">
            <div className="sr-t">{t("清除全部 Bot 与策略")}</div>
            <div className="sr-d">{t("永久删除所有机器人与策略配置，不可撤销。")}</div>
          </div>
          <button
            className="btn btn-danger btn-sm"
            onClick={() =>
              ui.confirm({
                title: t("清除全部 Bot 与策略？"),
                body: t("将永久删除所有机器人与策略配置，此操作不可撤销。"),
                okText: t("全部清除"),
                danger: true,
                toast: t("已清除全部 Bot 与策略"),
              })
            }
          >
            {t("清除全部")}
          </button>
        </div>
      </div>
    </>
  );
}

function buildTabs(t: (s: string) => string): PtabItem[] {
  return [
    { key: "general", label: "General", content: <GeneralPanel /> },
    { key: "llm", label: t("LLM 模型"), content: <LlmPanel /> },
    { key: "prompt", label: t("Prompt 模板"), content: <PromptPanel /> },
    { key: "appearance", label: t("外观"), content: <AppearancePanel /> },
    { key: "data", label: t("数据"), content: <DataPanel /> },
  ];
}

export function SettingsPage() {
  const contentRef = useRef<HTMLDivElement>(null);
  useReveal(contentRef);
  const t = useT();

  return (
    <>
      <Topbar
        title={t("Settings 设置")}
        subtitle={t("平台配置 · LLM 模型 · 外观与数据")}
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
