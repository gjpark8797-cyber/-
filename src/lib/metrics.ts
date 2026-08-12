/**
 * 목표 대비 달성률(%). 원본 더미 데이터는 목표값이 매우 작아(0.01~) 비율이
 * 비정상적으로 커질 수 있어, 화면 표시는 formatRate로 별도 클램프한다.
 */
export function achievementRate(target: number, actual: number): number {
  if (!target || target <= 0) return actual > 0 ? Infinity : 0;
  return (actual / target) * 100;
}

export function formatRate(rate: number): string {
  if (!Number.isFinite(rate)) return "999%+";
  if (rate > 999) return "999%+";
  return `${Math.round(rate)}%`;
}

function hexToRgb(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function mixHex(a: string, b: string, t: number): string {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(ca.r + (cb.r - ca.r) * t);
  const g = Math.round(ca.g + (cb.g - ca.g) * t);
  const bl = Math.round(ca.b + (cb.b - ca.b) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

const HEAT_NEUTRAL = "#e8e0d2"; // surface-cream-strong
const HEAT_COOL = "#5db8a6"; // 미달(<100%) — accent-teal
const HEAT_WARM = "#cc785c"; // 초과(>100%) — primary coral

/**
 * 100%(목표)를 중립으로 하는 발산형 히트맵 색상.
 * 40% 이하는 가장 짙은 쿨톤, 200% 이상은 가장 짙은 웜톤으로 클램프.
 */
export function heatmapCell(rate: number): { bg: string; fg: string } {
  const clamped = Number.isFinite(rate) ? Math.max(40, Math.min(200, rate)) : 200;
  let bg: string;
  let t: number;
  if (clamped <= 100) {
    t = (100 - clamped) / 60;
    bg = mixHex(HEAT_NEUTRAL, HEAT_COOL, t);
  } else {
    t = (clamped - 100) / 100;
    bg = mixHex(HEAT_NEUTRAL, HEAT_WARM, t);
  }
  const fg = t > 0.55 ? "#FFFFFF" : "#141413";
  return { bg, fg };
}

export function sum(values: number[]): number {
  return values.reduce((acc, v) => acc + (Number.isFinite(v) ? v : 0), 0);
}

export function average(values: number[]): number {
  if (values.length === 0) return 0;
  return sum(values) / values.length;
}
