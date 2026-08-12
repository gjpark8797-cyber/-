import { getSupabaseClient } from "@/lib/supabase";
import type { StorePerformance } from "@/lib/types";
import { achievementRate, average, formatRate, sum } from "@/lib/metrics";
import { groupTotals, managerTeamMap } from "@/lib/aggregate";
import { generateMockStores, generateHourlyTrend } from "@/lib/mock-data";
import { KpiCard } from "@/components/kpi-card";
import { GroupHeatmap, MatrixHeatmap } from "@/components/heatmap";
import { ProductCharts, type ManagerAgg } from "@/components/product-charts";
import { TrendChart } from "@/components/control-room/trend-chart";
import { AlertList, type AlertItem } from "@/components/control-room/alerts";

export const revalidate = 0;

async function loadStores(): Promise<{ rows: StorePerformance[]; usingMock: boolean }> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("psm_store_performance")
      .select("*")
      .order("manager", { ascending: true });

    if (error || !data || data.length === 0) {
      return { rows: generateMockStores(), usingMock: true };
    }
    return { rows: data as StorePerformance[], usingMock: false };
  } catch {
    return { rows: generateMockStores(), usingMock: true };
  }
}

const STORE_TYPES = ["직영", "위탁"];

export default async function DashboardHomePage() {
  const { rows, usingMock } = await loadStores();

  if (rows.length === 0) {
    return (
      <div className="mx-auto max-w-md px-6 py-16 text-center">
        <div className="rounded-xl border border-border bg-surface p-6">
          <h1 className="text-base font-bold">데이터가 없습니다</h1>
          <p className="mt-2 text-sm text-muted">
            데이터 관리 화면에서 매장을 추가하거나 엑셀을 업로드해주세요.
          </p>
        </div>
      </div>
    );
  }

  const totalTarget = sum(rows.map((r) => r.target));
  const totalWireless = sum(rows.map((r) => r.wireless_total));
  const avgArpu = average(rows.map((r) => r.arpu));
  const overallRate = achievementRate(totalTarget, totalWireless);
  const rateDeltaPt = Number.isFinite(overallRate) ? Math.round(overallRate - 100) : 0;

  const teamTotals = groupTotals(rows, (r) => r.team);
  const managerTeams = managerTeamMap(rows);
  const groupHeatmapData = Array.from(managerTeams.entries()).map(([manager, teams]) => ({
    manager,
    teams: teams.map((team) => ({ team, totals: teamTotals.get(team) })),
  }));

  const managerStoreTypeTotals = groupTotals(rows, (r) => `${r.manager}||${r.store_type}`);
  const managers = Array.from(managerTeams.keys());

  const managerAgg: ManagerAgg[] = managers.map((manager) => {
    const managerRows = rows.filter((r) => r.manager === manager);
    return {
      manager,
      wireless: sum(managerRows.map((r) => r.wireless_total)),
      line010: sum(managerRows.map((r) => r.line_010)),
      mno: sum(managerRows.map((r) => r.mno)),
      mvno: sum(managerRows.map((r) => r.mvno)),
      broadband: sum(managerRows.map((r) => r.broadband)),
      iptv: sum(managerRows.map((r) => r.iptv)),
    };
  });

  const alerts: AlertItem[] = rows
    .map((r) => ({ row: r, rate: achievementRate(r.target, r.wireless_total) }))
    .filter((x) => Number.isFinite(x.rate) && x.rate < 90)
    .sort((a, b) => a.rate - b.rate)
    .slice(0, 4)
    .map(({ row, rate }) => ({
      storeName: row.store_name,
      reason: `목표대비 ${formatRate(rate)} · ${row.manager}`,
      level: rate < 70 ? "crit" : "warn",
    }));

  const hourlyTrend = generateHourlyTrend();

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      {usingMock && (
        <div className="mb-5 rounded-lg border border-border bg-surface px-4 py-2.5 text-[12.5px] text-muted">
          Supabase 미연결 — 샘플 데이터로 화면을 표시하고 있습니다.{" "}
          <code className="rounded bg-surface-2 px-1 py-0.5 text-[11px]">.env.local</code> 설정 후 새로고침하면
          실데이터로 자동 전환됩니다.
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            목표 달성률 · 전사 누적
          </div>
          <div className="display-serif tabular mt-1 text-[56px] leading-none text-ink">
            {formatRate(overallRate)}
          </div>
          <div
            className={`mt-2 text-[13px] font-semibold ${rateDeltaPt >= 0 ? "text-good" : "text-crit"}`}
          >
            목표 {totalTarget.toFixed(1)} 대비 실적 {totalWireless.toFixed(1)} (
            {rateDeltaPt >= 0 ? "+" : ""}
            {rateDeltaPt}%p)
          </div>
        </div>
        <span className="tabular text-xs text-muted">매장 {rows.length}개 기준</span>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KpiCard label="목표 합계" value={totalTarget.toFixed(1)} sub={`매장 ${rows.length}개 합계`} subTone="warn" />
        <KpiCard label="무선 총 판매" value={totalWireless.toFixed(1)} sub="전체 합계" subTone="good" />
        <KpiCard label="평균 ARPU" value={`${Math.round(avgArpu).toLocaleString()}원`} sub="매장 평균" subTone="warn" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-[2.1fr_1fr]">
        <div className="rounded-xl bg-surface-dark p-5">
          <h3 className="mb-3 text-[11px] font-bold uppercase tracking-wide text-on-dark-soft">
            시간대별 개통 추이 (08:00–19:00, 샘플)
          </h3>
          <TrendChart data={hourlyTrend} />
        </div>
        <div className="rounded-xl bg-surface-dark p-5">
          <h3 className="mb-1 text-[11px] font-bold uppercase tracking-wide text-on-dark-soft">주의 필요 매장</h3>
          <AlertList items={alerts} />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-2">
        <GroupHeatmap title="담당 / 팀별 실적 히트맵" groups={groupHeatmapData} />
        <MatrixHeatmap
          title="담당 / 매장구분(직영·위탁)별 실적 히트맵"
          rows={managers}
          cols={STORE_TYPES}
          cellFor={(manager, storeType) => managerStoreTypeTotals.get(`${manager}||${storeType}`)}
        />
      </div>

      <div className="mt-4">
        <ProductCharts data={managerAgg} />
      </div>
    </div>
  );
}
