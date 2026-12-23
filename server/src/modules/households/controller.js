import { change, summary } from "./actions.js";
import { csv } from "../expenses/reports.js";
export const read = ({ flat, request, user }) =>
  summary(flat, Object.fromEntries(request.nextUrl.searchParams), user.id);
export const write =
  (kind) =>
  ({ flat, user, request, body, params }) =>
    change(
      flat,
      user,
      request.method,
      kind,
      params.expenseId ??
        params.paymentId ??
        params.choreId ??
        params.memberId ??
        params.itemId ??
        params.noteId,
      body,
    );
export const download = ({ flat }) =>
  new Response(csv(flat), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="splitstay.csv"',
    },
  });
