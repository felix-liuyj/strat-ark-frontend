/** 引擎管理域契约类型（管理员），对齐 responses/engine.py 与 forms/engine.py。 */

export type EngineKind = "freqtrade" | "tradingagents";
export type EngineStatus = "unknown" | "running" | "degraded" | "stopped" | "deploying";
export type EngineOpType =
  | "test_connection"
  | "restart"
  | "reload"
  | "drain"
  | "clear_queue"
  | "emergency_stop"
  | "tear_down";
export type EngineOpStatus = "success" | "failed";

export interface Engine {
  id: number;
  engineKind: EngineKind;
  name: string;
  status: EngineStatus;
}

export interface EngineDependency {
  name: string;
  kind: string;
  status: string;
  latency: string | null;
}

export interface EngineLog {
  timestamp: string;
  level: string;
  message: string;
}

export interface EngineMonitor {
  engineKind: EngineKind;
  runtimeStatus: string;
  connected: boolean;
  serviceUrl: string;
  latencyMs: number | null;
  queueDepth: number | null;
  errorRate: string;
  syncedAt: string;
  metrics: Record<string, string>[];
  dependencies: EngineDependency[];
  logs: EngineLog[];
}

export interface EngineConnection {
  engineKind: EngineKind;
  config: Record<string, unknown>;
}

export interface EngineDeployment {
  engineKind: EngineKind;
  config: Record<string, unknown>;
}

export interface EngineOp {
  id: number;
  engineKind: EngineKind;
  opType: EngineOpType;
  status: EngineOpStatus;
  message: string;
  operatorId: string | null;
  detail: Record<string, unknown>;
  createdAt: string;
}

export interface EngineConnectionUpdatePayload {
  config: Record<string, unknown>;
}

export interface EngineDeploymentUpdatePayload {
  config: Record<string, unknown>;
}

export interface EngineOpExecutePayload {
  opType: EngineOpType;
}
