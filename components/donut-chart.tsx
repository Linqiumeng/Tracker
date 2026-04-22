"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

export interface DonutSlice {
  name: string;
  value: number;
  colorText: string;
  colorBg: string;
}

interface Props {
  data: DonutSlice[];
  total?: number;
}

function CustomTooltip({ active, payload }: { active?: boolean; payload?: { payload: DonutSlice; value: number }[] }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-xl border border-neutral-100 bg-white px-3 py-2 shadow-sm text-xs">
      <span style={{ color: item.payload.colorText }} className="font-medium">{item.payload.name}</span>
      <span className="text-neutral-500 ml-2">${item.value.toFixed(2)}</span>
    </div>
  );
}

export function DonutChart({ data, total }: Props) {
  if (!data.length) {
    return (
      <div className="flex h-48 items-center justify-center text-sm text-neutral-400">
        No data
      </div>
    );
  }

  const displayTotal = total ?? data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={88}
            paddingAngle={2}
            dataKey="value"
            strokeWidth={0}
          >
            {data.map((slice, i) => (
              <Cell key={i} fill={slice.colorBg} stroke={slice.colorText} strokeWidth={1} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-medium text-neutral-900">${displayTotal.toFixed(0)}</span>
        <span className="text-xs text-neutral-400">total</span>
      </div>
    </div>
  );
}
