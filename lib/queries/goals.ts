import { createClient } from "@/lib/supabase/server";
import type { Goal, Category, WeightLog } from "@/lib/types";

export interface GoalWithProgress {
  goal: Goal;
  category?: Category | null;
  current: number;      // spent this month OR current weight
  pct: number;          // 0-100+
}

export interface GoalsPageData {
  weightGoal: GoalWithProgress | null;
  monthlyBudget: GoalWithProgress | null;
  categoryBudgets: GoalWithProgress[];
  categories: Category[];
}

function monthBounds() {
  const now = new Date();
  const from = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const to = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${lastDay}`;
  return { from, to };
}

export async function getGoalsPageData(): Promise<GoalsPageData> {
  const supabase = await createClient();
  const { from, to } = monthBounds();

  const [goalsRes, expensesRes, categoriesRes, weightRes] = await Promise.all([
    supabase.from("goals").select("*, category:categories(*)"),
    supabase.from("expenses").select("amount, category_id").gte("date", from).lte("date", to),
    supabase.from("categories").select("*").order("created_at"),
    supabase.from("weight_logs").select("weight_kg").order("date", { ascending: false }).limit(1),
  ]);

  const goals = (goalsRes.data ?? []) as (Goal & { category?: Category | null })[];
  const expenses = expensesRes.data ?? [];
  const categories = (categoriesRes.data ?? []) as Category[];
  const currentWeight =
    weightRes.data?.[0] ? Number(weightRes.data[0].weight_kg) : null;

  // monthly spend totals
  const monthlyTotal = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const spendByCategory = new Map<string, number>();
  for (const e of expenses) {
    if (!e.category_id) continue;
    spendByCategory.set(
      e.category_id,
      (spendByCategory.get(e.category_id) ?? 0) + Number(e.amount)
    );
  }

  const weightGoalRaw = goals.find((g) => g.type === "weight");
  const monthlyGoalRaw = goals.find((g) => g.type === "monthly_budget");
  const catGoalRaws = goals.filter((g) => g.type === "category_budget");

  const weightGoal: GoalWithProgress | null = weightGoalRaw
    ? {
        goal: weightGoalRaw,
        current: currentWeight ?? 0,
        // for weight: progress = how close to goal (inverted if losing weight)
        pct: currentWeight !== null && weightGoalRaw.target_value
          ? Math.max(0, Math.min(100, ((currentWeight - weightGoalRaw.target_value) /
              (currentWeight - weightGoalRaw.target_value || 1)) * 100))
          : 0,
      }
    : null;

  const monthlyBudget: GoalWithProgress | null = monthlyGoalRaw?.target_value
    ? {
        goal: monthlyGoalRaw,
        current: monthlyTotal,
        pct: (monthlyTotal / monthlyGoalRaw.target_value) * 100,
      }
    : null;

  const categoryBudgets: GoalWithProgress[] = catGoalRaws
    .filter((g) => g.target_value)
    .map((g) => {
      const spent = g.category_id ? (spendByCategory.get(g.category_id) ?? 0) : 0;
      return {
        goal: g,
        category: g.category ?? null,
        current: spent,
        pct: (spent / g.target_value!) * 100,
      };
    });

  return { weightGoal, monthlyBudget, categoryBudgets, categories };
}
