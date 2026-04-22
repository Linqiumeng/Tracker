import type { SupabaseClient } from "@supabase/supabase-js";

const DEFAULT_CATEGORIES = [
  { name: "groceries",     color_text: "#BA7517", color_bg: "#FAEEDA" },
  { name: "Delivery",      color_text: "#888780", color_bg: "#D3D1C7" },
  { name: "Amazon",        color_text: "#378ADD", color_bg: "#B5D4F4" },
  { name: "Entertainment", color_text: "#D85A30", color_bg: "#F5C4B3" },
  { name: "Else",          color_text: "#1D9E75", color_bg: "#9FE1CB" },
  { name: "房租",           color_text: "#7F77DD", color_bg: "#CECBF6" },
];

export async function seedDefaultCategories(
  supabase: SupabaseClient,
  userId: string
) {
  const { count } = await supabase
    .from("categories")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId);

  if (count && count > 0) return;

  await supabase.from("categories").insert(
    DEFAULT_CATEGORIES.map((c) => ({ ...c, user_id: userId }))
  );
}
