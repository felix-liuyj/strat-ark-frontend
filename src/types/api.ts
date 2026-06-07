export interface ApiResponse<T> {
  code: string;
  data: T | null;
  message: string;
}
