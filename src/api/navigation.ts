import { unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type { NavigationCounts } from "@/types/navigation";

export async function getNavigationCounts(signal?: AbortSignal): Promise<NavigationCounts> {
  return unwrap(await apiClient.get<ApiResponse<NavigationCounts>>("/navigation/counts", { signal }));
}
