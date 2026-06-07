import { useState } from "react";

/** 分段控件，对应设计稿 .seg（点击切换唯一 .on）。非受控。 */
export function Seg({
  options,
  defaultIndex = 0,
  large = false,
}: {
  options: string[];
  defaultIndex?: number;
  large?: boolean;
}) {
  const [active, setActive] = useState(defaultIndex);
  return (
    <div className={`seg ${large ? "seg-lg" : ""}`}>
      {options.map((label, i) => (
        <button key={label} type="button" className={i === active ? "on" : ""} onClick={() => setActive(i)}>
          {label}
        </button>
      ))}
    </div>
  );
}
