import { sessionScope } from "@/auth/session";
import { expectOk, unwrap } from "@/api/_response";
import { apiClient } from "@/config/api-client";
import type { ApiResponse } from "@/types/api";

/** OSS 预签名响应，对齐 responses/common/oss.py。 */
export interface OssPresignResult {
  expiresIn?: number;
  forbidOverwrite?: boolean;
  objectKey: string;
  uploadUrl: string;
  publicUrl: string;
  fileUrl: string;
  ossPath: string;
  contentType: string;
}

/** 上传目录白名单（对齐 libs/upload_rules.py，每个目录绑定允许扩展名）。 */
export const OSS_DIRECTORY_RULES = {
  avatars: ["jpg", "jpeg", "png", "webp"],
  banners: ["jpg", "jpeg", "png", "webp"],
  common: ["jpg", "jpeg", "png", "webp", "pdf"],
  exports: ["csv", "dxf", "json", "pdf", "xlsx", "zip"],
  materials: ["doc", "docx", "pdf"],
  reports: ["csv", "json", "pdf", "xlsx"],
  strategies: ["py", "txt", "zip"],
} as const;

export type OssDirectory = keyof typeof OSS_DIRECTORY_RULES;

/** 常规上传大小上限（与 OSS 直传配合的前置约束，超限直接拦截不发起 presign）。 */
export const OSS_MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export type OssFileError = "extension" | "size" | null;

/** 前置校验：扩展名是否命中目录白名单、大小是否超限。返回错误类别，由调用方映射 i18n 文案。 */
export function validateFileForDirectory(file: File, directory: OssDirectory): OssFileError {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!extension || !(OSS_DIRECTORY_RULES[directory] as readonly string[]).includes(extension)) return "extension";
  if (!file.size || file.size > OSS_MAX_UPLOAD_BYTES) return "size";
  return null;
}

export async function presignOssUpload(
  directory: OssDirectory, filename: string, contentType: string, size: number, sha256: string,
): Promise<OssPresignResult> {
  return unwrap(
    await apiClient.post<ApiResponse<OssPresignResult>>("/common/oss/presign", { directory, filename, contentType, size, sha256 }),
  );
}

export async function confirmOssUpload(ossPath: string): Promise<void> {
  expectOk(await apiClient.post<ApiResponse<null>>("/common/oss/confirm", { ossPath }));
}

/** 完整直传链路：presign → PUT 直传 OSS（带签名 Content-Type 与 public-read ACL）→ confirm。
    返回可入库的 publicUrl。文件合法性请先经 validateFileForDirectory 校验。 */
export async function uploadFileToOss(file: File, directory: OssDirectory): Promise<string> {
  if (validateFileForDirectory(file, directory)) throw new Error("Invalid upload");
  const scope = sessionScope();
  const checkOwner = () => {
    if (!scope || sessionScope() !== scope) throw new Error("Session changed");
  };
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  checkOwner();
  const presign = await presignOssUpload(directory, file.name, file.type, file.size, hash);
  checkOwner();
  const response = await fetch(presign.uploadUrl, {
    method: "PUT",
    signal: AbortSignal.timeout(60_000),
    credentials: "omit",
    redirect: "error",
    referrerPolicy: "no-referrer",
    headers: {
      "Content-Type": presign.contentType,
      "x-oss-object-acl": "public-read",
      ...(presign.forbidOverwrite ? { "x-oss-forbid-overwrite": "true" } : {}),
    },
    body: file,
  });
  if (!response.ok) throw new Error(`OSS upload failed: HTTP ${response.status}`);
  checkOwner();
  await confirmOssUpload(presign.ossPath);
  checkOwner();
  return presign.publicUrl;
}
