"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addWeightLog(data: {
  weight_kg: number;
  date: string;
  note: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthenticated");

  const { error } = await supabase.from("weight_logs").upsert(
    { ...data, user_id: user.id, note: data.note || null },
    { onConflict: "user_id,date" }
  );
  if (error) throw error;
  revalidatePath("/weight");
}

export async function updateWeightLog(
  id: string,
  data: { weight_kg: number; date: string; note: string }
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("weight_logs")
    .update({ ...data, note: data.note || null })
    .eq("id", id);
  if (error) throw error;
  revalidatePath("/weight");
}

export async function deleteWeightLog(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("weight_logs").delete().eq("id", id);
  if (error) throw error;
  revalidatePath("/weight");
}
