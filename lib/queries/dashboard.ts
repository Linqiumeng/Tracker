import { createClient } from "@/lib/supabase/server";
import type { Expense, WeightLog, Category, Goal } from "@/lib/types";

function isoWeekBounds(): { from: string; to: string } {
  const now = new Date();
  const day = now.getDay(); // 0=Sun
  const diffToMon = (day === 0 ? -6 : 1 - day);
  const mon = new Date(now);
  mon.setDate(now.getDate() + diffToMon);
  const sun = new Date(mon);
  sun.setDate(mon.getDate() + 6);
  return {
    from: mon.toISOString().slice(0, 10),
    to: sun.toISOString().slice(0, 10),
  };
}

function monthBounds(): { from: string; to: string } {
  const now = new Date();
  const from = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const to = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${lastDay}`;
  return { from, to };
}

export interface DashboardData {
  weeklyTotal: number;
  monthlyTotal: number;
  currentWeight: number | null;
  weight30dChange: number | null;
  weekExpenses: (Expense & { category: Category | null })[];
  weight30d: WeightLog[];
  recentExpenses: (Expense & { category: Category | null })[];
  monthlyBudgetGoal: Goal | null;
  weightGoal: Goal | null;
}

export async function getDashboardData(): Promise<DashboardData> {
  const supabase = await createClient();
  const week = isoWeekBounds();
  const month = monthBounds();
  const today = new Date().toISOString().slice(0, 10);
  const day30ago = new Date(Date.now() - 30 * 86400_000).toISOString().slice(0, 10);

  const [weekRes, monthRes, recentRes, weightAllRes, weight30dRes, goalsRes] = await Promise.all([
    supabase
      .from("expenses")
      .select("amount")
      .gte("date", week.from)
      .lte("date", week.to),
    supabase
      .from("expenses")
      .select("amount")
      .gte("date", month.from)
      .lte("date", month.to),
    supabase
      .from("expenses")
      .select("*, category:categories(*)")
      .order("date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("weight_logs")
      .select("*")
      .order("date", { ascending: false })
      .limit(2),
    supabase
      .from("weight_logs")
      .select("*")
      .gte("date", day30ago)
      .lte("date", today)
      .order("date", { ascending: true }),
    supabase
      .from("goals")
      .select("*")
      .in("type", ["monthly_budget", "weight"]),
  ]);

  const weeklyTotal = (weekRes.data ?? []).reduce(
    (s, e) => s + Number(e.amount),
    0
  );
  const monthlyTotal = (monthRes.data ?? []).reduce(
    (s, e) => s + Number(e.amount),
    0
  );

  const weightRows = weightAllRes.data ?? [];
  const currentWeight = weightRows.length > 0 ? Number(weightRows[0].weight_kg) : null;
  const weight30dChange =
    weightRows.length >= 2
      ? Number(weightRows[0].weight_kg) - Number(weightRows[weightRows.length - 1].weight_kg)
      : null;

  // fetch week expenses with categories for donut
  const { data: weekExpensesRaw } = await supabase
    .from("expenses")
    .select("*, category:categories(*)")
    .gte("date", week.from)
    .lte("date", week.to);

  const goals = (goalsRes.data ?? []) as Goal[];
  const monthlyBudgetGoal = goals.find((g) => g.type === "monthly_budget") ?? null;
  const weightGoal = goals.find((g) => g.type === "weight") ?? null;

  return {
    weeklyTotal,
    monthlyTotal,
    currentWeight,
    weight30dChange,
    weekExpenses: (weekExpensesRaw ?? []) as (Expense & { category: Category | null })[],
    weight30d: (weight30dRes.data ?? []) as WeightLog[],
    recentExpenses: (recentRes.data ?? []) as (Expense & { category: Category | null })[],
    monthlyBudgetGoal,
    weightGoal,
  };
}
