"use server";

import { revalidatePath } from "next/cache";
import { getSupabaseClient } from "@/lib/supabase";
import type { StorePerformanceInput } from "@/lib/types";
import { NUMERIC_FIELDS } from "@/lib/types";

type ActionResult = { ok: true } | { ok: false; error: string };

function afterWrite() {
  revalidatePath("/data");
  revalidatePath("/");
}

/** 셀 인라인 편집 저장 — 매장코드(PK)는 여기서 바꾸지 않는다. */
export async function updateStoreField(
  storeCode: string,
  field: keyof Omit<StorePerformanceInput, "store_code">,
  rawValue: string
): Promise<ActionResult> {
  const supabase = getSupabaseClient();

  const isNumeric = (NUMERIC_FIELDS as readonly string[]).includes(field);
  const value = isNumeric ? Number(rawValue) : rawValue;

  if (isNumeric && !Number.isFinite(value as number)) {
    return { ok: false, error: `${field}은(는) 숫자여야 합니다.` };
  }
  if (!isNumeric && !String(rawValue).trim()) {
    return { ok: false, error: `${field}은(는) 비워둘 수 없습니다.` };
  }

  const { error } = await supabase
    .from("psm_store_performance")
    .update({ [field]: value } as Partial<StorePerformanceInput>)
    .eq("store_code", storeCode);

  if (error) return { ok: false, error: error.message };
  afterWrite();
  return { ok: true };
}

export async function createStore(formData: FormData): Promise<ActionResult> {
  const supabase = getSupabaseClient();

  const storeCode = String(formData.get("store_code") ?? "").trim();
  const storeName = String(formData.get("store_name") ?? "").trim();
  if (!storeCode || !storeName) {
    return { ok: false, error: "매장코드와 매장명은 필수입니다." };
  }

  const payload: StorePerformanceInput = {
    store_code: storeCode,
    manager: String(formData.get("manager") ?? "").trim(),
    team: String(formData.get("team") ?? "").trim(),
    store_name: storeName,
    store_type: String(formData.get("store_type") ?? "직영").trim(),
    target: Number(formData.get("target") ?? 0),
    wireless_total: Number(formData.get("wireless_total") ?? 0),
    line_010: Number(formData.get("line_010") ?? 0),
    mno: Number(formData.get("mno") ?? 0),
    mvno: Number(formData.get("mvno") ?? 0),
    broadband: Number(formData.get("broadband") ?? 0),
    iptv: Number(formData.get("iptv") ?? 0),
    loyal_customer_reg: Number(formData.get("loyal_customer_reg") ?? 0),
    arpu: Number(formData.get("arpu") ?? 0),
  };

  for (const field of NUMERIC_FIELDS) {
    if (!Number.isFinite(payload[field])) {
      return { ok: false, error: `${field} 값이 숫자가 아닙니다.` };
    }
  }

  const { error } = await supabase.from("psm_store_performance").insert(payload);
  if (error) return { ok: false, error: error.message };
  afterWrite();
  return { ok: true };
}

export async function deleteStore(storeCode: string): Promise<ActionResult> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from("psm_store_performance")
    .delete()
    .eq("store_code", storeCode);

  if (error) return { ok: false, error: error.message };
  afterWrite();
  return { ok: true };
}

export async function bulkUpsertStores(
  rows: StorePerformanceInput[]
): Promise<{ ok: true; count: number } | { ok: false; error: string }> {
  if (rows.length === 0) return { ok: false, error: "업로드할 행이 없습니다." };

  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from("psm_store_performance")
    .upsert(rows, { onConflict: "store_code" });

  if (error) return { ok: false, error: error.message };
  afterWrite();
  return { ok: true, count: rows.length };
}
