"use client";

import { useState, useTransition } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { parseCsv, type CsvRow } from "@/lib/csv";
import { addExpense } from "../actions";
import type { Category } from "@/lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
  categories: Category[];
}

export function CsvImport({ open, onClose, categories }: Props) {
  const [rows, setRows] = useState<CsvRow[]>([]);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const parsed = parseCsv(text);
      if (!parsed.length) {
        setError("No valid rows found. Expected columns: date, name, amount, category, note");
      } else {
        setError("");
        setRows(parsed);
      }
    };
    reader.readAsText(file);
  }

  function handleImport() {
    startTransition(async () => {
      for (const row of rows) {
        const cat = categories.find(
          (c) => c.name.toLowerCase() === row.categoryName.toLowerCase()
        );
        await addExpense({
          name: row.name,
          amount: row.amount,
          category_id: cat?.id ?? null,
          date: row.date,
          note: row.note,
        });
      }
      setRows([]);
      onClose();
    });
  }

  function handleClose() {
    setRows([]);
    setError("");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">Import CSV</DialogTitle>
        </DialogHeader>

        <p className="text-xs text-neutral-500 -mt-1">
          Expected columns: <code className="font-mono">date, name, amount, category, note</code>
        </p>

        <input
          type="file"
          accept=".csv,text/csv"
          onChange={handleFile}
          className="text-sm text-neutral-600 file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-100 file:px-3 file:py-1.5 file:text-xs file:font-medium"
        />

        {error && <p className="text-xs text-red-500">{error}</p>}

        {rows.length > 0 && (
          <div className="rounded-xl border border-neutral-100 overflow-hidden">
            <div className="max-h-52 overflow-y-auto">
              <table className="w-full text-xs">
                <thead className="bg-neutral-50 sticky top-0">
                  <tr>
                    {["Date", "Name", "Amount", "Category"].map((h) => (
                      <th key={h} className="px-3 py-2 text-left font-medium text-neutral-500">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={i} className="border-t border-neutral-50">
                      <td className="px-3 py-1.5 text-neutral-500">{r.date}</td>
                      <td className="px-3 py-1.5 text-neutral-900">{r.name}</td>
                      <td className="px-3 py-1.5 text-neutral-900">${r.amount.toFixed(2)}</td>
                      <td className="px-3 py-1.5 text-neutral-500">{r.categoryName || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-neutral-100 px-3 py-2 text-xs text-neutral-500">
              {rows.length} rows ready to import
            </div>
          </div>
        )}

        <div className="flex gap-2 justify-end">
          <Button variant="ghost" size="sm" onClick={handleClose}>Cancel</Button>
          <Button
            size="sm"
            disabled={!rows.length || pending}
            onClick={handleImport}
          >
            {pending ? "Importing…" : `Import ${rows.length} rows`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
