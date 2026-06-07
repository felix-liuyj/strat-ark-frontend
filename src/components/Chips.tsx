import { useState } from "react";

/** 标签组，对应设计稿 .chips（multi 多选 / 否则单选；点击切换 .on）。非受控。 */
export function Chips({ items, multi = false, defaultOn }: { items: string[]; multi?: boolean; defaultOn?: string[] }) {
  const [on, setOn] = useState<Set<string>>(() => new Set(defaultOn ?? (multi ? items : [])));

  const toggle = (item: string) => {
    setOn((prev) => {
      const next = new Set(multi ? prev : []);
      if (prev.has(item)) {
        if (multi) next.delete(item);
        // 单选模式下点击已选项 → 取消（与原型一致：toggle .on）
      } else {
        next.add(item);
      }
      return next;
    });
  };

  return (
    <div className="chips">
      {items.map((item) => (
        <span key={item} className={`chip ${on.has(item) ? "on" : ""}`} onClick={() => toggle(item)} role="button">
          {item}
        </span>
      ))}
    </div>
  );
}
