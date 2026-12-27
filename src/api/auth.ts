import { expectOk, unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";
import type {
  AuthTokens,
  LoginPayload,
  OAuthExchangePayload,
  OtpPayload,
  PasswordResetPayload,
  ProfileUpdatePayload,
  RegisterPayload,
  UserProfile,
} from "@/types/auth";

const NO_AUTH = { skipAuth: true } as const;

export class VerificationRequired extends Error {
  constructor(readonly challenge: string) {
    super("user.twoFactorSection");
  }
}

type LoginResult = AuthTokens | { challenge: string };

function loginResult(response: ApiResponse<LoginResult>): AuthTokens {
  if (response.code === "2107" && response.data && "challenge" in response.data) {
    throw new VerificationRequired(response.data.challenge);
  }
  const result = unwrap(response);
  if (!("accessToken" in result)) throw new Error("login.failed");
  return result;
}

export async function verifyLogin(challenge: string, totpCode: string): Promise<AuthTokens> {
  return unwrap(await apiClient.post<ApiResponse<AuthTokens>>("/auth/login/verification", { challenge, totpCode }, NO_AUTH));
}

export async function requestOtp(payload: OtpPayload): Promise<void> {
  expectOk(await apiClient.post<ApiResponse<null>>("/auth/otp", payload, NO_AUTH));
}

export async function login(payload: LoginPayload): Promise<AuthTokens> {
  return loginResult(await apiClient.post<ApiResponse<LoginResult>>("/auth/login", payload, NO_AUTH));
}

export async function exchangeOAuthCode(payload: OAuthExchangePayload): Promise<AuthTokens> {
  return loginResult(await apiClient.post<ApiResponse<LoginResult>>("/oauth/exchange", payload, NO_AUTH));
}

export async function register(payload: RegisterPayload): Promise<AuthTokens> {
  return unwrap(await apiClient.post<ApiResponse<AuthTokens>>("/auth/register", payload, NO_AUTH));
}

export async function resetPassword(payload: PasswordResetPayload): Promise<void> {
  expectOk(await apiClient.post<ApiResponse<null>>("/auth/password/reset", payload, NO_AUTH));
}

/** 登出：吊销 refresh token（后端幂等，失败也不影响本地清理）。 */
export async function logout(refreshToken: string): Promise<void> {
  expectOk(await apiClient.post<ApiResponse<null>>("/auth/logout", { refreshToken }, NO_AUTH));
}

export async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
  expectOk(await apiClient.put<ApiResponse<null>>("/auth/password", { oldPassword, newPassword }));
}

export async function fetchMe(): Promise<UserProfile> {
  return unwrap(await apiClient.get<ApiResponse<UserProfile>>("/auth/me"));
}

export async function updateProfile(payload: ProfileUpdatePayload): Promise<UserProfile> {
  return unwrap(await apiClient.put<ApiResponse<UserProfile>>("/auth/profile", payload));
}
