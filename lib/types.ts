export interface Category {
  id: string;
  user_id: string;
  name: string;
  color_text: string;
  color_bg: string;
  created_at: string;
}

export interface Expense {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  category_id: string | null;
  date: string;
  note: string | null;
  created_at: string;
  category?: Category | null;
}

export interface WeightLog {
  id: string;
  user_id: string;
  weight_kg: number;
  date: string;
  note: string | null;
  created_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  type: "weight" | "monthly_budget" | "category_budget";
  target_value: number | null;
  deadline: string | null;
  category_id: string | null;
  created_at: string;
  updated_at: string;
}
