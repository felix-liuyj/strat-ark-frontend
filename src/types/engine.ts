/** 引擎管理域契约类型（管理员），对齐 responses/engine.py 与 forms/engine.py。 */

export type EngineKind = "freqtrade" | "tradingagents";
export type EngineStatus = "running" | "degraded" | "stopped" | "deploying";
export type EngineOpType =
  | "test_connection"
  | "scale"
  | "restart"
  | "reload"
  | "drain"
  | "clear_queue"
  | "redeploy"
  | "emergency_stop"
  | "tear_down";
export type EngineOpStatus = "success" | "failed";

export interface Engine {
  id: number;
  engineKind: EngineKind;
  name: string;
  namespace: string;
  deploymentName: string;
  status: EngineStatus;
  replicasDesired: number;
}

export interface EnginePod {
  name: string;
  node: string;
  status: string;
  cpu: string;
  mem: string;
  restarts: number;
  uptime: string;
}

export interface EngineResourceUsage {
  label: string;
  percent: number;
  value: string;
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
  replicasReady: number;
  replicasDesired: number;
  queueDepth: number;
  errorRate: string;
  syncedAt: string;
  metrics: Record<string, string>[];
  pods: EnginePod[];
  resources: EngineResourceUsage[];
  dependencies: EngineDependency[];
  logs: EngineLog[];
}

export interface EngineConnection {
  engineKind: EngineKind;
  config: Record<string, unknown>;
}

export interface EngineDeployment {
  engineKind: EngineKind;
  replicasDesired: number;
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
  replicasDesired?: number | null;
}

export interface EngineOpExecutePayload {
  opType: EngineOpType;
  replicas?: number | null;
  image?: string | null;
}
