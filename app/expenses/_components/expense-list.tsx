"use client";

import { useState, useTransition, useMemo } from "react";
import { Pencil, Trash2, Plus, Tags, Download, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DonutChart, type DonutSlice } from "@/components/donut-chart";
import { ExpenseForm } from "./expense-form";
import { CategoryManager } from "./category-manager";
import { CsvImport } from "./csv-import";
import { deleteExpense } from "../actions";
import { expensesToCsv } from "@/lib/csv";
import type { Category, Expense } from "@/lib/types";

interface Props {
  expenses: Expense[];
  categories: Category[];
}

function CategoryPill({
  cat,
  active,
  onClick,
}: {
  cat: Category | null;
  active: boolean;
  onClick: () => void;
}) {
  if (!cat) {
    return (
      <button
        onClick={onClick}
        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
          active
            ? "bg-neutral-900 text-white"
            : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
        }`}
      >
        All
      </button>
    );
  }
  return (
    <button
      onClick={onClick}
      className="rounded-full px-3 py-1 text-xs font-medium transition-opacity"
      style={{
        background: active ? cat.color_text : cat.color_bg,
        color: active ? "#fff" : cat.color_text,
        opacity: 1,
      }}
    >
      {cat.name}
    </button>
  );
}

function ExpenseRow({
  expense,
  onEdit,
  onDelete,
}: {
  expense: Expense;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const cat = expense.category as Category | null;
  return (
    <div className="group flex items-center gap-3 px-4 py-3 border-b border-neutral-50 last:border-0">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-sm font-medium text-neutral-900 truncate">{expense.name}</span>
          {cat && (
            <span
              className="shrink-0 rounded-full px-2 py-0.5 text-xs font-medium"
              style={{ color: cat.color_text, background: cat.color_bg }}
            >
              {cat.name}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-400">{expense.date}</span>
          {expense.note && (
            <span className="text-xs text-neutral-400 truncate">· {expense.note}</span>
          )}
        </div>
      </div>
      <span className="text-sm font-medium text-neutral-900 shrink-0">
        ${Number(expense.amount).toFixed(2)}
      </span>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={onEdit}
          className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-50 transition-colors"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={onDelete}
          className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 transition-colors"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

export function ExpenseList({ expenses, categories }: Props) {
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editExpense, setEditExpense] = useState<Expense | null>(null);
  const [catOpen, setCatOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [, startDelete] = useTransition();

  const filtered = useMemo(
    () => (activeCat ? expenses.filter((e) => e.category_id === activeCat) : expenses),
    [expenses, activeCat]
  );

  const donutData = useMemo<DonutSlice[]>(() => {
    const byCategory = new Map<string, { slice: DonutSlice; total: number }>();
    for (const e of filtered) {
      const cat = e.category as Category | null;
      const key = cat?.id ?? "__none__";
      if (!byCategory.has(key)) {
        byCategory.set(key, {
          slice: {
            name: cat?.name ?? "Uncategorised",
            value: 0,
            colorText: cat?.color_text ?? "#a3a3a3",
            colorBg: cat?.color_bg ?? "#f5f5f5",
          },
          total: 0,
        });
      }
      byCategory.get(key)!.slice.value += Number(e.amount);
    }
    return Array.from(byCategory.values())
      .map((v) => v.slice)
      .sort((a, b) => b.value - a.value);
  }, [filtered]);

  function handleExport() {
    const csv = expensesToCsv(filtered);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* header */}
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-medium text-neutral-900">Expenses</h1>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              className="h-8 px-2 text-neutral-500"
              onClick={() => setCatOpen(true)}
            >
              <Tags className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 px-2 text-neutral-500"
              onClick={() => setImportOpen(true)}
            >
              <Upload className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 px-2 text-neutral-500"
              onClick={handleExport}
              disabled={!filtered.length}
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              className="h-8 px-3"
              onClick={() => { setEditExpense(null); setFormOpen(true); }}
            >
              <Plus className="h-4 w-4 mr-1" /> Add
            </Button>
          </div>
        </div>

        {/* category filter pills */}
        <div className="flex gap-2 flex-wrap">
          <CategoryPill cat={null} active={!activeCat} onClick={() => setActiveCat(null)} />
          {categories.map((c) => (
            <CategoryPill
              key={c.id}
              cat={c}
              active={activeCat === c.id}
              onClick={() => setActiveCat(activeCat === c.id ? null : c.id)}
            />
          ))}
        </div>

        {/* donut chart */}
        {filtered.length > 0 && (
          <div className="rounded-2xl border border-neutral-100 p-4">
            <DonutChart data={donutData} />
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 justify-center">
              {donutData.map((s) => (
                <div key={s.name} className="flex items-center gap-1.5 text-xs">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: s.colorText }}
                  />
                  <span className="text-neutral-600">{s.name}</span>
                  <span className="text-neutral-400">${s.value.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* expense list */}
        <div className="rounded-2xl border border-neutral-100 overflow-hidden">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-neutral-400">
              No expenses yet
            </div>
          ) : (
            filtered.map((e) => (
              <ExpenseRow
                key={e.id}
                expense={e}
                onEdit={() => { setEditExpense(e); setFormOpen(true); }}
                onDelete={() =>
                  startDelete(async () => {
                    await deleteExpense(e.id);
                  })
                }
              />
            ))
          )}
        </div>
      </div>

      <ExpenseForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditExpense(null); }}
        categories={categories}
        expense={editExpense}
      />
      <CategoryManager
        open={catOpen}
        onClose={() => setCatOpen(false)}
        categories={categories}
      />
      <CsvImport
        open={importOpen}
        onClose={() => setImportOpen(false)}
        categories={categories}
      />
    </>
  );
}
