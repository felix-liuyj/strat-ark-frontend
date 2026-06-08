export interface ApiResponse<T> {
  code: string;
  data: T | null;
  message: string;
}

/** 分页响应数据（对齐 libs/response.BasePaginationResponseDataType）。 */
export interface Pagination<T> {
  total: number;
  pageNo: number;
  pageSize: number;
  hasMore: boolean;
  items: T[];
}
