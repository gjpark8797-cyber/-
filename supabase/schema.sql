-- PS&M 매장 실적 대시보드 — 스키마
-- PRD 결정사항: 인증 없음, anon 키로 전체 CRUD 허용 (내부망/비공개 URL 전제).
-- 원본 엑셀의 담당(A)/팀(B)/매장코드(D)/매장명(E)/매장구분2(G, 직영·위탁)/목표~ARPU(H~P) 컬럼을 그대로 매핑했습니다.

create table if not exists psm_store_performance (
  store_code          text primary key,
  manager             text not null,
  team                text not null,
  store_name          text not null,
  store_type          text not null default '직영',
  target              numeric(12,2) not null default 0,
  wireless_total      numeric(12,2) not null default 0,
  line_010            numeric(12,2) not null default 0,
  mno                 numeric(12,2) not null default 0,
  mvno                numeric(12,2) not null default 0,
  broadband           numeric(12,2) not null default 0,
  iptv                numeric(12,2) not null default 0,
  loyal_customer_reg  numeric(12,2) not null default 0,
  arpu                numeric(12,2) not null default 0,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

comment on table psm_store_performance is 'PS&M 매장별 실적 — 담당/팀/매장구분(직영·위탁)별 KPI, 히트맵, 차트의 단일 소스';

create index if not exists idx_psm_store_performance_manager on psm_store_performance (manager);
create index if not exists idx_psm_store_performance_team on psm_store_performance (team);
create index if not exists idx_psm_store_performance_store_type on psm_store_performance (store_type);

create or replace function psm_touch_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_psm_store_performance_touch on psm_store_performance;
create trigger trg_psm_store_performance_touch
before update on psm_store_performance
for each row execute function psm_touch_updated_at();

-- RLS: PRD가 명시한 대로 인증 없이 anon 키가 전체 CRUD를 수행합니다.
-- (README의 "확인 필요" 항목 참고 — 실 데이터 전환 시 재검토 권장)
alter table psm_store_performance enable row level security;

drop policy if exists "anon full access" on psm_store_performance;
create policy "anon full access"
  on psm_store_performance
  for all
  to anon
  using (true)
  with check (true);

drop policy if exists "authenticated full access" on psm_store_performance;
create policy "authenticated full access"
  on psm_store_performance
  for all
  to authenticated
  using (true)
  with check (true);
