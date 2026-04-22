import { getExpenses } from "@/lib/queries/expenses";
import { getCategories } from "@/lib/queries/categories";
import { ExpenseList } from "./_components/expense-list";

export default async function ExpensesPage() {
  const [expenses, categories] = await Promise.all([
    getExpenses(),
    getCategories(),
  ]);

  return <ExpenseList expenses={expenses} categories={categories} />;
}
