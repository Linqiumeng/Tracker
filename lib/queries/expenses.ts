import { createClient } from "@/lib/supabase/server";
import type { Expense } from "@/lib/types";

export async function getExpenses(filters?: {
  categoryId?: string;
  from?: string;
  to?: string;
}): Promise<Expense[]> {
  const supabase = await createClient();
  let query = supabase
    .from("expenses")
    .select("*, category:categories(*)")
    .order("date", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters?.categoryId) query = query.eq("category_id", filters.categoryId);
  if (filters?.from) query = query.gte("date", filters.from);
  if (filters?.to) query = query.lte("date", filters.to);

  const { data } = await query;
  return data ?? [];
}
