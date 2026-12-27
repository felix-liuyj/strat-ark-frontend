import { useState } from "react";

/** 分段控件，对应设计稿 .seg（点击切换唯一 .on）。默认非受控；传 index 即受控，onChange 通知选中变化。 */
export function Seg({
  options,
  defaultIndex = 0,
  large = false,
  index,
  onChange,
}: {
  options: string[];
  defaultIndex?: number;
  large?: boolean;
  index?: number;
  onChange?: (index: number) => void;
}) {
  const [inner, setInner] = useState(defaultIndex);
  const active = index ?? inner;
  const select = (i: number) => {
    setInner(i);
    onChange?.(i);
  };
  return (
    <div className={`seg ${large ? "seg-lg" : ""}`}>
      {options.map((label, i) => (
        <button key={label} type="button" aria-pressed={i === active} className={i === active ? "on" : ""} onClick={() => select(i)}>
          {label}
        </button>
      ))}
    </div>
  );
}
