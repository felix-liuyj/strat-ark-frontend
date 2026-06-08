import { expectOk, unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  ChangePlanPayload,
  CurrentSubscription,
  Invoice,
  InvoiceDownload,
  Plan,
  UsageBar,
} from "@/types/subscription";

export async function listPlans(): Promise<Plan[]> {
  return unwrap(await apiClient.get<ApiResponse<Plan[]>>("/plans", { skipAuth: true }));
}

export async function getSubscription(): Promise<CurrentSubscription> {
  return unwrap(await apiClient.get<ApiResponse<CurrentSubscription>>("/subscription"));
}

export async function changePlan(payload: ChangePlanPayload): Promise<CurrentSubscription> {
  return unwrap(await apiClient.post<ApiResponse<CurrentSubscription>>("/subscription/change", payload));
}

export async function cancelSubscription(): Promise<void> {
  expectOk(await apiClient.post<ApiResponse<null>>("/subscription/cancel"));
}

export async function getUsage(): Promise<UsageBar[]> {
  return unwrap(await apiClient.get<ApiResponse<UsageBar[]>>("/subscription/usage"));
}

export async function listInvoices(): Promise<Invoice[]> {
  return unwrap(await apiClient.get<ApiResponse<Invoice[]>>("/invoices"));
}

export async function downloadInvoice(invoiceId: number): Promise<InvoiceDownload> {
  return unwrap(await apiClient.get<ApiResponse<InvoiceDownload>>(`/invoices/${invoiceId}/download`));
}
