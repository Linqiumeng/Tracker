import { getGoalsPageData } from "@/lib/queries/goals";
import { GoalsView } from "./_components/goals-view";

export default async function GoalsPage() {
  const data = await getGoalsPageData();
  return <GoalsView {...data} />;
}
