import { achievementRate, formatRate, heatmapCell } from "@/lib/metrics";
import type { GroupTotals } from "@/lib/aggregate";

function Cell({ label, totals }: { label: string; totals?: GroupTotals }) {
  const rate = totals ? achievementRate(totals.target, totals.actual) : 0;
  const { bg, fg } = heatmapCell(totals ? rate : 100);
  const hasData = !!totals && totals.count > 0;

  return (
    <div
      className="flex min-w-[104px] flex-col gap-1 rounded-lg px-3 py-2"
      style={{ background: hasData ? bg : "var(--color-track)", color: hasData ? fg : "var(--color-muted)" }}
      title={hasData ? `${label} · 목표 ${totals!.target.toFixed(1)} / 실적 ${totals!.actual.toFixed(1)}` : `${label} · 데이터 없음`}
    >
      <span className="truncate text-[11px] font-semibold opacity-90">{label}</span>
      <span className="tabular text-sm font-extrabold">{hasData ? formatRate(rate) : "—"}</span>
    </div>
  );
}

/** 담당(행) 그룹 안에 소속 팀들을 칩으로 나열하는 히트맵. */
export function GroupHeatmap({
  title,
  groups,
}: {
  title: string;
  groups: { manager: string; teams: { team: string; totals?: GroupTotals }[] }[];
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <h3 className="mb-3 text-[12.5px] font-bold uppercase tracking-wide text-muted">{title}</h3>
      <div className="flex flex-col gap-3">
        {groups.map((g) => (
          <div key={g.manager} className="flex flex-col gap-1.5 sm:flex-row sm:items-center">
            <div className="w-28 shrink-0 text-xs font-bold text-ink">{g.manager}</div>
            <div className="flex flex-1 flex-wrap gap-1.5">
              {g.teams.map((t) => (
                <Cell key={t.team} label={t.team} totals={t.totals} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <Legend />
    </div>
  );
}

/** 담당(행) x 매장구분(직영/위탁, 열) 매트릭스 히트맵. */
export function MatrixHeatmap({
  title,
  rows,
  cols,
  cellFor,
}: {
  title: string;
  rows: string[];
  cols: string[];
  cellFor: (row: string, col: string) => GroupTotals | undefined;
}) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <h3 className="mb-3 text-[12.5px] font-bold uppercase tracking-wide text-muted">{title}</h3>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[360px] border-separate border-spacing-1.5 text-xs">
          <thead>
            <tr>
              <th className="w-24 text-left text-[11px] font-semibold text-muted">담당</th>
              {cols.map((c) => (
                <th key={c} className="text-left text-[11px] font-semibold text-muted">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r}>
                <td className="text-xs font-bold text-ink">{r}</td>
                {cols.map((c) => (
                  <td key={c}>
                    <Cell label={c} totals={cellFor(r, c)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Legend />
    </div>
  );
}

function Legend() {
  return (
    <div className="mt-3 flex items-center gap-2 text-[10.5px] text-muted">
      <span>미달</span>
      <span className="h-2 w-24 rounded-full bg-gradient-to-r from-[#5db8a6] via-[#e8e0d2] to-[#cc785c]" />
      <span>초과</span>
      <span className="ml-2">· 100%(목표) 기준 발산형 스케일</span>
    </div>
  );
}
