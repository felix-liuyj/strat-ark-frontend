/* =========================================================================
   Engine Management · 静态描述符（不含业务数据）
   监控 / 连接 / 部署 / 运维流水的真实数据均来自后端引擎 API（src/api/engine.ts），
   本文件只保留：引擎 key 类型、连接 / 部署表单字段描述符（绑定后端 config 键）、
   运维操作描述符（UI 行 → 真实 opType）。展示文案一律走 t()，此处只存 i18n key。
   ========================================================================= */
import type { EngineOpType } from "@/types/engine";

export type EngineKey = "freqtrade" | "tradingagents";

/* ---------------- 连接 / 部署表单字段描述符 ---------------- */
export type FieldKind = "text" | "number" | "password" | "switch" | "select";

export interface ConfigField {
  /** 后端 config 中的键名（snake/camel 与后端对齐）。 */
  key: string;
  /** 标签 i18n key。 */
  labelKey: string;
  kind: FieldKind;
  /** 占满整行。 */
  full?: boolean;
  /** select 的选项（原样值，不译）。 */
  options?: string[];
}

/* Freqtrade 连接字段（对齐后端 connection_config）。restApiToken 为掩码敏感字段。 */
export const FREQTRADE_CONNECTION_FIELDS: ConfigField[] = [
  { key: "serviceUrl", labelKey: "engine.serviceUrl", kind: "text", full: true },
  { key: "healthPath", labelKey: "engine.healthPath", kind: "text" },
  { key: "restApiToken", labelKey: "engine.restApiToken", kind: "password" },
  { key: "timeout", labelKey: "engine.timeout", kind: "number" },
  { key: "retries", labelKey: "engine.retries", kind: "number" },
  { key: "mtls", labelKey: "engine.mtls", kind: "switch", full: true },
];

/* TradingAgents 连接字段（对齐后端 connection_config）。apiKey 为掩码敏感字段。 */
export const TRADINGAGENTS_CONNECTION_FIELDS: ConfigField[] = [
  { key: "serviceUrl", labelKey: "engine.serviceUrl", kind: "text", full: true },
  { key: "redisUrl", labelKey: "engine.redisUrl", kind: "text" },
  { key: "vectorStore", labelKey: "engine.vectorStore", kind: "text" },
  { key: "marketFeed", labelKey: "engine.marketFeed", kind: "text" },
  { key: "timeout", labelKey: "engine.timeout", kind: "number" },
  { key: "gatewayProvider", labelKey: "engine.provider", kind: "select", options: ["Anthropic", "OpenAI", "Local"] },
  { key: "gatewayEndpoint", labelKey: "engine.gatewayEndpoint", kind: "text", full: true },
  { key: "apiKey", labelKey: "engine.apiKey", kind: "password", full: true },
];

/* Freqtrade 部署字段（对齐后端 deployment_config）。 */
export const FREQTRADE_DEPLOYMENT_FIELDS: ConfigField[] = [
  { key: "image", labelKey: "engine.image", kind: "text", full: true },
  { key: "replicas", labelKey: "engine.replicas", kind: "number" },
  { key: "scheduler", labelKey: "engine.schedulerConc", kind: "number" },
  { key: "cpuLimit", labelKey: "engine.cpuLimit", kind: "text" },
  { key: "memLimit", labelKey: "engine.memLimit", kind: "text" },
  { key: "dataVolume", labelKey: "engine.dataVolume", kind: "text" },
  { key: "logLevel", labelKey: "engine.logLevel", kind: "select", options: ["DEBUG", "INFO", "WARNING", "ERROR"] },
  { key: "hpaEnabled", labelKey: "engine.hpaEnabled", kind: "switch", full: true },
  { key: "hpaMin", labelKey: "engine.hpaMin", kind: "number" },
  { key: "hpaMax", labelKey: "engine.hpaMax", kind: "number" },
  { key: "hpaTargetCpu", labelKey: "engine.hpaTargetCpu", kind: "number" },
];

/* TradingAgents 部署字段（对齐后端 deployment_config）。 */
export const TRADINGAGENTS_DEPLOYMENT_FIELDS: ConfigField[] = [
  { key: "image", labelKey: "engine.image", kind: "text", full: true },
  { key: "replicas", labelKey: "engine.replicas", kind: "number" },
  { key: "concurrency", labelKey: "engine.concPerService", kind: "number" },
  { key: "cpuLimit", labelKey: "engine.cpuLimit", kind: "text" },
  { key: "memLimit", labelKey: "engine.memLimit", kind: "text" },
  { key: "logLevel", labelKey: "engine.logLevel", kind: "select", options: ["DEBUG", "INFO", "WARNING", "ERROR"] },
  { key: "temperature", labelKey: "engine.temperature", kind: "number" },
  { key: "maxTokens", labelKey: "engine.maxTokens", kind: "number" },
  { key: "hpaEnabled", labelKey: "engine.hpaEnabled", kind: "switch", full: true },
  { key: "hpaMin", labelKey: "engine.hpaMin", kind: "number" },
  { key: "hpaMax", labelKey: "engine.hpaMax", kind: "number" },
  { key: "hpaTargetQueueDepth", labelKey: "engine.hpaTargetQueueDepth", kind: "number" },
];

/* ---------------- 运维操作描述符（UI 行 → 真实 opType） ---------------- */
export interface OperationRow {
  opType: EngineOpType;
  titleKey: string;
  descKey: string;
  buttonKey: string;
  /** 是否需要目标副本数输入（scale）。 */
  needsReplicas?: boolean;
  danger?: boolean;
}

/* Freqtrade 高级运维操作。 */
export const FREQTRADE_OPERATIONS: OperationRow[] = [
  { opType: "scale", titleKey: "engine.opScaleTitle", descKey: "engine.opScaleFtDesc", buttonKey: "engine.opApply", needsReplicas: true },
  { opType: "restart", titleKey: "engine.opRestartTitle", descKey: "engine.opRestartFtDesc", buttonKey: "engine.opRestart" },
  { opType: "reload", titleKey: "engine.opReloadTitle", descKey: "engine.opReloadDesc", buttonKey: "engine.opReload" },
  { opType: "drain", titleKey: "engine.opDrainTitle", descKey: "engine.opDrainDesc", buttonKey: "engine.opDrain" },
  { opType: "clear_queue", titleKey: "engine.opClearTitle", descKey: "engine.opClearFtDesc", buttonKey: "engine.opClear" },
  { opType: "redeploy", titleKey: "engine.opRedeployTitle", descKey: "engine.opRedeployDesc", buttonKey: "engine.opRebuild" },
];

/* TradingAgents 高级运维操作。 */
export const TRADINGAGENTS_OPERATIONS: OperationRow[] = [
  { opType: "scale", titleKey: "engine.opScaleTitle", descKey: "engine.opScaleTaDesc", buttonKey: "engine.opApply", needsReplicas: true },
  { opType: "restart", titleKey: "engine.opRestartTitle", descKey: "engine.opRestartTaDesc", buttonKey: "engine.opRestart" },
  { opType: "reload", titleKey: "engine.opReloadPromptsTitle", descKey: "engine.opReloadPromptsDesc", buttonKey: "engine.opReload" },
  { opType: "drain", titleKey: "engine.opDrainTitle", descKey: "engine.opDrainDesc", buttonKey: "engine.opDrain" },
  { opType: "clear_queue", titleKey: "engine.opClearAnalysisTitle", descKey: "engine.opClearTaDesc", buttonKey: "engine.opClear" },
  { opType: "redeploy", titleKey: "engine.opRedeployTitle", descKey: "engine.opRedeployDesc", buttonKey: "engine.opRebuild" },
];

/* 危险操作（两套引擎共用，二次强确认）。 */
export const ENGINE_DANGER_OPERATIONS: OperationRow[] = [
  { opType: "emergency_stop", titleKey: "engine.opEstopTitle", descKey: "engine.opEstopDangerDesc", buttonKey: "engine.estopBtn", danger: true },
  { opType: "tear_down", titleKey: "engine.opTearDownTitle", descKey: "engine.opTearDownDangerDesc", buttonKey: "engine.opTearDown", danger: true },
];

/* 运维操作类型 → 结果 toast 文案 key（成功时）。 */
export const OP_TOAST_KEY: Record<EngineOpType, string> = {
  test_connection: "engine.opTestConnMsg",
  scale: "engine.opScaleMsg",
  restart: "engine.opRestartMsg",
  reload: "engine.opReloadMsg",
  drain: "engine.opDrainMsg",
  clear_queue: "engine.opClearMsg",
  redeploy: "engine.opRedeployMsg",
  emergency_stop: "engine.opEstopMsg",
  tear_down: "engine.opTearDownMsg",
};
