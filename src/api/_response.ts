import type { ApiResponse } from "@/types/api";

const SUCCESS_CODE = "0000";

export function unwrap<T>(response: ApiResponse<T>): T {
  if (response.code !== SUCCESS_CODE || response.data === null) throw new Error(response.message);
  return response.data;
}
