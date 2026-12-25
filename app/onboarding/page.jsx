import { redirect } from "next/navigation";
import Workspace from "../Workspace";
import { requireSession } from "../session";

export const metadata = { title: "Set up SplitStay" };

export default async function OnboardingPage() {
  const user = await requireSession();
  if (!user.preferencesOnboardingPending) redirect("/households");
  return <Workspace />;
}
