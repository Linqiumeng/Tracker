"use client";

import {
  LineChart,
  Line,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { WeightLog } from "@/lib/types";

interface Props {
  logs: WeightLog[];
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { value: number; payload: WeightLog }[];
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  return (
    <div className="rounded-xl border border-neutral-100 bg-white px-2.5 py-1.5 shadow-sm text-xs">
      <p className="font-medium text-neutral-900">{item.value.toFixed(1)} kg</p>
      <p className="text-neutral-400">{item.payload.date}</p>
    </div>
  );
}

export function WeightSparkline({ logs }: Props) {
  if (logs.length < 2) {
    return (
      <div className="flex h-20 items-center justify-center text-xs text-neutral-400">
        Not enough data
      </div>
    );
  }

  const data = logs.map((l) => ({ ...l, weight_kg: Number(l.weight_kg) }));
  const weights = data.map((d) => d.weight_kg);
  const min = Math.min(...weights);
  const max = Math.max(...weights);
  const pad = Math.max((max - min) * 0.2, 0.5);

  return (
    <ResponsiveContainer width="100%" height={80}>
      <LineChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
        <YAxis domain={[min - pad, max + pad]} hide />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="weight_kg"
          stroke="#171717"
          strokeWidth={1.5}
          dot={false}
          activeDot={{ r: 3, fill: "#171717" }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
