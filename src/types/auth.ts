/** 后端 /auth 域契约类型（camelCase，对齐 responses/auth.py）。 */

/** 后端 UserProfileResponseData.userType 原始取值（对齐 models.account.UserTypeEnum）；前端经 auth.tsx mapRole 收敛为 Role（"admin" | "user"）。 */
export type UserType = "admin" | "staff" | "client" | "guest";
export type PlanCode = "free" | "pro" | "team";
export type OAuthProvider = "google" | "microsoft";

/** 后端 UserProfileResponseData。 */
export interface UserProfile {
  id: number;
  email: string;
  displayName: string;
  userType: UserType;
  plan: PlanCode;
  isAdmin: boolean;
  isVerified: boolean;
  avatarUrl: string | null;
}

/** 登录 / 注册 / 刷新统一返回结构。 */
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: UserProfile;
}

export type OtpPurpose = "register" | "reset";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface OAuthExchangePayload {
  provider: OAuthProvider;
  code: string;
  redirectUri: string;
  codeVerifier: string;
}

export interface RegisterPayload {
  email: string;
  password: string;
  displayName: string;
  otp: string;
}

export interface OtpPayload {
  email: string;
  purpose: OtpPurpose;
}

export interface PasswordResetPayload {
  email: string;
  otp: string;
  newPassword: string;
}

export interface ProfileUpdatePayload {
  displayName: string;
  avatarUrl?: string | null;
}
