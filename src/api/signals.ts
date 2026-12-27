import { unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type { SignalCreatePayload, SignalData, SignalListFilters } from "@/types/signals";

export async function listSignals(filters: SignalListFilters = {}): Promise<SignalData[]> {
  return unwrap(
    await apiClient.get<ApiResponse<SignalData[]>>("/signals", {
      query: { source: filters.source, status: filters.status },
    }),
  );
}

export async function createSignal(payload: SignalCreatePayload): Promise<SignalData> {
  return unwrap(await apiClient.post<ApiResponse<SignalData>>("/signals", payload));
}

export async function getSignal(signalId: number): Promise<SignalData> {
  return unwrap(await apiClient.get<ApiResponse<SignalData>>(`/signals/${signalId}`));
}

export async function approveSignal(signalId: number): Promise<SignalData> {
  return unwrap(await apiClient.post<ApiResponse<SignalData>>(`/signals/${signalId}/approve`));
}

export async function rejectSignal(signalId: number): Promise<SignalData> {
  return unwrap(await apiClient.post<ApiResponse<SignalData>>(`/signals/${signalId}/reject`));
}

export async function executeSignal(signalId: number): Promise<SignalData> {
  return unwrap(await apiClient.post<ApiResponse<SignalData>>(`/signals/${signalId}/execute`, { manualConfirmation: true }));
}
