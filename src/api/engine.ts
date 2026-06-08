import { unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  Engine,
  EngineConnection,
  EngineConnectionUpdatePayload,
  EngineDeployment,
  EngineDeploymentUpdatePayload,
  EngineKind,
  EngineMonitor,
  EngineOp,
  EngineOpExecutePayload,
} from "@/types/engine";

export async function listEngines(): Promise<Engine[]> {
  return unwrap(await apiClient.get<ApiResponse<Engine[]>>("/engines"));
}

export async function getEngineMonitor(kind: EngineKind, logLevel?: string): Promise<EngineMonitor> {
  return unwrap(
    await apiClient.get<ApiResponse<EngineMonitor>>(`/engines/${kind}/monitor`, { query: { log_level: logLevel } }),
  );
}

export async function getEngineConnection(kind: EngineKind): Promise<EngineConnection> {
  return unwrap(await apiClient.get<ApiResponse<EngineConnection>>(`/engines/${kind}/connection`));
}

export async function updateEngineConnection(kind: EngineKind, payload: EngineConnectionUpdatePayload): Promise<EngineConnection> {
  return unwrap(await apiClient.put<ApiResponse<EngineConnection>>(`/engines/${kind}/connection`, payload));
}

export async function getEngineDeployment(kind: EngineKind): Promise<EngineDeployment> {
  return unwrap(await apiClient.get<ApiResponse<EngineDeployment>>(`/engines/${kind}/deployment`));
}

export async function updateEngineDeployment(kind: EngineKind, payload: EngineDeploymentUpdatePayload): Promise<EngineDeployment> {
  return unwrap(await apiClient.put<ApiResponse<EngineDeployment>>(`/engines/${kind}/deployment`, payload));
}

export async function executeEngineOp(kind: EngineKind, payload: EngineOpExecutePayload): Promise<EngineOp> {
  return unwrap(await apiClient.post<ApiResponse<EngineOp>>(`/engines/${kind}/operations`, payload));
}

export async function listEngineOps(kind?: EngineKind): Promise<EngineOp[]> {
  return unwrap(await apiClient.get<ApiResponse<EngineOp[]>>("/engine-ops", { query: { engine_kind: kind } }));
}
