import { useState } from "react";

interface SwitchProps {
  "aria-label"?: string;
  checked?: boolean;
  disabled?: boolean;
  defaultOn?: boolean;
  onChange?: (checked: boolean) => void;
}

/** 开关，对应设计稿 .switch；支持受控和非受控两种用法。 */
export function Switch({ checked, disabled, defaultOn = false, onChange, "aria-label": ariaLabel }: SwitchProps) {
  const [on, setOn] = useState(defaultOn);
  const active = checked ?? on;

  const toggle = () => {
    const next = !active;
    if (checked === undefined) setOn(next);
    onChange?.(next);
  };

  return (
    <button
      type="button"
      className={`switch ${active ? "on" : ""}`}
      role="switch"
      disabled={disabled}
      aria-checked={active}
      aria-label={ariaLabel}
      onClick={toggle}
    />
  );
}
