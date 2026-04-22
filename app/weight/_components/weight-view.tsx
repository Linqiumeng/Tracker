"use client";

import { useState, useTransition, useMemo } from "react";
import { Plus, Pencil, Trash2, Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WeightChart, filterByRange, type Range } from "./weight-chart";
import { WeightForm } from "./weight-form";
import { WeightCsvImport } from "./weight-csv-import";
import { deleteWeightLog } from "../actions";
import { weightLogsToCsv } from "@/lib/csv";
import type { WeightLog } from "@/lib/types";

interface Props {
  logs: WeightLog[];
  targetWeight?: number | null;
}

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
}

function StatCard({ label, value, sub }: StatCardProps) {
  return (
    <div className="rounded-2xl border border-neutral-100 px-4 py-3">
      <p className="text-xs text-neutral-400 mb-1">{label}</p>
      <p className="text-lg font-medium text-neutral-900">{value}</p>
      {sub && <p className="text-xs text-neutral-400 mt-0.5">{sub}</p>}
    </div>
  );
}

function computeStats(logs: WeightLog[]) {
  if (!logs.length) return null;
  const sorted = [...logs].sort((a, b) => a.date.localeCompare(b.date));
  const current = sorted[sorted.length - 1].weight_kg;

  const today = new Date().toISOString().slice(0, 10);
  const week7Ago = new Date(Date.now() - 7 * 86400_000).toISOString().slice(0, 10);
  const last7 = sorted.filter((l) => l.date >= week7Ago && l.date <= today);
  const avg7 =
    last7.length > 0
      ? last7.reduce((s, l) => s + Number(l.weight_kg), 0) / last7.length
      : null;

  const allWeights = sorted.map((l) => Number(l.weight_kg));
  const min = Math.min(...allWeights);
  const max = Math.max(...allWeights);

  const prev7Start = new Date(Date.now() - 14 * 86400_000).toISOString().slice(0, 10);
  const prev7 = sorted.filter((l) => l.date >= prev7Start && l.date < week7Ago);
  const prevAvg =
    prev7.length > 0
      ? prev7.reduce((s, l) => s + Number(l.weight_kg), 0) / prev7.length
      : null;
  const change = avg7 !== null && prevAvg !== null ? avg7 - prevAvg : null;

  return { current, avg7, min, max, change };
}

export function WeightView({ logs, targetWeight }: Props) {
  const [range, setRange] = useState<Range>("30d");
  const [formOpen, setFormOpen] = useState(false);
  const [editLog, setEditLog] = useState<WeightLog | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [, startDelete] = useTransition();

  const stats = useMemo(() => computeStats(logs), [logs]);

  const visibleLogs = useMemo(
    () => filterByRange(logs, range),
    [logs, range]
  );

  // list sorted newest-first
  const listLogs = useMemo(
    () => [...logs].sort((a, b) => b.date.localeCompare(a.date)),
    [logs]
  );

  function handleExport() {
    const csv = weightLogsToCsv(listLogs);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `weight-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div className="max-w-lg mx-auto px-4 py-6 space-y-5">
        {/* header */}
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-medium text-neutral-900">Weight</h1>
          <div className="flex gap-2">
            <Button
              size="sm" variant="ghost"
              className="h-8 px-2 text-neutral-500"
              onClick={() => setImportOpen(true)}
            >
              <Upload className="h-4 w-4" />
            </Button>
            <Button
              size="sm" variant="ghost"
              className="h-8 px-2 text-neutral-500"
              onClick={handleExport}
              disabled={!logs.length}
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              className="h-8 px-3"
              onClick={() => { setEditLog(null); setFormOpen(true); }}
            >
              <Plus className="h-4 w-4 mr-1" /> Log
            </Button>
          </div>
        </div>

        {/* summary stats */}
        {stats && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <StatCard
              label="Current"
              value={`${Number(stats.current).toFixed(1)} kg`}
            />
            <StatCard
              label="7-day avg"
              value={stats.avg7 !== null ? `${stats.avg7.toFixed(1)} kg` : "—"}
              sub={
                stats.change !== null
                  ? `${stats.change > 0 ? "+" : ""}${stats.change.toFixed(1)} vs prev week`
                  : undefined
              }
            />
            <StatCard label="Min" value={`${stats.min.toFixed(1)} kg`} />
            <StatCard label="Max" value={`${stats.max.toFixed(1)} kg`} />
          </div>
        )}

        {/* line chart */}
        <WeightChart
          logs={visibleLogs}
          range={range}
          onRangeChange={setRange}
          targetWeight={targetWeight}
        />

        {/* log list */}
        <div className="rounded-2xl border border-neutral-100 overflow-hidden">
          {listLogs.length === 0 ? (
            <div className="py-12 text-center text-sm text-neutral-400">
              No entries yet
            </div>
          ) : (
            listLogs.map((log) => (
              <div
                key={log.id}
                className="group flex items-center gap-3 px-4 py-3 border-b border-neutral-50 last:border-0"
              >
                <div className="flex-1">
                  <p className="text-sm font-medium text-neutral-900">
                    {Number(log.weight_kg).toFixed(1)} kg
                  </p>
                  {log.note && (
                    <p className="text-xs text-neutral-400 truncate mt-0.5">{log.note}</p>
                  )}
                </div>
                <span className="text-xs text-neutral-400">{log.date}</span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => { setEditLog(log); setFormOpen(true); }}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-50 transition-colors"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() =>
                      startDelete(async () => { await deleteWeightLog(log.id); })
                    }
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <WeightForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditLog(null); }}
        log={editLog}
      />
      <WeightCsvImport
        open={importOpen}
        onClose={() => setImportOpen(false)}
      />
    </>
  );
}
