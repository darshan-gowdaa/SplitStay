# SplitStay HTTP API

The Next.js route handlers under app/api run on the Node server. Every endpoint uses /api as a prefix. Send JSON and keep the HttpOnly session cookie. Writes require the configured Origin and X-SplitStay header set to 1. The body limit is 16 KiB. API responses are private and uncached.

| Method | Path | Purpose or fields |
|---|---|---|
| POST | /auth/register | name, email, password |
| POST | /auth/login | email, password |
| POST | /auth/logout | Revoke this session |
| GET | /auth/session | null or id, name and households |
| POST | /households | name |
| POST | /households/join | code |
| GET, POST | /demo/flatmates | Local demo only. Read names or select by name. |

Remaining paths follow /households/{householdId}. The shared endpoint checks the authenticated user and the membership query before calling the service. A nonmember receives 404 even for CSV.

| Method | Relative path | Purpose or fields |
|---|---|---|
| GET | ?page=0 | Household overview, computed balances, transfers, report, pending pairs, shopping, members and paged history |
| POST | /invites | Admin replaces the code, valid for 24 hours |
| DELETE | /members/{memberId} | Remove settled member without pending chores or payments |
| POST | /expenses | title, category, date, payer, total, mode, ids, weights |
| PATCH or DELETE | /expenses/{expenseId} | Replace expense fields or delete as creator or admin |
| PATCH | /expenses/{expenseId}/discussion | message and resolve |
| PATCH | /expenses/{expenseId}/recurrence | action is start, stop or generate. Include displayed due date as due when generating. |
| GET | /expenses.csv | Download the full expense ledger |
| POST | /settlements | receiver, total |
| PATCH | /settlements/{paymentId} | Receiver sets status to confirmed or rejected |
| POST | /chores | title, uid, due, days (0, 1 or 7) |
| PATCH | /chores/{choreId}/completion | Empty object to complete or advance |
| POST | /shopping-items | title |
| PATCH | /shopping-items/{itemId}/purchase | total paid by the caller, split equally |

Dates use YYYY-MM-DD. Totals are paise. For equal use unit weights, exact uses paise, percentage uses basis points and shares uses integer counts. Match weights to participant IDs in order.

Application errors include an error string. Expect 400 for validation, 401 for missing login, 403 for forbidden actions, 404 for unavailable resources, 405 for unsupported methods, 409 for conflicts, 413 for oversized bodies and 429 for throttling.
