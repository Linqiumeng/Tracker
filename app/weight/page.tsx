import { getWeightLogs } from "@/lib/queries/weight";
import { WeightView } from "./_components/weight-view";

export default async function WeightPage() {
  const logs = await getWeightLogs();
  return <WeightView logs={logs} />;
}
