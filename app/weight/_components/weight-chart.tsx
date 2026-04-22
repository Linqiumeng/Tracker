"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import type { WeightLog } from "@/lib/types";

type Range = "7d" | "30d" | "90d" | "all";

interface Props {
  logs: WeightLog[];
  range: Range;
  onRangeChange: (r: Range) => void;
  targetWeight?: number | null;
}

const RANGES: { label: string; value: Range }[] = [
  { label: "7d", value: "7d" },
  { label: "30d", value: "30d" },
  { label: "90d", value: "90d" },
  { label: "All", value: "all" },
];

function filterByRange(logs: WeightLog[], range: Range): WeightLog[] {
  if (range === "all") return logs;
  const days = range === "7d" ? 7 : range === "30d" ? 30 : 90;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().slice(0, 10);
  return logs.filter((l) => l.date >= cutoffStr);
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
    <div className="rounded-xl border border-neutral-100 bg-white px-3 py-2 shadow-sm text-xs">
      <p className="font-medium text-neutral-900">{item.value.toFixed(1)} kg</p>
      <p className="text-neutral-400">{item.payload.date}</p>
    </div>
  );
}

export function WeightChart({ logs, range, onRangeChange, targetWeight }: Props) {
  const visible = filterByRange(logs, range);

  const data = visible.map((l) => ({
    ...l,
    weight_kg: Number(l.weight_kg),
    label: l.date.slice(5), // MM-DD
  }));

  const weights = data.map((d) => d.weight_kg);
  const min = weights.length ? Math.min(...weights) : 0;
  const max = weights.length ? Math.max(...weights) : 100;
  const pad = Math.max((max - min) * 0.15, 1);
  const yMin = Math.floor((targetWeight ? Math.min(min, targetWeight) : min) - pad);
  const yMax = Math.ceil((targetWeight ? Math.max(max, targetWeight) : max) + pad);

  return (
    <div className="rounded-2xl border border-neutral-100 p-4">
      {/* range toggle */}
      <div className="flex justify-end gap-1 mb-4">
        {RANGES.map((r) => (
          <button
            key={r.value}
            onClick={() => onRangeChange(r.value)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              range === r.value
                ? "bg-neutral-900 text-white"
                : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {data.length < 2 ? (
        <div className="flex h-40 items-center justify-center text-sm text-neutral-400">
          {data.length === 0 ? "No data for this range" : "Add more entries to see the chart"}
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "#a3a3a3" }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[yMin, yMax]}
              tick={{ fontSize: 10, fill: "#a3a3a3" }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}`}
            />
            <Tooltip content={<CustomTooltip />} />
            {targetWeight && (
              <ReferenceLine
                y={targetWeight}
                stroke="#9FE1CB"
                strokeDasharray="4 3"
                strokeWidth={1.5}
                label={{
                  value: `Goal ${targetWeight}`,
                  position: "insideTopRight",
                  fontSize: 10,
                  fill: "#1D9E75",
                }}
              />
            )}
            <Line
              type="monotone"
              dataKey="weight_kg"
              stroke="#171717"
              strokeWidth={1.5}
              dot={{ r: 3, fill: "#171717", strokeWidth: 0 }}
              activeDot={{ r: 4, fill: "#171717" }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export { filterByRange, type Range };
