import { getSupabaseClient } from "@/lib/supabase";
import type { StorePerformance } from "@/lib/types";
import { DataGrid } from "@/components/data-grid";
import { AddStoreModal } from "@/components/add-store-modal";
import { ExcelUploadButton } from "@/components/excel-upload-button";
import { ExcelDownloadButton } from "@/components/excel-download-button";

export const revalidate = 0;

async function loadStores(): Promise<{ rows: StorePerformance[]; error: string | null }> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from("psm_store_performance")
      .select("*")
      .order("manager", { ascending: true })
      .order("store_name", { ascending: true });

    if (error) return { rows: [], error: error.message };
    return { rows: (data ?? []) as StorePerformance[], error: null };
  } catch (e) {
    return { rows: [], error: e instanceof Error ? e.message : "알 수 없는 오류" };
  }
}

export default async function DataManagementPage() {
  const { rows, error } = await loadStores();

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">데이터 관리</h1>
          <p className="mt-1 text-xs text-muted">
            셀을 클릭해 값을 바로 수정할 수 있어요. Enter 또는 다른 곳을 클릭하면 즉시 저장됩니다.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExcelUploadButton />
          {error ? null : <ExcelDownloadButton rows={rows} />}
          <AddStoreModal />
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-border bg-surface p-6">
          <h2 className="text-sm font-bold text-crit">Supabase 연결 안 됨</h2>
          <p className="mt-2 text-xs text-muted">{error}</p>
        </div>
      ) : (
        <DataGrid rows={rows} />
      )}
    </div>
  );
}
