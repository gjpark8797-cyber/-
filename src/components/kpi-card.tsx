export function KpiCard({
  label,
  value,
  sub,
  subTone = "good",
}: {
  label: string;
  value: string;
  sub?: string;
  subTone?: "good" | "warn" | "crit";
}) {
  const subColor =
    subTone === "good" ? "text-good" : subTone === "warn" ? "text-warn" : "text-crit";

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <div className="text-[11.5px] font-semibold text-muted">{label}</div>
      <div className="display-serif tabular mt-2 text-[28px] leading-none text-ink">{value}</div>
      {sub ? <div className={`mt-2 text-xs font-semibold ${subColor}`}>{sub}</div> : null}
    </div>
  );
}
