# Explaining SplitStay & Interview Guide

Next.js 16 App Router serves the public SEO landing page and named routes. TanStack Query keeps authenticated household views synced (15s polling while signed in). Express 5 applies Helmet, per-request CSP nonces, `TRUST_PROXY`, and rate limiting. Next route handlers verify exact `Origin` + `X-SplitStay: 1`, authenticate via `HttpOnly` JWT, scope every query by household ID **and** member ID, and delegate business logic to services. Mongoose saves the household with optimistic concurrency (`VersionError` -> `409`). Pure integer-paise arithmetic in `shared/` guarantees exact splits and zero-sum balances.

## 5-Minute Interview Demo Script

1. **Public Landing (`/`, 30s)**: Show SSR metadata, honest `SoftwareApplication` JSON-LD, crisp M3E typography, and core promise.
2. **Demo Switcher (`/demo`, 30s)**: Pick **Ananya** (Gulmohar House, Bengaluru). Show hero credit balance, per-expense `"You lent / You owe"` delta, wavy chore progress, and discreet privacy eye toggle.
3. **Expenses & Splits (60s)**: Open **Bills**, use search/filter chips (`Disputed`, `Monthly`), open **Add expense**, switch to `Exact ₹` or `Percent %` to demonstrate live remaining-amount validation, expand a disputed bill and shopping list.
4. **Settlements (60s)**: Open **Settle**. Explain external-payment notice, confirm/reject **Meera's** pending ₹1,500 payment, explain why pending never moves balances and why stale confirmation returns `409`.
5. **Chores & Flat (60s)**: Show **Chores** friendly dates (`Overdue`, `Today`, `Tomorrow`) and filter chips. Open **Flat** -> Move-out statement -> Download safe CSV -> Print preview -> Invite create/copy/revoke.
6. **Appearance & Accessibility (60s)**: Open Settings -> switch to **OLED** / **Dusk**, change seed color & MCU variant, toggle **Motion Off**, toggle **Discreet mode**, preview original synthesized Web Audio cue (off by default).

## 42 Interview Questions & Answers

### Architecture & Stack
1. **Why this architecture?** Clean separation: Express handles HTTP security middleware, Next.js handles App Router pages + SEO + API routes, Mongoose stores versioned household state, and `shared/` keeps money math reusable and testable.
2. **Why Next.js with Express?** Keeps the MERN requirement (Express + MongoDB) intact while gaining Next.js App Router SSR for public SEO, metadata, route layouts, and Turbopack bundling.
3. **Why MongoDB?** A flat's expenses, payments, chores, shopping, and activity are tightly coupled and small (<2,000 docs), so one document with `optimisticConcurrency: true` makes every financial change atomic without complex multi-table joins.
4. **Why npm workspaces?** Shares `shared/money.js` and `shared/ledger.js` cleanly across server, client, and tests with one lockfile.
5. **Why client-only dynamic import for M3E?** `@m3e/web` registers browser Web Components (`customElements.define`) which do not exist during Node SSR.
6. **Why TanStack Query?** Gives caching, invalidation after mutations, offline detection (`onlineManager`), error states, and safe 15s polling with minimal boilerplate.
7. **Why CSS custom properties instead of Tailwind?** M3E themes are driven natively by `--md-sys-color-*` tokens from `@material/material-color-utilities`; raw CSS keeps dynamic palettes, OLED, Dusk, and contrast modes effortless.
8. **How does the app scale to 100,000 users?** Move growing arrays (`expenses`, `payments`, `chores`, `activity`) into separate indexed collections, use MongoDB multi-document transactions, add Redis-backed rate limiting, cursor pagination, and background workers for recurring bills/notifications.

### Financial Mathematics
9. **Why integer paise?** IEEE-754 floats drift (`0.1 + 0.2 !== 0.3`). Integer paise guarantees exact INR math down to `₹0.01`.
10. **Why `BigInt`?** `total * weight` can exceed `Number.MAX_SAFE_INTEGER` (`9e15`) for large weights or totals. `BigInt` keeps multiplication and division exact.
11. **How does rounding work?** Hamilton / largest-remainder method: floor each share, compute leftover paise, give `+1 paisa` to highest fractional remainders first, breaking ties deterministically by member ID.
12. **How do percentages work?** Stored as basis points (`1% = 100 bps`). Total must strictly equal `10000n`.
13. **How are shares validated?** Positive integer weights; proportional allocation uses `BigInt` sum.
14. **How is decimal input parsed safely?** Strict regex `/^\d+(\.\d{1,2})?$/` in `paise()` rejects >2 decimals (catching the `"10.123" -> 10123` bug), negatives, empty, and scientific notation.
15. **What does a positive balance mean?** The household owes this member money (`You get back`).
16. **Are balances stored in MongoDB?** Never. They are always derived from `expenses` + `confirmed` `payments`, so balances cannot drift from source records.
17. **What invariant holds across every household?** Zero-sum: the sum of all member net balances always equals `0`.
18. **How does debt simplification work?** Sort members by net balance ascending, greedily match largest debtor with largest creditor until every balance hits `0`. Preserves every member's net exactly.
19. **Is greedy simplification always minimum transfers?** No — finding the exact minimum transfer count is NP-hard (subset-sum). Greedy clears at least one person per transfer (`<= N - 1` transfers).
20. **Why must receivers confirm payments?** Prevents a payer from unilaterally reducing their debt without actually transferring money outside the app.
21. **How do we prevent double or stale settlement confirmation?** On confirmation, the server re-checks `ledger(flat).transfers` to verify the debt still exists for at least that amount; otherwise returns `409 Conflict`.
22. **Can a pending payment affect balances?** No. Only `status === "confirmed"` enters the ledger.
23. **How does member removal protect balances?** Blocked with `400` if balance !== 0, or any pending payment or incomplete chore involves that member.
24. **How does recurring billing stay idempotent?** Client sends the displayed `due` date; server checks `bill.next === due && bill.next <= today()` and advances `bill.next` atomically with `optimisticConcurrency`.
25. **How is leap February handled?** `nextMonth(date, originalDay)` clamps to the month's last day (28/29) then restores `originalDay` (e.g., 31) in March.

### Security
26. **How are passwords hashed?** Salted `scrypt` (`N=32768, r=8, p=1, maxmem=64MB`) compared with `timingSafeEqual`, plus dummy scrypt run for missing emails to reduce timing leaks.
27. **Why lower `scrypt` N from 131072 to 32768?** `N=131072` uses ~128MB RAM per concurrent call; 20 parallel unauthenticated logins can OOM a free-tier server (~2.5GB). `N=32768` cuts peak RAM 4x while remaining strong.
28. **Why `HttpOnly` + `SameSite=Strict` cookies?** Blocks JavaScript (`document.cookie`) from reading the session token (XSS mitigation) and stops cross-site cookie sending (CSRF mitigation).
29. **How is CSRF blocked?** Double defense: `SameSite=Strict` cookie + exact `Origin === process.env.ORIGIN` + custom header `X-SplitStay: 1`.
30. **How is logout enforced immediately?** Atomically `$unset`s `session` UUID in MongoDB and clears cookie; JWT verification alone is not trusted.
31. **How is household authorization enforced?** Single compound Mongo query `{ _id: householdId, "members.uid": user.id }`. Non-members get `404` (doesn't leak household existence).
32. **How are MongoDB operator injections blocked?** Strict Zod schemas reject objects where primitives are required and reject unknown keys; ObjectIds match `/^[a-f0-9]{24}$/`.
33. **How is CSV formula injection prevented?** Prefixes cells starting with `= + - @` (and full-width equivalents) after whitespace with `'`, strips newlines, escapes quotes.
34. **Why hash invite codes?** Stores SHA-256 digest instead of plaintext; leaking the DB dump cannot let attackers join flats.
35. **What happens on concurrent edits?** Mongoose `optimisticConcurrency: true` checks `__v`; losers get `VersionError` mapped to HTTP `409`.
36. **Why `TRUST_PROXY` env var?** Behind a reverse proxy, Express sees the proxy IP for everyone unless `trust proxy` is enabled — which would cause one user to rate-limit everybody.

### Frontend, UX, Accessibility, Testing & SEO
37. **How does theme switching avoid raw hex sprawl?** `@m3e/web` generates the full M3 tonal role palette dynamically from one seed hex + MCU variant + scheme (`light`/`dark`) + contrast level.
38. **How is reduced motion enforced inside Shadow DOM?** Zeroes all `--md-sys-motion-duration-*` tokens (not just `short1/short2`) AND sets `<MotionConfig reducedMotion="always">`.
39. **Why `tabular-nums` on money?** Fixed-width digits keep columns aligned when amounts update or animate.
40. **How does audio feedback avoid misleading users?** Disabled by default, original Web Audio tones (never UPI sounds), played only after server confirmation, silent for pending/rejected payments.
41. **How do we keep private pages out of Google without blocking `noindex`?** `robots.txt` allows crawling so Googlebot actually sees `meta[name=robots]` and HTTP `X-Robots-Tag: noindex, nofollow`. Never rely on `robots.txt` for privacy — access control enforces auth.
42. **What do automated tests NOT prove?** Axe catches only a subset of WCAG issues; local Lighthouse is a lab score, not real-user CrUX CWV; local in-memory Mongo doesn't test live Atlas latency or multi-instance rate limiting.
