"use client";

import * as XLSX from "xlsx";
import { FIELD_LABELS } from "@/lib/types";
import type { StorePerformance, StorePerformanceInput } from "@/lib/types";

const FIELDS = Object.keys(FIELD_LABELS) as (keyof StorePerformanceInput)[];

export function ExcelDownloadButton({ rows }: { rows: StorePerformance[] }) {
  function handleDownload() {
    const headers = FIELDS.map((f) => FIELD_LABELS[f]);
    const data = rows.map((row) => FIELDS.map((f) => row[f]));
    const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "매장별 실적");
    const today = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(wb, `PSM_매장실적_${today}.xlsx`);
  }

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="rounded-full border border-border px-4 py-2 text-xs font-bold text-ink hover:bg-surface-2"
    >
      엑셀 다운로드
    </button>
  );
}
