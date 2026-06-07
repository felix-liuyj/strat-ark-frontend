import type { ReactNode } from "react";

/** 表单字段容器，对应设计稿 .fg。full=true 占满整行（grid-column:1/-1）。 */
export function FG({ label, full, children }: { label: ReactNode; full?: boolean; children: ReactNode }) {
  return (
    <div className="fg" style={full ? { gridColumn: "1/-1" } : undefined}>
      <label>{label}</label>
      {children}
    </div>
  );
}

export function TextField({
  label,
  value,
  full,
  password,
}: {
  label: ReactNode;
  value: string;
  full?: boolean;
  password?: boolean;
}) {
  return (
    <FG label={label} full={full}>
      <input type={password ? "password" : undefined} defaultValue={value} />
    </FG>
  );
}

export function SelectField({
  label,
  options,
  selected = 0,
  full,
}: {
  label: ReactNode;
  options: string[];
  selected?: number;
  full?: boolean;
}) {
  return (
    <FG label={label} full={full}>
      <select defaultValue={options[selected]}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </FG>
  );
}
