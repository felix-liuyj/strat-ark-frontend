import { expectOk, unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  NotificationChannel,
  NotificationChannelCreatePayload,
  NotificationChannelUpdatePayload,
  NotificationItem,
  NotificationList,
  NotificationSubscription,
  NotificationSubscriptionUpdatePayload,
  NotificationTestResult,
  NotificationType,
} from "@/types/notifications";

export async function listNotifications(notifType?: NotificationType, unreadOnly = false): Promise<NotificationList> {
  return unwrap(
    await apiClient.get<ApiResponse<NotificationList>>("/notifications", {
      query: { notif_type: notifType, unread_only: unreadOnly },
    }),
  );
}

export async function markNotificationRead(notificationId: number): Promise<NotificationItem> {
  return unwrap(await apiClient.post<ApiResponse<NotificationItem>>(`/notifications/${notificationId}/read`));
}

export async function markAllNotificationsRead(): Promise<number> {
  const response = await apiClient.post<ApiResponse<{ updated: number }>>("/notifications/read-all");
  expectOk(response);
  return response.data?.updated ?? 0;
}

export async function listNotificationChannels(): Promise<NotificationChannel[]> {
  return unwrap(await apiClient.get<ApiResponse<NotificationChannel[]>>("/notification-channels"));
}

export async function createNotificationChannel(payload: NotificationChannelCreatePayload): Promise<NotificationChannel> {
  return unwrap(await apiClient.post<ApiResponse<NotificationChannel>>("/notification-channels", payload));
}

export async function updateNotificationChannel(channelId: number, payload: NotificationChannelUpdatePayload): Promise<NotificationChannel> {
  return unwrap(await apiClient.put<ApiResponse<NotificationChannel>>(`/notification-channels/${channelId}`, payload));
}

export async function deleteNotificationChannel(channelId: number): Promise<void> {
  expectOk(await apiClient.delete<ApiResponse<unknown>>(`/notification-channels/${channelId}`));
}

export async function sendNotificationChannelTest(channelId: number, version: string): Promise<NotificationTestResult> {
  return unwrap(await apiClient.post<ApiResponse<NotificationTestResult>>(`/notification-channels/${channelId}/test`, { version }));
}

export async function getNotificationSubscriptions(): Promise<NotificationSubscription[]> {
  return unwrap(await apiClient.get<ApiResponse<NotificationSubscription[]>>("/notification-subscriptions"));
}

export async function updateNotificationSubscriptions(payload: NotificationSubscriptionUpdatePayload): Promise<void> {
  expectOk(await apiClient.put<ApiResponse<unknown>>("/notification-subscriptions", payload));
}
