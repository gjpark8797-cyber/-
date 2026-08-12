"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// globals.css의 --color-cat-1..4, --color-accent 값과 동일하게 유지할 것.
const COLORS = {
  accent: "#cc785c",
  cat1: "#cc785c", // MNO — 코랄
  cat2: "#5db8a6", // MVNO — 틸
  cat3: "#e8a55a", // 초고속 — 앰버
  cat4: "#6c6a64", // IPTV — 뮤트 잉크
};

export type ManagerAgg = {
  manager: string;
  wireless: number;
  line010: number;
  mno: number;
  mvno: number;
  broadband: number;
  iptv: number;
};

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <h3 className="mb-3 text-[12.5px] font-bold uppercase tracking-wide text-muted">{title}</h3>
      <div className="h-56">{children}</div>
    </div>
  );
}

const tickStyle = { fontSize: 11, fill: "#6c6a64" };
const gridStroke = "#e6dfd8";

function formatTooltipValue(value: unknown) {
  return typeof value === "number" ? value.toFixed(1) : String(value ?? "");
}

export function ProductCharts({ data }: { data: ManagerAgg[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <ChartCard title="담당별 무선 총 판매">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={gridStroke} strokeDasharray="3 3" />
            <XAxis dataKey="manager" tick={tickStyle} tickLine={false} axisLine={{ stroke: gridStroke }} />
            <YAxis tick={tickStyle} tickLine={false} axisLine={false} width={40} />
            <Tooltip
              formatter={formatTooltipValue}
              contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: gridStroke }}
            />
            <Bar dataKey="wireless" name="무선 총 판매" fill={COLORS.accent} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="담당별 010 회선">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={gridStroke} strokeDasharray="3 3" />
            <XAxis dataKey="manager" tick={tickStyle} tickLine={false} axisLine={{ stroke: gridStroke }} />
            <YAxis tick={tickStyle} tickLine={false} axisLine={false} width={40} />
            <Tooltip
              formatter={formatTooltipValue}
              contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: gridStroke }}
            />
            <Bar dataKey="line010" name="010" fill={COLORS.accent} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="담당별 MNO / MVNO">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={gridStroke} strokeDasharray="3 3" />
            <XAxis dataKey="manager" tick={tickStyle} tickLine={false} axisLine={{ stroke: gridStroke }} />
            <YAxis tick={tickStyle} tickLine={false} axisLine={false} width={40} />
            <Tooltip
              formatter={formatTooltipValue}
              contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: gridStroke }}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="mno" name="MNO" fill={COLORS.cat1} radius={[4, 4, 0, 0]} />
            <Bar dataKey="mvno" name="MVNO" fill={COLORS.cat2} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="담당별 초고속 / IPTV">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={gridStroke} strokeDasharray="3 3" />
            <XAxis dataKey="manager" tick={tickStyle} tickLine={false} axisLine={{ stroke: gridStroke }} />
            <YAxis tick={tickStyle} tickLine={false} axisLine={false} width={40} />
            <Tooltip
              formatter={formatTooltipValue}
              contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: gridStroke }}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="broadband" name="초고속" fill={COLORS.cat3} radius={[4, 4, 0, 0]} />
            <Bar dataKey="iptv" name="IPTV" fill={COLORS.cat4} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
