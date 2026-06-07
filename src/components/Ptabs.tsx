import { useState, type ReactNode } from "react";

export interface PtabItem {
  key: string;
  label: ReactNode;
  content: ReactNode;
}

/**
 * 页内 Tab，对应设计稿 .ptabs/.ptab/.ptab-panel。所有面板保持挂载，
 * 通过 .on 切换显隐（保留各面板内部状态），与原型行为一致。
 */
export function Ptabs({ items, defaultKey }: { items: PtabItem[]; defaultKey?: string }) {
  const [active, setActive] = useState(defaultKey ?? items[0]?.key);
  return (
    <>
      <div className="ptabs">
        {items.map((it) => (
          <button key={it.key} type="button" className={`ptab ${active === it.key ? "on" : ""}`} onClick={() => setActive(it.key)}>
            {it.label}
          </button>
        ))}
      </div>
      {items.map((it) => (
        <div key={it.key} className={`ptab-panel ${active === it.key ? "on" : ""}`}>
          {it.content}
        </div>
      ))}
    </>
  );
}
