export type StorePerformance = {
  store_code: string;
  manager: string;
  team: string;
  store_name: string;
  store_type: string;
  target: number;
  wireless_total: number;
  line_010: number;
  mno: number;
  mvno: number;
  broadband: number;
  iptv: number;
  loyal_customer_reg: number;
  arpu: number;
  created_at?: string;
  updated_at?: string;
};

export type StorePerformanceInput = Omit<StorePerformance, "created_at" | "updated_at">;

export const NUMERIC_FIELDS = [
  "target",
  "wireless_total",
  "line_010",
  "mno",
  "mvno",
  "broadband",
  "iptv",
  "loyal_customer_reg",
  "arpu",
] as const;

export type NumericField = (typeof NUMERIC_FIELDS)[number];

export const FIELD_LABELS: Record<keyof StorePerformanceInput, string> = {
  manager: "담당",
  team: "팀",
  store_code: "매장코드",
  store_name: "매장명",
  store_type: "매장구분",
  target: "목표",
  wireless_total: "무선 총 판매",
  line_010: "010",
  mno: "MNO",
  mvno: "MVNO",
  broadband: "초고속",
  iptv: "IPTV",
  loyal_customer_reg: "단골 등록",
  arpu: "ARPU",
};
