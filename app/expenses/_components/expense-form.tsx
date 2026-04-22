"use client";

import { useState, useTransition } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { addExpense, updateExpense } from "../actions";
import type { Category, Expense } from "@/lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  expense?: Expense | null;
}

export function ExpenseForm({ open, onClose, categories, expense }: Props) {
  const isEdit = !!expense;
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState<{
    name: string;
    amount: string;
    category_id: string;
    date: string;
    note: string;
  }>({
    name: expense?.name ?? "",
    amount: expense?.amount?.toString() ?? "",
    category_id: expense?.category_id ?? "",
    date: expense?.date ?? new Date().toISOString().slice(0, 10),
    note: expense?.note ?? "",
  });

  function set(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleClose() {
    setForm({
      name: "",
      amount: "",
      category_id: "",
      date: new Date().toISOString().slice(0, 10),
      note: "",
    });
    onClose();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      amount: parseFloat(form.amount),
      category_id: form.category_id || null,
      date: form.date,
      note: form.note.trim(),
    };
    startTransition(async () => {
      if (isEdit) {
        await updateExpense(expense.id, payload);
      } else {
        await addExpense(payload);
      }
      handleClose();
    });
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && handleClose()}>
      <SheetContent side="bottom" className="rounded-t-2xl px-6 pb-8">
        <SheetHeader className="mb-5 text-left">
          <SheetTitle className="text-base font-medium">
            {isEdit ? "Edit expense" : "Add expense"}
          </SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex gap-3">
            <div className="flex-1">
              <Label className="text-xs text-neutral-500 mb-1 block">Name</Label>
              <Input
                required
                placeholder="Coffee"
                value={form.name}
                onChange={(e) => set("name", e.target.value)}
              />
            </div>
            <div className="w-28">
              <Label className="text-xs text-neutral-500 mb-1 block">Amount ($)</Label>
              <Input
                required
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => set("amount", e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <Label className="text-xs text-neutral-500 mb-1 block">Category</Label>
              <Select value={form.category_id || null} onValueChange={(v) => set("category_id", v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select…" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      <span className="flex items-center gap-2">
                        <span
                          className="inline-block h-2 w-2 rounded-full"
                          style={{ background: c.color_text }}
                        />
                        {c.name}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-36">
              <Label className="text-xs text-neutral-500 mb-1 block">Date</Label>
              <Input
                type="date"
                required
                value={form.date}
                onChange={(e) => set("date", e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label className="text-xs text-neutral-500 mb-1 block">Note (optional)</Label>
            <Textarea
              placeholder="Optional note…"
              rows={2}
              value={form.note}
              onChange={(e) => set("note", e.target.value)}
              className="resize-none"
            />
          </div>

          <Button type="submit" disabled={pending} className="mt-1">
            {pending ? "Saving…" : isEdit ? "Save changes" : "Add expense"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
