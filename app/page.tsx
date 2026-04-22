import { getDashboardData } from "@/lib/queries/dashboard";
import { DashboardView } from "./_components/dashboard-view";

export default async function Home() {
  const data = await getDashboardData();
  return <DashboardView data={data} />;
}
