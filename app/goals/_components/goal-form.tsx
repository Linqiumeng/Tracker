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
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { upsertGoal } from "../actions";
import type { Category, Goal } from "@/lib/types";

type GoalType = "weight" | "monthly_budget" | "category_budget";

interface Props {
  open: boolean;
  onClose: () => void;
  defaultType?: GoalType;
  existingGoal?: Goal | null;
  categories: Category[];
}

export function GoalForm({ open, onClose, defaultType = "weight", existingGoal, categories }: Props) {
  const [pending, startTransition] = useTransition();
  const [type, setType] = useState<GoalType>(
    (existingGoal?.type as GoalType) ?? defaultType
  );
  const [targetValue, setTargetValue] = useState(
    existingGoal?.target_value?.toString() ?? ""
  );
  const [deadline, setDeadline] = useState(existingGoal?.deadline ?? "");
  const [categoryId, setCategoryId] = useState(existingGoal?.category_id ?? "");

  function handleClose() {
    setTargetValue("");
    setDeadline("");
    setCategoryId("");
    onClose();
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(async () => {
      await upsertGoal({
        type,
        target_value: parseFloat(targetValue),
        deadline: deadline || undefined,
        category_id: type === "category_budget" ? categoryId || null : null,
      });
      handleClose();
    });
  }

  const labels: Record<GoalType, string> = {
    weight: "Target weight (kg)",
    monthly_budget: "Monthly budget ($)",
    category_budget: "Category budget ($)",
  };

  return (
    <Sheet open={open} onOpenChange={(o) => !o && handleClose()}>
      <SheetContent side="bottom" className="rounded-t-2xl px-6 pb-8">
        <SheetHeader className="mb-5 text-left">
          <SheetTitle className="text-base font-medium">
            {existingGoal ? "Edit goal" : "Set goal"}
          </SheetTitle>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {!existingGoal && (
            <div>
              <Label className="text-xs text-neutral-500 mb-1 block">Goal type</Label>
              <Select value={type} onValueChange={(v) => setType((v ?? "weight") as GoalType)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weight">Weight goal</SelectItem>
                  <SelectItem value="monthly_budget">Monthly budget</SelectItem>
                  <SelectItem value="category_budget">Category budget</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {type === "category_budget" && (
            <div>
              <Label className="text-xs text-neutral-500 mb-1 block">Category</Label>
              <Select value={categoryId || null} onValueChange={(v) => setCategoryId(v ?? "")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category…" />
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
          )}

          <div className="flex gap-3">
            <div className="flex-1">
              <Label className="text-xs text-neutral-500 mb-1 block">{labels[type]}</Label>
              <Input
                required
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
              />
            </div>
            {type === "weight" && (
              <div className="flex-1">
                <Label className="text-xs text-neutral-500 mb-1 block">Deadline (optional)</Label>
                <Input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                />
              </div>
            )}
          </div>

          <Button
            type="submit"
            disabled={pending || (type === "category_budget" && !categoryId)}
            className="mt-1"
          >
            {pending ? "Saving…" : "Save goal"}
          </Button>
        </form>
      </SheetContent>
    </Sheet>
  );
}
