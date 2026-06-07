import { createContext, useContext } from "react";

export interface ShellApi {
  toggleMobile: () => void;
}

export const ShellContext = createContext<ShellApi | null>(null);

const NOOP_SHELL: ShellApi = { toggleMobile: () => {} };

/** 容忍无 Provider 的场景（如独立的登录页复用 Topbar），返回空操作。 */
export function useShell(): ShellApi {
  return useContext(ShellContext) ?? NOOP_SHELL;
}
