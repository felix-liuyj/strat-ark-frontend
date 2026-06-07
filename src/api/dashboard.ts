import { unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type { DashboardOverview } from "@/types/dashboard";

export async function getDashboardOverview(): Promise<DashboardOverview> {
  return unwrap(await apiClient.get<ApiResponse<DashboardOverview>>("/dashboard/overview"));
}
