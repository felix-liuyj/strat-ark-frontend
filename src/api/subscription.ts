import { expectOk, unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  ChangePlanPayload,
  CheckoutResult,
  CurrentSubscription,
  Invoice,
  InvoiceDownload,
  Plan,
  PortalResult,
  UsageBar,
} from "@/types/subscription";

export async function listPlans(): Promise<Plan[]> {
  return unwrap(await apiClient.get<ApiResponse<Plan[]>>("/plans", { skipAuth: true }));
}

export async function getSubscription(): Promise<CurrentSubscription> {
  return unwrap(await apiClient.get<ApiResponse<CurrentSubscription>>("/subscription"));
}

/** 兼容旧入口：付费套餐会被后端拒绝，真实切换必须走 createCheckout。 */
export async function changePlan(payload: ChangePlanPayload): Promise<CurrentSubscription> {
  return unwrap(await apiClient.post<ApiResponse<CurrentSubscription>>("/subscription/change", payload));
}

/** 发起结账：已配 Stripe 返回 mode=checkout + checkoutUrl；未配时后端返回业务错误。 */
export async function createCheckout(payload: ChangePlanPayload): Promise<CheckoutResult> {
  return unwrap(await apiClient.post<ApiResponse<CheckoutResult>>("/subscription/checkout", payload));
}

/** 打开 Stripe 客户门户；未启用 Stripe 或无客户时返回业务错误，unwrap 抛出。 */
export async function openBillingPortal(): Promise<PortalResult> {
  return unwrap(await apiClient.post<ApiResponse<PortalResult>>("/subscription/portal"));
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
