import { unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type { LlmConnectionTestPayload, LlmConnectionTestResult } from "@/types/settings";

export async function testLlmConnection(
  payload: LlmConnectionTestPayload,
): Promise<LlmConnectionTestResult> {
  return unwrap(await apiClient.post<ApiResponse<LlmConnectionTestResult>>("/settings/llm/test", payload));
}
