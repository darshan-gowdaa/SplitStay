import { requireSession } from "../session";

export default async function ProtectedHouseholds({ children }) {
  await requireSession();
  return children;
}
