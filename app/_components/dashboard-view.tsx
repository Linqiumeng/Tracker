"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useMemo } from "react";
import { DonutChart, type DonutSlice } from "@/components/donut-chart";
import { WeightSparkline } from "./weight-sparkline";
import type { DashboardData } from "@/lib/queries/dashboard";
import type { Category, Expense } from "@/lib/types";

interface Props {
  data: DashboardData;
}

interface SummaryCardProps {
  label: string;
  value: string;
  sub?: string;
  subColor?: "green" | "red" | "neutral";
  href?: string;
}

function SummaryCard({ label, value, sub, subColor = "neutral", href }: SummaryCardProps) {
  const subColors = {
    green: "text-emerald-600",
    red: "text-red-500",
    neutral: "text-neutral-400",
  };

  const inner = (
    <div className="rounded-2xl border border-neutral-100 px-4 py-4 h-full">
      <p className="text-xs text-neutral-400 mb-2">{label}</p>
      <p className="text-2xl font-medium text-neutral-900 leading-none">{value}</p>
      {sub && (
        <p className={`text-xs mt-2 ${subColors[subColor]}`}>{sub}</p>
      )}
    </div>
  );

  if (href) {
    return <Link href={href} className="block">{inner}</Link>;
  }
  return inner;
}

export function DashboardView({ data }: Props) {
  const {
    weeklyTotal,
    monthlyTotal,
    currentWeight,
    weight30dChange,
    weekExpenses,
    weight30d,
    recentExpenses,
  } = data;

  const donutData = useMemo<DonutSlice[]>(() => {
    const byCategory = new Map<string, DonutSlice>();
    for (const e of weekExpenses) {
      const cat = e.category as Category | null;
      const key = cat?.id ?? "__none__";
      if (!byCategory.has(key)) {
        byCategory.set(key, {
          name: cat?.name ?? "Uncategorised",
          value: 0,
          colorText: cat?.color_text ?? "#a3a3a3",
          colorBg: cat?.color_bg ?? "#f5f5f5",
        });
      }
      byCategory.get(key)!.value += Number(e.amount);
    }
    return Array.from(byCategory.values()).sort((a, b) => b.value - a.value);
  }, [weekExpenses]);

  const weightSubColor =
    weight30dChange === null
      ? "neutral"
      : weight30dChange < 0
      ? "green"
      : weight30dChange > 0
      ? "red"
      : "neutral";

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
      <h1 className="text-xl font-medium text-neutral-900">Overview</h1>

      {/* 4 summary cards — 2×2 grid */}
      <div className="grid grid-cols-2 gap-3">
        <SummaryCard
          label="This week"
          value={`$${weeklyTotal.toFixed(2)}`}
          sub="expenses"
          href="/expenses"
        />
        <SummaryCard
          label="This month"
          value={`$${monthlyTotal.toFixed(2)}`}
          sub="expenses"
          href="/expenses"
        />
        <SummaryCard
          label="Current weight"
          value={currentWeight !== null ? `${currentWeight.toFixed(1)} kg` : "—"}
          href="/weight"
        />
        <SummaryCard
          label="30-day change"
          value={
            weight30dChange !== null
              ? `${weight30dChange > 0 ? "+" : ""}${weight30dChange.toFixed(1)} kg`
              : "—"
          }
          sub={weight30dChange !== null ? "vs 30 days ago" : "no data yet"}
          subColor={weightSubColor}
          href="/weight"
        />
      </div>

      {/* this week's expense donut */}
      <section className="rounded-2xl border border-neutral-100 p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-neutral-700">This week</p>
          <Link
            href="/expenses"
            className="flex items-center gap-1 text-xs text-neutral-400 hover:text-neutral-700 transition-colors"
          >
            All expenses <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        {weekExpenses.length === 0 ? (
          <div className="flex h-40 items-center justify-center text-sm text-neutral-400">
            No expenses this week
          </div>
        ) : (
          <>
            <DonutChart data={donutData} total={weeklyTotal} />
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 justify-center">
              {donutData.map((s) => (
                <div key={s.name} className="flex items-center gap-1.5 text-xs">
                  <span className="h-2 w-2 rounded-full" style={{ background: s.colorText }} />
                  <span className="text-neutral-600">{s.name}</span>
                  <span className="text-neutral-400">${s.value.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </>
        )}
      </section>

      {/* last 30 days weight sparkline */}
      <section className="rounded-2xl border border-neutral-100 p-4">
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-medium text-neutral-700">Weight — last 30 days</p>
          <Link
            href="/weight"
            className="flex items-center gap-1 text-xs text-neutral-400 hover:text-neutral-700 transition-colors"
          >
            Details <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <WeightSparkline logs={weight30d} />
      </section>

      {/* recent expenses */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-neutral-700">Recent expenses</p>
          <Link
            href="/expenses"
            className="flex items-center gap-1 text-xs text-neutral-400 hover:text-neutral-700 transition-colors"
          >
            See all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
        <div className="rounded-2xl border border-neutral-100 overflow-hidden">
          {recentExpenses.length === 0 ? (
            <div className="py-10 text-center text-sm text-neutral-400">
              No expenses yet
            </div>
          ) : (
            recentExpenses.map((e) => {
              const cat = (e as Expense & { category: Category | null }).category;
              return (
                <div
                  key={e.id}
                  className="flex items-center gap-3 px-4 py-3 border-b border-neutral-50 last:border-0"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-neutral-900 truncate">{e.name}</span>
                      {cat && (
                        <span
                          className="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium"
                          style={{ color: cat.color_text, background: cat.color_bg }}
                        >
                          {cat.name}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-neutral-400 mt-0.5">{e.date}</p>
                  </div>
                  <span className="text-sm font-medium text-neutral-900 shrink-0">
                    ${Number(e.amount).toFixed(2)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
