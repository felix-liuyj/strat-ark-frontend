import { unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  ExchangeConnectionTestPayload,
  ExchangeConnectionTestResult,
} from "@/types/exchanges";

export async function testExchangeCredentials(
  payload: ExchangeConnectionTestPayload,
): Promise<ExchangeConnectionTestResult> {
  return unwrap(await apiClient.post<ApiResponse<ExchangeConnectionTestResult>>("/exchanges/test", payload));
}
