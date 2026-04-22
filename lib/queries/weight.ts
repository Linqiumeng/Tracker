import { createClient } from "@/lib/supabase/server";
import type { WeightLog } from "@/lib/types";

export async function getWeightLogs(from?: string): Promise<WeightLog[]> {
  const supabase = await createClient();
  let query = supabase
    .from("weight_logs")
    .select("*")
    .order("date", { ascending: true });

  if (from) query = query.gte("date", from);

  const { data } = await query;
  return data ?? [];
}
