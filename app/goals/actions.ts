"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function upsertGoal(data: {
  type: "weight" | "monthly_budget" | "category_budget";
  target_value: number;
  deadline?: string;
  category_id?: string | null;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthenticated");

  // weight and monthly_budget are singletons per user
  if (data.type === "weight" || data.type === "monthly_budget") {
    const { data: existing } = await supabase
      .from("goals")
      .select("id")
      .eq("user_id", user.id)
      .eq("type", data.type)
      .maybeSingle();

    if (existing) {
      await supabase
        .from("goals")
        .update({
          target_value: data.target_value,
          deadline: data.deadline ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id);
    } else {
      await supabase.from("goals").insert({
        user_id: user.id,
        type: data.type,
        target_value: data.target_value,
        deadline: data.deadline ?? null,
      });
    }
  } else {
    // category_budget: one per category
    const { data: existing } = await supabase
      .from("goals")
      .select("id")
      .eq("user_id", user.id)
      .eq("type", "category_budget")
      .eq("category_id", data.category_id!)
      .maybeSingle();

    if (existing) {
      await supabase
        .from("goals")
        .update({ target_value: data.target_value, updated_at: new Date().toISOString() })
        .eq("id", existing.id);
    } else {
      await supabase.from("goals").insert({
        user_id: user.id,
        type: "category_budget",
        target_value: data.target_value,
        category_id: data.category_id,
      });
    }
  }

  revalidatePath("/goals");
  revalidatePath("/");
}

export async function deleteGoal(id: string) {
  const supabase = await createClient();
  await supabase.from("goals").delete().eq("id", id);
  revalidatePath("/goals");
  revalidatePath("/");
}
