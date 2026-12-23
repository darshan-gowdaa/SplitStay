import { browseExpenses } from "./service.js";

export function browse({ flat, user, request }) {
  return browseExpenses(
    flat,
    user.id,
    Object.fromEntries(request.nextUrl.searchParams),
  );
}
