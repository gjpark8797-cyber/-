# PS&M 매장 실적 대시보드

Next.js 16(App Router) + Supabase 기반. PRD: `../psm-dashboard-prd.md` (또는 대화에서 공유한 Artifact 링크) 참고.

## 시작하기

### 1. Supabase 프로젝트 준비
1. [supabase.com](https://supabase.com)에서 프로젝트 생성
2. SQL Editor에서 `supabase/schema.sql` 실행 → 테이블 + RLS 정책 생성
3. 이어서 `supabase/seed.sql` 실행 → 원본 더미 엑셀 기준 매장 325개 초기 데이터 삽입
4. Settings > API에서 `Project URL`, `anon public` 키 확인

### 2. 환경 변수
`.env.local.example`을 복사해 `.env.local`을 만들고 위에서 확인한 값을 채웁니다.

```bash
cp .env.local.example .env.local
```

### 3. 실행

```bash
npm install
npm run dev
```

`http://localhost:3000` — 대시보드 홈, `http://localhost:3000/data` — 데이터 관리(CRUD, 엑셀 업로드/다운로드)

## 알아두면 좋은 것
- 인증이 없습니다(PRD 결정사항). `SUPABASE_ANON_KEY`로 전체 CRUD가 열려 있으니, 실제 데이터로 전환할 때는 접근 제한을 다시 검토하세요.
- 원본 엑셀의 목표/실적 값은 실습용 더미 데이터라 스케일이 실제 값과 다를 수 있습니다(달성률이 매우 크게 나올 수 있음). 화면은 이런 극단값도 깨지지 않도록 클램프 처리되어 있습니다.
- `xlsx` 패키지는 npm 공식판이 아니라 [SheetJS CDN의 패치판](https://cdn.sheetjs.com)을 설치했습니다 — npm판에는 고쳐지지 않은 고위험 취약점이 있습니다.
