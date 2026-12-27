import type { BotAction } from "@/types/bots";
import { expectOk, unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  BotAiSummary,
  BotCreatePayload,
  BotDetail,
  BotLifecycle,
  BotListItem,
  BotLiveEnable,
  BotLogEntry,
  BotPosition,
  BotRiskStatus,
  BotSettingsPayload,
  BotTrade,
  BotUpdatePayload,
} from "@/types/bots";

export async function listBots(): Promise<BotListItem[]> {
  return unwrap(await apiClient.get<ApiResponse<BotListItem[]>>("/bots"));
}

export async function createBot(payload: BotCreatePayload): Promise<BotDetail> {
  return unwrap(await apiClient.post<ApiResponse<BotDetail>>("/bots", payload));
}

export async function getBot(botId: number): Promise<BotDetail> {
  return unwrap(await apiClient.get<ApiResponse<BotDetail>>(`/bots/${botId}`));
}

export async function updateBot(botId: number, payload: BotUpdatePayload): Promise<BotDetail> {
  return unwrap(await apiClient.put<ApiResponse<BotDetail>>(`/bots/${botId}`, payload));
}

export async function updateBotSettings(botId: number, payload: BotSettingsPayload): Promise<BotDetail> {
  return unwrap(await apiClient.put<ApiResponse<BotDetail>>(`/bots/${botId}/settings`, payload));
}

export async function deleteBot(botId: number): Promise<void> {
  expectOk(await apiClient.delete<ApiResponse<null>>(`/bots/${botId}`));
}

export async function startBot(botId: number, action: BotAction = {}): Promise<BotLifecycle> {
  return unwrap(await apiClient.post<ApiResponse<BotLifecycle>>(`/bots/${botId}/start`, action));
}

export async function stopBot(botId: number): Promise<BotLifecycle> {
  return unwrap(await apiClient.post<ApiResponse<BotLifecycle>>(`/bots/${botId}/stop`));
}

export async function restartBot(botId: number, action: BotAction = {}): Promise<BotLifecycle> {
  return unwrap(await apiClient.post<ApiResponse<BotLifecycle>>(`/bots/${botId}/restart`, action));
}

export async function enableBotLive(botId: number, action: BotAction = {}): Promise<BotLiveEnable> {
  return unwrap(await apiClient.post<ApiResponse<BotLiveEnable>>(`/bots/${botId}/live-enable`, action));
}

export async function getBotTrades(botId: number): Promise<BotTrade[]> {
  return unwrap(await apiClient.get<ApiResponse<BotTrade[]>>(`/bots/${botId}/trades`));
}

export async function getBotPositions(botId: number): Promise<BotPosition[]> {
  return unwrap(await apiClient.get<ApiResponse<BotPosition[]>>(`/bots/${botId}/positions`));
}

export async function getBotLogs(botId: number, level?: string): Promise<BotLogEntry[]> {
  return unwrap(await apiClient.get<ApiResponse<BotLogEntry[]>>(`/bots/${botId}/logs`, { query: { level } }));
}

export async function getBotAiSummary(botId: number): Promise<BotAiSummary> {
  return unwrap(await apiClient.get<ApiResponse<BotAiSummary>>(`/bots/${botId}/ai-summary`));
}

export async function getBotRiskStatus(botId: number): Promise<BotRiskStatus> {
  return unwrap(await apiClient.get<ApiResponse<BotRiskStatus>>(`/bots/${botId}/risk-status`));
}
