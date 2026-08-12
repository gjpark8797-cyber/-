import type { StorePerformance } from "./types";

/**
 * Supabase 미연결 상태에서 관제실 화면을 확인할 수 있도록 만든 샘플 데이터.
 * 실제 스키마(StorePerformance)를 그대로 따르므로, Supabase 연동 후에는
 * 이 목업 없이도 동일한 화면이 실데이터로 렌더링된다.
 */

const MANAGERS = ["김도윤 팀장", "박서연 팀장", "이하준 팀장"] as const;

const TEAMS: Record<(typeof MANAGERS)[number], string[]> = {
  "김도윤 팀장": ["강남권역", "송파권역"],
  "박서연 팀장": ["홍대권역", "마포권역"],
  "이하준 팀장": ["대전권역", "천안권역"],
};

type Seed = { name: string; type: "직영" | "위탁"; rate: number };

const STORE_SEEDS: Record<string, Seed[]> = {
  강남권역: [
    { name: "TWD강남점", type: "직영", rate: 1.3 },
    { name: "TWD역삼점", type: "직영", rate: 1.08 },
    { name: "TWD삼성점", type: "위탁", rate: 0.94 },
  ],
  송파권역: [
    { name: "TWD잠실점", type: "직영", rate: 1.12 },
    { name: "TWD문정점", type: "위탁", rate: 0.85 },
    { name: "TWD가락점", type: "위탁", rate: 0.77 },
  ],
  홍대권역: [
    { name: "TWD홍대점", type: "직영", rate: 1.02 },
    { name: "TWD합정점", type: "위탁", rate: 0.91 },
    { name: "TWD연남점", type: "위탁", rate: 0.68 },
  ],
  마포권역: [
    { name: "TWD공덕점", type: "직영", rate: 0.96 },
    { name: "TWD상암점", type: "위탁", rate: 1.05 },
    { name: "TWD망원점", type: "위탁", rate: 0.72 },
  ],
  대전권역: [
    { name: "대전Care센터", type: "직영", rate: 0.88 },
    { name: "대전둔산점", type: "위탁", rate: 0.81 },
    { name: "대전유성점", type: "위탁", rate: 0.99 },
  ],
  천안권역: [
    { name: "천안Care센터", type: "직영", rate: 0.79 },
    { name: "천안불당점", type: "위탁", rate: 0.62 },
    { name: "천안두정점", type: "위탁", rate: 1.15 },
  ],
};

function storeCode(i: number): string {
  return `ST-${String(1000 + i).padStart(4, "0")}`;
}

export function generateMockStores(): StorePerformance[] {
  const rows: StorePerformance[] = [];
  let i = 0;
  for (const manager of MANAGERS) {
    for (const team of TEAMS[manager]) {
      for (const seed of STORE_SEEDS[team]) {
        i += 1;
        const target = 60 + (i % 5) * 8; // 60~92
        const wireless_total = Math.round(target * seed.rate);
        const mno = Math.round(wireless_total * 0.7);
        const mvno = Math.max(0, wireless_total - mno);
        rows.push({
          store_code: storeCode(i),
          manager,
          team,
          store_name: seed.name,
          store_type: seed.type,
          target,
          wireless_total,
          line_010: Math.round(wireless_total * 0.58),
          mno,
          mvno,
          broadband: Math.round(wireless_total * 0.22),
          iptv: Math.round(wireless_total * 0.15),
          loyal_customer_reg: Math.round(wireless_total * 0.3),
          arpu: 61000 + ((i * 733) % 9000),
        });
      }
    }
  }
  return rows;
}

/** 오늘 시간대별(08~19시) 전사 개통 추이 — 관제실 실시간 차트용 샘플 데이터 */
export function generateHourlyTrend(): { hour: string; count: number }[] {
  const hours = ["08", "09", "10", "11", "12", "13", "14", "15", "16", "17", "18", "19"];
  const values = [14, 18, 16, 22, 27, 24, 31, 29, 35, 32, 38, 36];
  return hours.map((h, idx) => ({ hour: `${h}시`, count: values[idx] }));
}
