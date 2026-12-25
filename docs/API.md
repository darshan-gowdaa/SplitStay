# SplitStay HTTP API

Next.js route handlers under `app/api` run on both the Express host and Vercel. Every endpoint uses `/api` as a prefix. Send JSON and keep the `HttpOnly`, `SameSite=Strict` session cookie. Writes require exact `Origin === process.env.ORIGIN` and `X-SplitStay: 1`. Body limit is `16 KiB` (`413`), except `POST` uploads to `/auth/profile/qr`, `/households/{householdId}/settlements`, and `/households/{householdId}/settlements/{paymentId}/proof` which allow up to `768 KiB` (`MAX_PROOF_REQUEST_BYTES = 786432`) for a `500 KB` compressed PNG, JPEG, or WebP screenshot. API responses are `Cache-Control: private, no-store`.

| Method | Path | Purpose or fields |
|---|---|---|
| POST | `/auth/register` | `name`, `email`, `password` (10–128 chars). `@demo.splitstay.invalid` is reserved for seeded demo users. |
| POST | `/auth/login` | `email`, `password` |
| POST | `/auth/logout` | Revoke matching session UUID and clear cookie |
| GET | `/auth/session` | `null` or a session summary with `id`, `name`, `preferencesOnboardingPending`, and `flats` |
| PATCH | `/auth/onboarding` | Mark preference setup complete for the current account. Send an empty JSON object. |
| GET, PATCH | `/auth/profile` | Read `{ id, name, email, upiId, hasQr }` or update `{ upiId }` (empty string clears; synced to household member records) |
| GET, POST, DELETE | `/auth/profile/qr` | Download own or shared-flatmate (`?uid={id}`) UPI QR image (`Content-Type`, `X-Content-Type-Options: nosniff`, `Cache-Control: private, no-store`), upload `{ proof: { mimeType, base64 } }`, or remove saved QR |
| GET | `/auth/received-proofs` | List received payments across your households that have an attached screenshot (`{ items }`) |
| POST | `/households` | `name` |
| POST | `/households/join` | `code` (12-char `[A-Za-z0-9_-]`) |
| GET, POST | `/demo/flatmates` | Local `--demo` or hosted when `ENABLE_DEMO=true`. Read names or select `{ name }`. |

Remaining paths follow `/households/{householdId}`. Every request checks authentication and `{ _id: householdId, "members.uid": user.id }`. Non-members receive `404`, including CSV export.

| Method | Relative path | Purpose or fields |
|---|---|---|
| GET | `?page=0` | Overview, `hasInvite`, `inviteExpires`, `balances`, `breakdown` (paid, share, sent, received), `expenseCount`, `transfers`, `report`, `pendingPairs`, `shopping`, `chores`, `members`, paged history (`expenses`, `payments`, `activity`), `more`. `reviewPayment` is the newest pending payment addressed to the caller. With `?review={paymentId}`, it returns that pending payment if addressed to the caller. Both lookups work across history pages. Receipt fields (`utr`, `hasProof`) are visible to the payer and receiver only. |
| POST | `/invites` | Admin creates/replaces 24h invite code (`{ code, expires }`) |
| DELETE | `/invites` | Admin revokes current invite code |
| DELETE | `/members/{memberId}` | Admin removes settled member with no pending payments or active chores (`404` missing, `400` self/unsettled) |
| GET | `/expenses` | Search the whole ledger with optional `q`, `month` (YYYY-MM), `bill` (ID), `filter` (all, mine, disputed, monthly), `sort` (newest, oldest, highest, lowest, title) and zero-based `page`. Returns up to 20 rows, full matched paise total, counts by filter, page and pages. |
| POST | `/expenses` | `title`, `category`, `date`, `payer`, `total` (paise), `mode`, `ids`, `weights` |
| PATCH, DELETE | `/expenses/{expenseId}` | Replace or delete as creator or admin (blocked if past member involved) |
| PATCH | `/expenses/{expenseId}/discussion` | `message` and `resolve` (`resolve` creator/admin only) |
| PATCH | `/expenses/{expenseId}/recurrence` | `action`: `start`, `stop`, or `generate` (with displayed `due` date) |
| GET | `/expenses.csv` | Download full formula-safe expense ledger CSV (rate-limited) |
| POST | `/settlements` | `receiver`, `total` (paise `<=` suggested transfer; partial allowed), optional `utr` (6–32 alphanumeric), optional `proof` screenshot |
| GET, POST | `/settlements/{paymentId}/proof` | Download the attached screenshot as the payer or receiver (`404` if unavailable). The response includes `Content-Type`, `X-Content-Type-Options: nosniff` and `Cache-Control: private, no-store`. Upload `{ proof: { mimeType, base64 } }` as payer while the payment is `pending` (`403` otherwise). |
| PATCH | `/settlements/{paymentId}` | Receiver sets `status`: `confirmed` (re-verifies transfers -> `409` if stale) or `rejected` |
| DELETE | `/settlements/{paymentId}` | Payer cancels their own pending payment |
| POST | `/chores` | `title`, `uid`, `due`, `days` (`0`, `1`, `7`, `14`, or `30`) |
| PATCH | `/chores/{choreId}/completion` | Empty object `{}` to complete or rotate to next member |
| DELETE | `/chores/{choreId}` | Delete chore as admin or assignee |
| POST | `/notes` | Post a house notice with `text` and optional `pinned` |
| PATCH | `/notes/{noteId}` | Pin or unpin with `{ pinned: true }` or `{ pinned: false }` |
| DELETE | `/notes/{noteId}` | Delete a notice as its author or a household admin |
| POST | `/shopping-items` | `title` |
| PATCH | `/shopping-items/{itemId}/purchase` | `total` paid by caller, split equally across current members |
| DELETE | `/shopping-items/{itemId}` | Remove item without adding an expense |

Error JSON contains `{ error }`. Status codes: `400` validation, `401` missing auth, `403` forbidden, `404` unavailable, `405` unsupported method, `409` conflict/stale version/stale settlement, `413` oversized body, `429` rate limited.
