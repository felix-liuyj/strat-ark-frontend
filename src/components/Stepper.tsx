import { useState } from "react";
import { useT } from "@/i18n/i18n";

/**
 * 数字步进器，对应设计稿 .stepper（−/输入框/+，钳制 min..max）。非受控，
 * 可选 onChange 上报当前值（用于扩缩容确认时拼出目标副本数）。
 */
export function Stepper({
  defaultValue,
  min = 1,
  max = 12,
  onChange,
}: {
  defaultValue: number;
  min?: number;
  max?: number;
  onChange?: (value: number) => void;
}) {
  const t = useT();
  const [value, setValue] = useState(defaultValue);
  const clamp = (v: number) => Math.max(min, Math.min(max, v));
  const update = (next: number) => {
    const clamped = clamp(next);
    setValue(clamped);
    onChange?.(clamped);
  };

  return (
    <div className="stepper">
      <button type="button" onClick={() => update(value - 1)} aria-label={t("a11y.decrease")}>
        −
      </button>
      <input
        value={value}
        inputMode="numeric"
        onChange={(e) => {
          const parsed = parseInt(e.target.value, 10);
          update(Number.isNaN(parsed) ? min : parsed);
        }}
      />
      <button type="button" onClick={() => update(value + 1)} aria-label={t("a11y.increase")}>
        +
      </button>
    </div>
  );
}
