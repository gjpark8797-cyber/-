"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

function TrendTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value?: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-white/10 bg-surface-dark-elevated px-3 py-2 text-xs shadow-lg">
      <div className="text-on-dark-soft">{label}</div>
      <div className="font-bold text-on-dark">{payload[0].value}건</div>
    </div>
  );
}

export function TrendChart({ data }: { data: { hour: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={160}>
      <AreaChart data={data} margin={{ top: 6, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="crArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cc785c" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#cc785c" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#2a2824" />
        <XAxis
          dataKey="hour"
          tick={{ fontSize: 10, fill: "#a09d96" }}
          tickLine={false}
          axisLine={{ stroke: "#2a2824" }}
          interval={1}
        />
        <YAxis hide domain={[0, "dataMax + 6"]} />
        <Tooltip content={<TrendTooltip />} cursor={{ stroke: "#cc785c", strokeWidth: 1 }} />
        <Area
          type="monotone"
          dataKey="count"
          stroke="#cc785c"
          strokeWidth={2}
          fill="url(#crArea)"
          dot={{ r: 3, fill: "#cc785c", strokeWidth: 0 }}
          activeDot={{ r: 5, fill: "#cc785c" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
