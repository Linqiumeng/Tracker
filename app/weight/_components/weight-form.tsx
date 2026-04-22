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
import { Button } from "@/components/ui/button";
import { addWeightLog, updateWeightLog } from "../actions";
import type { WeightLog } from "@/lib/types";

interface Props {
  open: boolean;
  onClose: () => void;
  log?: WeightLog | null;
}

export function WeightForm({ open, onClose, log }: Props) {
  const isEdit = !!log;
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState<{
    weight_kg: string;
    date: string;
    note: string;
  }>({
    weight_kg: log?.weight_kg?.toString() ?? "",
    date: log?.date ?? new Date().toISOString().slice(0, 10),
    note: log?.note ?? "",
  });

  function set(key: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleClose() {
    setForm({
      weight_kg: "",
      date: new Date().toISOString().slice(0, 10),
      note: "",
    });
    onClose();
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const payload = {
      weight_kg: parseFloat(form.weight_kg),
      date: form.date,
      note: form.note.trim(),
    };
    startTransition(async () => {
      if (isEdit) {
        await updateWeightLog(log.id, payload);
      } else {
        await addWeightLog(payload);
      }
      handleClose();
    });
  }

  return (
    <Sheet open={open} onOpenChange={(o) => !o && handleClose()}>
      <SheetContent side="bottom" className="rounded-t-2xl px-6 pb-8">
        <SheetHeader className="mb-5 text-left">
          <SheetTitle className="text-base font-medium">
            {isEdit ? "Edit entry" : "Log weight"}
          </SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex gap-3">
            <div className="w-32">
              <Label className="text-xs text-neutral-500 mb-1 block">Weight (kg)</Label>
              <Input
                required
                type="number"
                step="0.01"
                min="1"
                max="999"
                placeholder="70.0"
                value={form.weight_kg}
                onChange={(e) => set("weight_kg", e.target.value)}
              />
            </div>
            <div className="flex-1">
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
            {pending ? "Saving…" : isEdit ? "Save changes" : "Log weight"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
