import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useT } from "@/i18n/i18n";
import { Seg } from "@/components/Seg";

const windows = ["1D", "7D", "30D", "90D", "1Y"];
const days = [1, 7, 30, 90, 365];

function BalanceChart({ points }: { points: [number, number][] }) {
  const t = useT();
  const [selected, setSelected] = useState<number | null>(null);
  const last = points.length - 1;
  const index = Math.min(selected ?? last, last);
  const [time, amount] = points[index];
  const values = points.map(([, value]) => value);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const start = points[0][0];
  const span = points[last][0] - start || 1;
  const x = (stamp: number) => 4 + 592 * (stamp - start) / span;
  const y = (value: number) => high === low ? 80 : 150 - 140 * (value - low) / (high - low);
  const date = (stamp: number) => new Date(stamp * 1000).toLocaleString([], {
    month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false,
  });
  const label = date(time) + " · " + amount.toLocaleString(undefined, { minimumFractionDigits: 2 }) + " USDT";
  return (
    <div className="balance-chart">
      <output className="mono">{label}</output>
      <svg viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden="true">
        {[10, 80, 150].map((line) => <path key={line} d={`M0 ${line}H600`} stroke="var(--line)" />)}
        <polyline points={points.map(([at, value]) => x(at) + "," + y(value)).join(" ")}
          stroke="var(--brand)" fill="none" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <line x1={x(time)} x2={x(time)} y1="0" y2="160" stroke="currentColor" strokeDasharray="3 4" />
        <circle cx={x(time)} cy={y(amount)} r="4" fill="var(--brand)" />
      </svg>
      <div className="tiny muted"><span>{date(start)}</span><span>{date(points[last][0])}</span></div>
      <input type="range" aria-label={t("dashboard.sample")} aria-valuetext={label} min={0} max={last}
        value={index} onChange={(event) => setSelected(Number(event.target.value))} />
    </div>
  );
}

export function BalanceHistory({ history }: { history: [number, number][] }) {
  const t = useT();
  const [params, setParams] = useSearchParams();
  const selected = windows.indexOf(params.get("period") ?? "");
  const index = selected < 0 ? 2 : selected;
  const start = Date.now() / 1000 - days[index] * 86400;
  const points = history.filter(([time]) => time >= start);
  return (
    <div className="panel card" data-rise data-order={3}>
      <div className="card-head">
        <h3>{t("dashboard.equityCurve")}</h3>
        <Seg options={windows} index={index} onChange={(next) => {
          const query = new URLSearchParams(params);
          query.set("period", windows[next]);
          setParams(query, { replace: true });
        }} />
      </div>
      {points.length > 1 ? <BalanceChart key={index} points={points} /> : (
        <div className="balance-empty tiny muted">
          {t("dashboard.waiting")}
          <Link to="/exchanges" className="btn btn-ghost btn-sm">{t("dashboard.syncBalance")}</Link>
        </div>
      )}
    </div>
  );
}
