import type { StorePerformance } from "./types";

export type GroupTotals = { target: number; actual: number; count: number };

/** target(목표) 합계와 wireless_total(무선 총 판매) 합계를 키 함수로 묶는다. */
export function groupTotals(
  rows: StorePerformance[],
  keyFn: (row: StorePerformance) => string
): Map<string, GroupTotals> {
  const map = new Map<string, GroupTotals>();
  for (const row of rows) {
    const key = keyFn(row);
    const cur = map.get(key) ?? { target: 0, actual: 0, count: 0 };
    cur.target += row.target;
    cur.actual += row.wireless_total;
    cur.count += 1;
    map.set(key, cur);
  }
  return map;
}

/** manager -> ordered unique team list (원본 순서 유지) */
export function managerTeamMap(rows: StorePerformance[]): Map<string, string[]> {
  const map = new Map<string, string[]>();
  for (const row of rows) {
    const teams = map.get(row.manager) ?? [];
    if (!teams.includes(row.team)) teams.push(row.team);
    map.set(row.manager, teams);
  }
  return map;
}

export function uniqueOrdered(values: string[]): string[] {
  return Array.from(new Set(values));
}
