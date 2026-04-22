"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

// ── expenses ─────────────────────────────────────────────────

export async function addExpense(data: {
  name: string;
  amount: number;
  category_id: string | null;
  date: string;
  note: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthenticated");

  const { error } = await supabase.from("expenses").insert({
    ...data,
    user_id: user.id,
    note: data.note || null,
    category_id: data.category_id || null,
  });
  if (error) throw error;
  revalidatePath("/expenses");
}

export async function updateExpense(
  id: string,
  data: {
    name: string;
    amount: number;
    category_id: string | null;
    date: string;
    note: string;
  }
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("expenses")
    .update({ ...data, note: data.note || null, category_id: data.category_id || null })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/expenses");
}

export async function deleteExpense(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/expenses");
}

// ── categories ────────────────────────────────────────────────

export async function addCategory(data: {
  name: string;
  color_text: string;
  color_bg: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthenticated");

  const { error } = await supabase.from("categories").insert({ ...data, user_id: user.id });
  if (error) throw error;
  revalidatePath("/expenses");
}

export async function updateCategory(
  id: string,
  data: { name: string; color_text: string; color_bg: string }
) {
  const supabase = await createClient();
  const { error } = await supabase.from("categories").update(data).eq("id", id);
  if (error) throw error;
  revalidatePath("/expenses");
}

export async function deleteCategory(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/expenses");
}
