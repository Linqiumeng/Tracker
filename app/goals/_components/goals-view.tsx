"use client";

import { useState, useTransition, type ReactNode } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoalForm } from "./goal-form";
import { deleteGoal } from "../actions";
import type { GoalsPageData, GoalWithProgress } from "@/lib/queries/goals";
import type { Goal, Category } from "@/lib/types";

function ProgressBar({ pct }: { pct: number }) {
  const clamped = Math.min(pct, 100);
  const color =
    pct < 70 ? "bg-emerald-400" : pct < 90 ? "bg-amber-400" : "bg-red-400";
  return (
    <div className="h-1.5 w-full rounded-full bg-neutral-100 overflow-hidden">
      <div
        className={`h-1.5 rounded-full transition-all ${color}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

interface GoalCardProps {
  title: ReactNode;
  subtitle?: string;
  pct?: number;
  metaLeft?: string;
  metaRight?: string;
  onEdit: () => void;
  onDelete: () => Promise<void>;
}

function GoalCard({ title, subtitle, pct, metaLeft, metaRight, onEdit, onDelete }: GoalCardProps) {
  const [deleting, startDelete] = useTransition();
  return (
    <div className="rounded-2xl border border-neutral-100 px-4 py-4">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <div className="text-sm font-medium text-neutral-900">{title}</div>
          {subtitle && <p className="text-xs text-neutral-400 mt-0.5">{subtitle}</p>}
        </div>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={onEdit}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => startDelete(onDelete)}
            disabled={deleting}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-red-500 hover:bg-red-50 transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      {pct !== undefined && (
        <>
          <ProgressBar pct={pct} />
          <div className="flex justify-between mt-1.5 text-xs text-neutral-400">
            {metaLeft && <span>{metaLeft}</span>}
            {metaRight && <span>{metaRight}</span>}
          </div>
        </>
      )}
    </div>
  );
}

function WeightGoalCard({
  gp,
  onEdit,
  onDelete,
}: {
  gp: GoalWithProgress;
  onEdit: () => void;
  onDelete: () => Promise<void>;
}) {
  const target = gp.goal.target_value ?? 0;
  const current = gp.current;
  const diff = current - target;
  const statusText =
    diff === 0
      ? "Goal reached!"
      : diff > 0
      ? `${diff.toFixed(1)} kg to go`
      : `${Math.abs(diff).toFixed(1)} kg below target`;

  const pct = Math.max(0, Math.min(100, diff <= 0 ? 100 : (1 - diff / (diff + 1)) * 80));
  const deadline = gp.goal.deadline ? `deadline ${gp.goal.deadline}` : undefined;

  return (
    <GoalCard
      title={`Weight goal: ${target} kg`}
      subtitle={deadline}
      pct={pct}
      metaLeft={`current: ${current.toFixed(1)} kg`}
      metaRight={statusText}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
}

function BudgetGoalCard({
  gp,
  label,
  onEdit,
  onDelete,
}: {
  gp: GoalWithProgress;
  label: ReactNode;
  onEdit: () => void;
  onDelete: () => Promise<void>;
}) {
  const target = gp.goal.target_value ?? 0;
  const remaining = target - gp.current;
  const pctDisplay = `${Math.round(Math.min(gp.pct, 999))}%`;
  const cat = gp.category as Category | null;

  return (
    <GoalCard
      title={label}
      subtitle={cat ? undefined : "this month"}
      pct={gp.pct}
      metaLeft={`$${gp.current.toFixed(2)} spent`}
      metaRight={
        remaining >= 0
          ? `$${remaining.toFixed(2)} left · ${pctDisplay}`
          : `$${Math.abs(remaining).toFixed(2)} over · ${pctDisplay}`
      }
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );
}

type FormState =
  | { open: false }
  | { open: true; defaultType: Goal["type"]; existing: Goal | null };

export function GoalsView({ weightGoal, monthlyBudget, categoryBudgets, categories }: GoalsPageData) {
  const [formState, setFormState] = useState<FormState>({ open: false });

  function openNew(type: Goal["type"]) {
    setFormState({ open: true, defaultType: type, existing: null });
  }
  function openEdit(goal: Goal) {
    setFormState({ open: true, defaultType: goal.type, existing: goal });
  }
  function close() {
    setFormState({ open: false });
  }

  return (
    <>
      <div className="max-w-lg mx-auto px-4 py-6 space-y-8">
        <h1 className="text-xl font-medium text-neutral-900">Goals</h1>

        {/* weight goal */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-neutral-500">Weight</p>
            {!weightGoal && (
              <Button size="sm" variant="ghost" className="h-7 px-2 text-xs gap-1" onClick={() => openNew("weight")}>
                <Plus className="h-3.5 w-3.5" /> Set goal
              </Button>
            )}
          </div>
          {weightGoal ? (
            <WeightGoalCard
              gp={weightGoal}
              onEdit={() => openEdit(weightGoal.goal)}
              onDelete={() => deleteGoal(weightGoal.goal.id)}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-neutral-200 py-8 text-center text-sm text-neutral-400">
              No weight goal set
            </div>
          )}
        </section>

        {/* monthly budget */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-neutral-500">Monthly budget</p>
            {!monthlyBudget && (
              <Button size="sm" variant="ghost" className="h-7 px-2 text-xs gap-1" onClick={() => openNew("monthly_budget")}>
                <Plus className="h-3.5 w-3.5" /> Set budget
              </Button>
            )}
          </div>
          {monthlyBudget ? (
            <BudgetGoalCard
              gp={monthlyBudget}
              label={`Monthly budget: $${monthlyBudget.goal.target_value?.toFixed(0)}`}
              onEdit={() => openEdit(monthlyBudget.goal)}
              onDelete={() => deleteGoal(monthlyBudget.goal.id)}
            />
          ) : (
            <div className="rounded-2xl border border-dashed border-neutral-200 py-8 text-center text-sm text-neutral-400">
              No monthly budget set
            </div>
          )}
        </section>

        {/* per-category budgets */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-neutral-500">Category budgets</p>
            <Button size="sm" variant="ghost" className="h-7 px-2 text-xs gap-1" onClick={() => openNew("category_budget")}>
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          </div>
          {categoryBudgets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-200 py-8 text-center text-sm text-neutral-400">
              No category budgets set
            </div>
          ) : (
            <div className="space-y-3">
              {categoryBudgets.map((gp) => {
                const cat = gp.category as Category | null;
                return (
                  <BudgetGoalCard
                    key={gp.goal.id}
                    gp={gp}
                    label={
                      cat ? (
                        <span className="flex items-center gap-2">
                          <span
                            className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                            style={{ color: cat.color_text, background: cat.color_bg }}
                          >
                            {cat.name}
                          </span>
                          <span className="text-neutral-400 text-xs">
                            budget: ${gp.goal.target_value?.toFixed(0)}
                          </span>
                        </span>
                      ) : (
                        `Budget: $${gp.goal.target_value?.toFixed(0)}`
                      )
                    }
                    onEdit={() => openEdit(gp.goal)}
                    onDelete={() => deleteGoal(gp.goal.id)}
                  />
                );
              })}
            </div>
          )}
        </section>
      </div>

      {formState.open && (
        <GoalForm
          open
          onClose={close}
          defaultType={formState.defaultType as "weight" | "monthly_budget" | "category_budget"}
          existingGoal={formState.existing}
          categories={categories}
        />
      )}
    </>
  );
}
