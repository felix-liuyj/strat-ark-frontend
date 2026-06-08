import { expectOk, unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  ClearDataPayload,
  ConfigGroup,
  DataAction,
  ExportDataPayload,
  LlmConnectionTestPayload,
  LlmConnectionTestResult,
  PromptTemplate,
  PromptTemplatePayload,
  SettingsOverview,
  UpdateConfigGroupPayload,
} from "@/types/settings";

export async function getSettings(): Promise<SettingsOverview> {
  return unwrap(await apiClient.get<ApiResponse<SettingsOverview>>("/settings"));
}

export async function updateConfigGroup(payload: UpdateConfigGroupPayload): Promise<ConfigGroup> {
  return unwrap(await apiClient.put<ApiResponse<ConfigGroup>>("/settings/group", payload));
}

export async function testLlmConnection(payload: LlmConnectionTestPayload): Promise<LlmConnectionTestResult> {
  return unwrap(await apiClient.post<ApiResponse<LlmConnectionTestResult>>("/settings/llm/test", payload));
}

export async function createPromptTemplate(payload: PromptTemplatePayload): Promise<PromptTemplate> {
  return unwrap(await apiClient.post<ApiResponse<PromptTemplate>>("/settings/prompt-templates", payload));
}

export async function updatePromptTemplate(templateId: string, payload: PromptTemplatePayload): Promise<PromptTemplate> {
  return unwrap(await apiClient.put<ApiResponse<PromptTemplate>>(`/settings/prompt-templates/${templateId}`, payload));
}

export async function deletePromptTemplate(templateId: string): Promise<void> {
  expectOk(await apiClient.delete<ApiResponse<null>>(`/settings/prompt-templates/${templateId}`));
}

export async function exportData(payload: ExportDataPayload): Promise<DataAction> {
  return unwrap(await apiClient.post<ApiResponse<DataAction>>("/settings/data/export", payload));
}

export async function clearData(payload: ClearDataPayload): Promise<DataAction> {
  return unwrap(await apiClient.post<ApiResponse<DataAction>>("/settings/data/clear", payload));
}
