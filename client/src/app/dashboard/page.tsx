import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { initializeSchema } from "../../../../server/src/config/db";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const metadata = {
  title: "Dashboard — AjaDocs",
};

export default async function DashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  await initializeSchema();

  return <DashboardShell userId={session.userId} />;
}
