import { apiClient } from "@/config/api-client";
import type {
  NotificationChannel,
  NotificationChannelCreatePayload,
  NotificationChannelUpdatePayload,
  NotificationTestResult,
} from "@/types/notifications";

interface ApiResponse<T> {
  code: string;
  data: T | null;
  message: string;
}

const SUCCESS_CODE = "0000";

function unwrap<T>(response: ApiResponse<T>): T {
  if (response.code !== SUCCESS_CODE || response.data === null) throw new Error(response.message);
  return response.data;
}

export async function listNotificationChannels(): Promise<NotificationChannel[]> {
  return unwrap(await apiClient.get<ApiResponse<NotificationChannel[]>>("/notification-channels"));
}

export async function createNotificationChannel(
  payload: NotificationChannelCreatePayload,
): Promise<NotificationChannel> {
  return unwrap(await apiClient.post<ApiResponse<NotificationChannel>>("/notification-channels", payload));
}

export async function updateNotificationChannel(
  channelId: number,
  payload: NotificationChannelUpdatePayload,
): Promise<NotificationChannel> {
  return unwrap(await apiClient.put<ApiResponse<NotificationChannel>>(`/notification-channels/${channelId}`, payload));
}

export async function sendNotificationChannelTest(channelId: number): Promise<NotificationTestResult> {
  return unwrap(await apiClient.post<ApiResponse<NotificationTestResult>>(`/notification-channels/${channelId}/test`));
}
