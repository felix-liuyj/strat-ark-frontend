import { useState } from "react";

/** 开关，对应设计稿 .switch（点击切换 .on）。非受控，自管状态。 */
export function Switch({ defaultOn = false, "aria-label": ariaLabel }: { defaultOn?: boolean; "aria-label"?: string }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <button
      type="button"
      className={`switch ${on ? "on" : ""}`}
      role="switch"
      aria-checked={on}
      aria-label={ariaLabel}
      onClick={() => setOn((v) => !v)}
    />
  );
}
