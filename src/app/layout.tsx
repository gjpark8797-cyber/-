import type { Metadata } from "next";
import { Inter, Cormorant_Garamond, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

// Copernicus/Tiempos Headline은 Anthropic 라이선스 서체라 웹폰트로 쓸 수 없어
// DESIGN.md가 명시한 오픈소스 대체 서체(Cormorant Garamond)를 사용한다.
const displaySerif = Cormorant_Garamond({
  variable: "--font-display",
  weight: ["500"],
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PS&M 매장 실적 대시보드",
  description: "담당·팀·매장별 실적을 KPI, 히트맵, 차트로 보는 PS&M 내부 대시보드",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${inter.variable} ${displaySerif.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-ink">
        <header className="border-b border-border bg-bg">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
            <span className="display-serif text-xl text-ink">
              PS&amp;M <span className="font-sans text-lg font-semibold">매장 실적 대시보드</span>
            </span>
            <nav className="flex items-center gap-2 text-sm font-medium">
              <Link
                href="/"
                className="rounded-md px-4 py-2 text-muted hover:bg-surface hover:text-ink"
              >
                대시보드 홈
              </Link>
              <Link
                href="/data"
                className="rounded-md bg-accent px-4 py-2 text-on-accent hover:bg-accent-active"
              >
                데이터 관리
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
