import { useCallback, useEffect, useRef, useState, type ReactElement } from "react";

interface FlashState {
  msg: string;
  cls: string;
  show: boolean;
}

export interface FlashApi {
  /** 触发一次行内提示。cls: "" 成功(绿) | "muted" 进行中(灰)。对应设计稿 .act-flash。 */
  flash: (msg: string, cls?: string) => void;
  node: ReactElement;
}

/** 行内动作提示（设计稿 flash()）：写入文案 → 下一帧加 .show → 2.6s 后淡出。 */
export function useFlash(): FlashApi {
  const [state, setState] = useState<FlashState>({ msg: "", cls: "", show: false });
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const raf = useRef<number>();

  const flash = useCallback((msg: string, cls = "") => {
    if (raf.current) cancelAnimationFrame(raf.current);
    setState({ msg, cls, show: false });
    raf.current = requestAnimationFrame(() => setState({ msg, cls, show: true }));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState((prev) => ({ ...prev, show: false })), 2600);
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (raf.current) cancelAnimationFrame(raf.current);
    },
    [],
  );

  const node = <span className={`act-flash ${state.cls} ${state.show ? "show" : ""}`.replace(/\s+/g, " ").trim()}>{state.msg}</span>;
  return { flash, node };
}
