import type { ApiResponse } from "@/types/api";

const SUCCESS_CODE = "0000";

export function unwrap<T>(response: ApiResponse<T>): T {
  if (response.code !== SUCCESS_CODE || response.data === null) throw new Error(response.message);
  return response.data;
}

/** 无数据返回的写操作：成功族业务码（00xx）放行，错误码（2xxx/3xxx）抛 message。 */
export function expectOk(response: ApiResponse<unknown>): void {
  if (!response.code.startsWith("00")) throw new Error(response.message);
}
