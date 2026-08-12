"use client";

import { useState, useTransition } from "react";
import { deleteStore, updateStoreField } from "@/app/data/actions";
import type { NumericField, StorePerformance } from "@/lib/types";
import { NUMERIC_FIELDS } from "@/lib/types";

type EditableField = Exclude<keyof StorePerformance, "store_code" | "created_at" | "updated_at">;

const COLUMNS: { field: EditableField; label: string; width: string }[] = [
  { field: "manager", label: "담당", width: "min-w-[112px]" },
  { field: "team", label: "팀", width: "min-w-[112px]" },
  { field: "store_name", label: "매장명", width: "min-w-[128px]" },
  { field: "store_type", label: "매장구분", width: "min-w-[88px]" },
  { field: "target", label: "목표", width: "min-w-[84px]" },
  { field: "wireless_total", label: "무선 총 판매", width: "min-w-[100px]" },
  { field: "line_010", label: "010", width: "min-w-[84px]" },
  { field: "mno", label: "MNO", width: "min-w-[84px]" },
  { field: "mvno", label: "MVNO", width: "min-w-[84px]" },
  { field: "broadband", label: "초고속", width: "min-w-[84px]" },
  { field: "iptv", label: "IPTV", width: "min-w-[84px]" },
  { field: "loyal_customer_reg", label: "단골 등록", width: "min-w-[92px]" },
  { field: "arpu", label: "ARPU", width: "min-w-[100px]" },
];

function isNumeric(field: EditableField): field is NumericField {
  return (NUMERIC_FIELDS as readonly string[]).includes(field);
}

function EditableCell({ row, field }: { row: StorePerformance; field: EditableField }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(row[field]));
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function commit() {
    setEditing(false);
    if (draft === String(row[field])) return;

    startTransition(async () => {
      const result = await updateStoreField(row.store_code, field, draft);
      if (!result.ok) {
        setError(result.error);
        setDraft(String(row[field]));
      } else {
        setError(null);
      }
    });
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => {
          setDraft(String(row[field]));
          setEditing(true);
        }}
        className={`w-full rounded px-2 py-1.5 text-left text-xs hover:bg-surface-2 ${
          pending ? "opacity-50" : ""
        } ${isNumeric(field) ? "tabular text-right" : ""}`}
        title={error ?? undefined}
      >
        {isNumeric(field) ? Number(row[field]).toLocaleString() : String(row[field])}
        {error ? <span className="ml-1 text-crit">⚠</span> : null}
      </button>
    );
  }

  return (
    <input
      autoFocus
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") (e.target as HTMLInputElement).blur();
        if (e.key === "Escape") {
          setDraft(String(row[field]));
          setEditing(false);
        }
      }}
      className={`w-full rounded border border-accent bg-surface px-2 py-1.5 text-xs outline-none ${
        isNumeric(field) ? "tabular text-right" : ""
      }`}
    />
  );
}

function DeleteButton({ storeCode, storeName }: { storeCode: string; storeName: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (!confirm(`'${storeName}' 매장을 삭제할까요? 되돌릴 수 없습니다.`)) return;
        startTransition(async () => {
          await deleteStore(storeCode);
        });
      }}
      className="rounded px-2 py-1 text-xs font-semibold text-crit hover:bg-crit/10 disabled:opacity-50"
    >
      삭제
    </button>
  );
}

export function DataGrid({ rows }: { rows: StorePerformance[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface">
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr className="border-b border-border bg-surface-2">
            <th className="sticky left-0 min-w-[128px] bg-surface-2 px-3 py-2.5 text-left text-[11px] font-semibold text-muted">
              매장코드
            </th>
            {COLUMNS.map((c) => (
              <th key={c.field} className={`px-3 py-2.5 text-left text-[11px] font-semibold text-muted ${c.width}`}>
                {c.label}
              </th>
            ))}
            <th className="px-3 py-2.5 text-left text-[11px] font-semibold text-muted">관리</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.store_code} className="border-b border-border last:border-0 hover:bg-surface-2/60">
              <td className="tabular sticky left-0 bg-surface px-3 py-1 text-[11px] font-semibold text-muted">
                {row.store_code}
              </td>
              {COLUMNS.map((c) => (
                <td key={c.field} className="px-1 py-0.5">
                  <EditableCell row={row} field={c.field} />
                </td>
              ))}
              <td className="px-2 py-0.5">
                <DeleteButton storeCode={row.store_code} storeName={row.store_name} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 ? (
        <div className="p-8 text-center text-sm text-muted">매장이 없습니다. 위에서 추가하거나 엑셀을 업로드하세요.</div>
      ) : null}
    </div>
  );
}
