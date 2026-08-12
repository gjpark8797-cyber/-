"use client";

import { useRef, useState, useTransition } from "react";
import * as XLSX from "xlsx";
import { bulkUpsertStores } from "@/app/data/actions";
import { FIELD_LABELS, NUMERIC_FIELDS } from "@/lib/types";
import type { StorePerformanceInput } from "@/lib/types";

const LABEL_TO_FIELD = Object.fromEntries(
  Object.entries(FIELD_LABELS).map(([field, label]) => [label, field as keyof StorePerformanceInput])
) as Record<string, keyof StorePerformanceInput>;

function parseRow(record: Record<string, unknown>, rowIndex: number, errors: string[]): StorePerformanceInput | null {
  const fields: Partial<Record<keyof StorePerformanceInput, string | number>> = {};

  for (const [koLabel, value] of Object.entries(record)) {
    const field = LABEL_TO_FIELD[koLabel];
    if (!field) continue;

    if ((NUMERIC_FIELDS as readonly string[]).includes(field)) {
      const num = Number(value);
      if (!Number.isFinite(num)) {
        errors.push(`${rowIndex}행: ${koLabel} 값이 숫자가 아님`);
        return null;
      }
      fields[field] = num;
    } else {
      fields[field] = String(value ?? "").trim();
    }
  }

  const storeCode = fields.store_code as string | undefined;
  const storeName = fields.store_name as string | undefined;
  if (!storeCode || !storeName) {
    errors.push(`${rowIndex}행: 매장코드/매장명 누락`);
    return null;
  }

  return {
    manager: (fields.manager as string) ?? "",
    team: (fields.team as string) ?? "",
    store_code: storeCode,
    store_name: storeName,
    store_type: (fields.store_type as string) ?? "직영",
    target: (fields.target as number) ?? 0,
    wireless_total: (fields.wireless_total as number) ?? 0,
    line_010: (fields.line_010 as number) ?? 0,
    mno: (fields.mno as number) ?? 0,
    mvno: (fields.mvno as number) ?? 0,
    broadband: (fields.broadband as number) ?? 0,
    iptv: (fields.iptv as number) ?? 0,
    loyal_customer_reg: (fields.loyal_customer_reg as number) ?? 0,
    arpu: (fields.arpu as number) ?? 0,
  };
}

export function ExcelUploadButton() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  async function handleFile(file: File) {
    setMessage(null);
    const buf = await file.arrayBuffer();
    const wb = XLSX.read(buf, { type: "array" });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const raw: Record<string, unknown>[] = XLSX.utils.sheet_to_json(ws, { defval: "" });

    if (raw.length === 0) {
      setMessage("업로드할 데이터가 없습니다.");
      return;
    }

    const errors: string[] = [];
    const parsed = raw
      .map((record, idx) => parseRow(record, idx + 2, errors))
      .filter((r): r is StorePerformanceInput => r !== null);

    startTransition(async () => {
      let successCount = 0;
      if (parsed.length > 0) {
        const result = await bulkUpsertStores(parsed);
        if (result.ok) successCount = result.count;
        else errors.push(result.error);
      }
      const parts: string[] = [];
      if (successCount) parts.push(`${successCount}건 반영 완료`);
      if (errors.length) parts.push(`${errors.length}건 실패`);
      setMessage(parts.join(" · ") || "처리할 행이 없습니다.");
    });
  }

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => inputRef.current?.click()}
        className="rounded-full border border-border px-4 py-2 text-xs font-bold text-ink hover:bg-surface-2 disabled:opacity-50"
      >
        {pending ? "업로드 중…" : "엑셀 업로드"}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />
      {message ? <span className="text-xs text-muted">{message}</span> : null}
    </div>
  );
}
