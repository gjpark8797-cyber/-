import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// 이 프로젝트는 스키마 코드젠 없이 단일 테이블(psm_store_performance)만 쓰기 때문에
// Supabase 제네릭 타입 대신 lib/types.ts의 StorePerformance*로 호출부에서 타입을 맞춘다.
let cached: SupabaseClient | null = null;

/** 서버 전용 Supabase 클라이언트 (Server Components / Server Actions에서만 import). */
export function getSupabaseClient() {
  if (cached) return cached;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "SUPABASE_URL / SUPABASE_ANON_KEY 환경변수가 없습니다. .env.local.example을 참고해 .env.local을 채워주세요."
    );
  }

  cached = createClient(url, key, { auth: { persistSession: false } });
  return cached;
}
