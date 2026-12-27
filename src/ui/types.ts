import type { ReactNode } from "react";
import type { Tone, ToastType } from "@/ui/icons";

export interface ModalButton {
  label: string;
  primary?: boolean;
  danger?: boolean;
  /** 返回 false 可阻止关闭弹窗（用于「测试连接」等保持打开的动作）。 */
  onClick?: () => boolean | void | Promise<boolean | void>;
}

export interface ModalOptions {
  title: string;
  subtitle?: string;
  tone?: Tone;
  size?: "md" | "lg";
  noIcon?: boolean;
  icon?: ReactNode;
  content?: ReactNode;
  buttons?: ModalButton[];
}

export interface ConfirmOptions {
  title: string;
  subtitle?: string;
  body?: ReactNode;
  okText?: string;
  cancelText?: string;
  danger?: boolean;
  tone?: Tone;
  onConfirm?: () => void | Promise<void>;
  toast?: string;
}

export interface ToastItem {
  id: number;
  msg: string;
  type: ToastType;
}

export interface UIApi {
  modal: (options: ModalOptions) => void;
  confirm: (options: ConfirmOptions) => void;
  toast: (msg: string, type?: ToastType) => void;
  close: () => void;
}
