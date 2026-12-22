# JSON API

Use /api as prefix. All writes require the configured Origin, X-SplitStay header set to 1 and JSON for payloads. Keep the session cookie. Errors carry an error string. Expect 400 for validation, 401 for missing login, 403 for forbidden actions, 404 for hidden flats, 409 for conflicts and 429 for throttling.

| Method | Path | Data or result |
|---|---|---|
| POST | /auth/register | name, email, password |
| POST | /auth/login | email, password |
| POST | /auth/logout | revoke session |
| GET | /auth/me | null or id, name, flats |
| POST | /households | name |
| POST | /households/join | code |

Remaining paths follow /households/:id and require membership.

| Method | Path | Data or result |
|---|---|---|
| GET | ?page=0 | members, balances, transfers, expenses, payments, chores, activity, more |
| POST | /invites | admin generates replacement code |
| DELETE | /members/:uid | admin removes settled member without pending chores or payments |
| POST | /expenses | title, category, date, payer, total, mode, ids, weights |
| PATCH or DELETE | /expenses/:item | replace fields or delete as creator or admin |
| POST | /payments | receiver, total |
| PATCH | /payments/:item | receiver sets status confirmed or rejected |
| POST | /chores | title, uid, due, days (0, 1 or 7) |
| PATCH | /chores/:item | empty object to complete |

Dates use YYYY-MM-DD. Totals are paise. For equal use unit weights, exact uses paise, percentage uses basis points and shares uses integer counts. Match weights to participant IDs in order.

Bills also support POST /shopping with title, PATCH /shopping/:item with total, PATCH /discussion/:expense with message and resolve, and PATCH /monthly/:expense with action start, stop or generate. Generate requires the displayed due date as due. GET /expenses.csv exports every expense. Household GET includes report totals, pending count and dispute count.
