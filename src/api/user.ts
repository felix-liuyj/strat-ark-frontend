import { expectOk, unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  ApiKey,
  ApiKeyCreated,
  ApiKeyCreatePayload,
  OAuthBindPayload,
  OAuthBinding,
  OAuthProvider,
  TwoFactor,
  TwoFactorSetup,
  TwoFactorUpdatePayload,
  UserSession,
} from "@/types/user";

export async function listApiKeys(): Promise<ApiKey[]> {
  return unwrap(await apiClient.get<ApiResponse<ApiKey[]>>("/user/api-keys"));
}

export async function createApiKey(payload: ApiKeyCreatePayload): Promise<ApiKeyCreated> {
  return unwrap(await apiClient.post<ApiResponse<ApiKeyCreated>>("/user/api-keys", payload));
}

export async function revokeApiKey(keyId: number): Promise<void> {
  expectOk(await apiClient.post<ApiResponse<null>>(`/user/api-keys/${keyId}/revoke`));
}

export async function listOAuthBindings(): Promise<OAuthBinding[]> {
  return unwrap(await apiClient.get<ApiResponse<OAuthBinding[]>>("/user/oauth-bindings"));
}

export async function bindOAuth(payload: OAuthBindPayload): Promise<OAuthBinding> {
  return unwrap(await apiClient.post<ApiResponse<OAuthBinding>>("/user/oauth-bindings/bind", payload));
}

export async function unbindOAuth(provider: OAuthProvider, password: string): Promise<void> {
  expectOk(await apiClient.post<ApiResponse<null>>(`/user/oauth-bindings/${provider}/unbind`, { password }));
}

export async function listSessions(): Promise<UserSession[]> {
  return unwrap(await apiClient.get<ApiResponse<UserSession[]>>("/user/sessions"));
}

export async function logoutSession(sessionId: number): Promise<void> {
  expectOk(await apiClient.post<ApiResponse<null>>(`/user/sessions/${sessionId}/logout`));
}

export async function logoutAllSessions(): Promise<void> {
  expectOk(await apiClient.post<ApiResponse<null>>("/user/sessions/logout-all"));
}

export async function getTwoFactor(): Promise<TwoFactor> {
  return unwrap(await apiClient.get<ApiResponse<TwoFactor>>("/user/two-factor"));
}

export async function setupTwoFactor(): Promise<TwoFactorSetup> {
  return unwrap(await apiClient.post<ApiResponse<TwoFactorSetup>>("/user/two-factor/setup"));
}

export async function updateTwoFactor(payload: TwoFactorUpdatePayload): Promise<TwoFactor> {
  return unwrap(await apiClient.put<ApiResponse<TwoFactor>>("/user/two-factor", payload));
}
