import { unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  NotificationChannel,
  NotificationChannelCreatePayload,
  NotificationChannelUpdatePayload,
  NotificationTestResult,
} from "@/types/notifications";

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
