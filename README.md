<div align="center">

<img src="docs/home-1280.png" alt="SplitStay desktop overview showing Gulmohar House balances, monthly spending, recent expenses, and chores" width="100%" />

# SplitStay

SplitStay helps flatmates split rupee expenses, confirm repayments, share a shopping list and rotate chores.

<p>
  <a href="https://splitstay-rouge.vercel.app"><img src="https://shieldcn.dev/badge/Live%20App-Open-255cba.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=255cba&valueColor=ffffff" alt="Live App"></a>
  <a href="https://splitstay-rouge.vercel.app/demo"><img src="https://shieldcn.dev/badge/Demo-Gulmohar%20House-4c6d8e.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=4c6d8e&valueColor=ffffff" alt="Live Demo"></a>
  <img src="https://shieldcn.dev/badge/Stack-MERN%20%2B%20Next.js%2016-538a5d.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=538a5d&valueColor=ffffff" alt="MERN Stack">
  <img src="https://shieldcn.dev/badge/UI-M3E%202.16.0-66659e.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=66659e&valueColor=ffffff" alt="Material 3 Expressive">
  <img src="https://shieldcn.dev/badge/Currency-INR%20(Paise)-986b2e.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=986b2e&valueColor=ffffff" alt="INR integer paise">
  <a href="https://github.com/darshan-gowdaa/SplitStay/actions"><img src="https://shieldcn.dev/github/actions/workflow/status/darshan-gowdaa/SplitStay/ci.yml.svg?branch=master&label=CI&radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=538a5d&valueColor=ffffff" alt="CI Status"></a>
</p>

<sub>Dates follow Asia/Kolkata.</sub>

</div>

---

## How it works

Track shared costs such as rent, Wi-Fi and groceries in one household. SplitStay stores amounts in integer paise and updates balances when the receiver confirms an external UPI, bank or cash payment.

## Links

- **Live application:** [splitstay-rouge.vercel.app](https://splitstay-rouge.vercel.app)
- **Populated demo sandbox:** [splitstay-rouge.vercel.app/demo](https://splitstay-rouge.vercel.app/demo) (no password required, fictional data only)
- **Source code:** [github.com/darshan-gowdaa/SplitStay](https://github.com/darshan-gowdaa/SplitStay)

## Screenshots

<div align="center">
  <img src="docs/home-360.png" alt="Mobile Home overview" width="32%" />
  <img src="docs/bills.png" alt="Expenses list and filters" width="32%" />
  <img src="docs/settle.png" alt="Settle up and receiver confirmation" width="32%" />
</div>
<div align="center">
  <img src="docs/chores.png" alt="Chores rotation and workload balance" width="32%" />
  <img src="docs/flat.png" alt="Flat members, invites, and pinboard" width="32%" />
  <img src="docs/profile-360.png" alt="Profile UPI ID, QR code, and received screenshots" width="32%" />
</div>
<div align="center">
  <img src="docs/upi.png" alt="UPI payment sheet and proof upload" width="32%" />
  <img src="docs/reports.png" alt="Monthly spending reports and move-out statement" width="32%" />
  <img src="docs/night.png" alt="OLED dark mode overview" width="32%" />
</div>
<div align="center">
  <img src="docs/settings-360.png" alt="Settings and theme customization" width="32%" />
  <img src="docs/appearance.png" alt="Appearance palette and spring controls" width="32%" />
  <img src="docs/demo.png" alt="Demo flatmate picker" width="32%" />
</div>
<div align="center">
  <img src="docs/welcome-360.png" alt="Welcome page with interactive split preview" width="32%" />
  <img src="docs/login-360.png" alt="Login screen" width="32%" />
</div>

## Features & workflows

- **Exact INR splitting** — Equal, exact amount, percentage (basis points), and whole shares using integer paise and `BigInt` largest-remainder allocation. Includes an itemized receipt splitter with proportional GST and tip math.
- **Receiver-confirmed settlements** — SplitStay records payments made outside the app (UPI, bank, cash). Pending and rejected records never alter balances. Confirmation re-checks `ledger(flat).transfers` to reject stale or duplicate confirmations (`409`).
- **UPI handoff & payment proofs** — Save a default UPI ID and QR screenshot on Profile. Flatmates get deep links for UPI apps, a generated QR code, optional UTR entry (with duplicate detection), and magic-byte-verified proof image uploads (`POST/GET /settlements/:paymentId/proof`).
- **Expenses, disputes & recurring bills** — Search, filter (`All`, `You paid`, `Disputed`, `Monthly`), sort with deterministic `_id` tie-breakers, duplicate entries, open/resolve dispute threads, and generate monthly recurring bills idempotently.
- **Shared chores & shopping list** — Daily, weekly, fortnightly, and monthly rotations, fair-load assignment suggestions, claim/reassign actions, relative due labels (`Today`, `Tomorrow`, `Overdue`), and one-tap conversion of shopping items into equal expenses.
- **Reports & move-out workflow** — Monthly category trends, CSV export with formula-injection protection, printable move-out statement, and guards blocking member removal until balance, pending payments, and chores are cleared.
- **Optimistic non-financial UX** — Instant UI with automatic rollback on failure for house notes, shopping list items, and chore actions (`PATCH` completion included). Financial balances and settlements stay strictly server-confirmed.
- **Personalization & accessibility** — Material 3 Expressive (`@m3e/web` 2.16.0) with blue tonal default (`Ocean` `#255cba`), System/Light/Dark/Dusk/OLED modes persisted via SSR cookie (`splitstay_mode`), 9 MCU scheme variants, density/font/radius sliders, discreet privacy mode, optional confirmation tones (off by default), and route-matched skeletons with zero document reloads across nav links.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Next.js 16 App Router, TanStack Query, Motion, Recharts, CSS Modules & semantic tokens |
| Design system | Material 3 Expressive (`@m3e/web` 2.16.0), Material Color Utilities, `@blobatar/react`, Roboto Flex |
| Backend | Node.js, Express 5 (security host: Helmet, CSP nonce, CORS, CSRF header, rate limiting), Next.js `/api/**` Route Handlers |
| Database | MongoDB, Mongoose 9 (standalone-safe compensation rollbacks, indexed `SettlementProof` & `UserQr` collections) |
| Validation & math | Zod (strict schemas), shared pure integer-paise `allocatePaise` & `ledger` |
| Testing & CI | Vitest, Supertest, Playwright, `@axe-core/playwright`, ESLint, GitHub Actions (`npm audit`, failure artifacts) |

## Architecture

```mermaid
flowchart LR
  UI["Next.js 16 + React + TanStack Query"] -->|"Same-origin JSON + X-SplitStay:1"| API["Express 5 Security Host + Next Route Handlers"]
  API --> SVC["Domain Services (auth, households, expenses, settlements, chores)"]
  SVC --> DB["MongoDB + Mongoose 9"]
  SVC --> MATH["Shared Integer-Paise Math (shared/money.js, shared/ledger.js)"]
```

```text
app/            SSR pages, metadata, manifest.js, loading skeletons, /api/** Route Handlers
client/src/     M3E shell (<= 200 LOC per file), design tokens, Appearance settings, features
server/src/     Express 5 security middleware, domain services, Mongoose models, seed/demo
shared/         Pure split allocation (BigInt) and debt-simplification ledger math
tests/          Unit, security, and integration tests
e2e/            Playwright browser, Axe accessibility, and SEO checks
```

### Engineering choices

- **Integer paise everywhere:** Decimal strings are parsed strictly; floating-point arithmetic is never used for splits or balances. Every household's net balances sum to zero.
- **Standalone MongoDB safety:** Multi-collection updates (profile UPI sync, QR uploads, payment proof attachments) write primary state first and compensate on secondary failure instead of requiring a replica-set transaction.
- **SPA navigation without shadow-DOM reloads:** `<m3e-nav-item>` and header Settings `<m3e-icon-button>` run in pure button mode (no internal `href` anchor bypassing `preventDefault()`), keeping transitions fast with instant skeletons and zero white flashes.
- **Strict module size:** Every production JS/JSX file under `client/src/` and `server/src/` is kept at or below 200 lines.

## Run locally

Requires Node.js 26 and npm.

```sh
git clone https://github.com/darshan-gowdaa/SplitStay.git
cd SplitStay
npm ci
npm run dev
```

Open `http://localhost:3000`. On first launch, `mongodb-memory-server-core` downloads a local MongoDB binary and stores records in `.local-db` (no external setup needed).

### Run the populated demo locally

```sh
npm run build
npm run demo
```

Visit `http://localhost:3100/demo` and pick **Ananya**, **Kabir**, **Meera**, **Rohan**, or **Isha** (Gulmohar House, Bengaluru — 5 fictional members, recurring bills, disputes, shopping items, chores, and an empty `"New flat"` household). Local demo binds to `127.0.0.1` with a disposable database. UPI deep links and QR generation are disabled in demo mode.

## Testing & verification

<img src="docs/playwright-logo.svg" width="24" height="24" alt=""> Playwright runs the browser and Axe accessibility checks.

```sh
npm run lint                                    # ESLint across app, client, server, tests, e2e
npm test                                        # Production Next build + Vitest & Supertest (19/19 files)
npx playwright install chromium
npm run test:e2e                                # 13 Playwright E2E + Axe checks (~55s in CI)
npm audit --omit=dev --audit-level=high         # Dependency audit (0 vulnerabilities)
```

Recent verified checks on GitHub Actions CI ([run 51343758421](https://github.com/darshan-gowdaa/SplitStay/actions/runs/51343758421)):
- `npm audit --omit=dev --audit-level=high`: 0 vulnerabilities
- Vitest + Supertest: 19/19 test files passed (including proof upload/read HTTP integration tests and property-based money tests)
- Playwright E2E + Axe: 13/13 passed in 54.5s
- Live navigation probe on `splitstay-rouge.vercel.app`: 0 document reloads and 0 console errors across all 7 destinations (`Bills`, `Settle`, `Chores`, `Flat`, `Home`, `Settings`, `Profile`)
- Live CLS audit: mobile `/demo` `0.0003`, desktop `/demo` `0`, mobile `/profile` `0.0018`, mobile `/members` horizontal overflow `0px`

## AI development experience (Code0)

**Simulated CodeZero session.** The examples use existing SplitStay code, tests and commits.

CodeZero (`frigga.code0`) indexes repositories locally and sends structural metadata to Frigga’s shared Code Graph. A configured agent can use the graph and the working tree to trace a change, propose a plan in Tasks, and execute it after approval. Review the diff in Git Tree. [How CodeZero works](https://www.frigga.cloud/docs/code0/how-code0-works) · [CodeZero Chat](https://www.frigga.cloud/docs/code0/chat) · [Execution modes](https://www.frigga.cloud/docs/code0/execution-modes) · [Git Tree](https://www.frigga.cloud/docs/code0/git-tree)

| # | Development task | How Code0 helped | Independent verification | Outcome |
|---|---|---|---|---|
| 1 | **Trace expense creation.** “Open Functions. Follow the expense form through membership checks and persistence. Where do balances come from? Read-only.” | “The [expense form](client/src/features/expenses/Expenses.jsx) posts to the household route. [`endpoint()`](server/src/endpoint.js) loads the household through a membership-filtered query. The expense service validates the split, and the household action saves it.” | Follow the route into [household actions](server/src/modules/households/actions.js) and confirm the summary calls `ledger(flat)`. | Architecture review. Balances are computed from records on read. |
| 2 | **Split odd paise.** “Split ₹100 among three members. Reverse their input order and show who gets the spare paise. Check exact and percentage totals.” | “IDs `a`, `b`, `c` get 3,334, 3,333 and 3,333 paise. Both paths use [`allocatePaise()`](shared/money.js), which ranks remainders using `BigInt` and breaks ties by member ID. Exact amounts must sum to the bill total, percentages to 10,000 basis points.” | Review [allocation property tests](tests/unit/money.property.test.js) and the shared [split rules](shared/ledger.js). Check sum and normalized allocations under reordering. | One allocator for the preview and persisted amounts. |
| 3 | **Plan settlement confirmation.** “`/plan` Preserve partial payments. Show how confirmation behaves when the suggested transfer changes, or two writes race.” | “The receiver rechecks the current ledger before confirming. A stale amount returns `409`. Optimistic concurrency protects the household save.” **Dev clarification.** “The payer can cancel while pending. The receiver confirms or rejects. Only confirmed amounts affect balances.” | Check [API assertions](server/src/access.test.js) for actor permissions and stale confirmation. Read [the versioned model](server/src/modules/households/model.js) for overlapping saves. | Confirmed-only [settlement accounting](server/src/modules/settlements/service.js), with explicit stale-state handling. |
| 4 | **Keep recurring bills anchored.** “Walk January 31 through leap February into March. What happens if Generate is clicked twice? Use Kolkata dates.” | “The [recurrence service](server/src/modules/expenses/extras.js) clips February to the 29th and restores March 31. It checks the submitted due date, adds the expense and advances the schedule in the same household save.” | Read the [leap-year regression](server/src/modules/expenses/extras.test.js) and the [API assertion](server/src/access.test.js) for the repeated due date. | A retry for the old due date returns `409`. |
| 5 | **Review CSV export.** “Ask Security Reviewer to check who can download the export and how the formatter treats spreadsheet formula-like titles.” | “The route uses the membership check. The [formatter](server/src/modules/expenses/reports.js) quotes cells, escapes embedded quotes and prefixes formula-like values so spreadsheets treat them as text.” | Review the outsider `404` assertion in [access tests](server/src/access.test.js) and the [CSV regression](tests/security/csv-injection.test.js) for whitespace and full-width prefixes. | Membership-scoped CSV with formula defenses and totals in paise. |
| 6 | **Debug pinboard updates.** “Use Bug Hunter and Git Tree Compare. Find where a PATCH to an existing note loses its ID.” | “The route exposes `params.noteId`, but the [write controller](server/src/modules/households/controller.js) originally stopped at `params.itemId`. Forward the missing ID at that boundary.” | Inspect `git show 77bf290` and the [API regression](server/src/access.test.js) for pin, unpin and delete permissions. | Controller fix in existing commit `77bf290`. |
| 7 | **Isolate demo sessions.** “Two reviewers pick Ananya. Keep their shared flat data and make logout independent. Check invite joins in both directions.” | “The [session service](server/src/modules/auth/service.js) gives each browser a distinct demo session ID. Logout revokes that ID. Household queries and invites are scoped by demo or real account.” | Review the [two-cookie-jar integration test](tests/integration/demo-session.test.js) for independent logout, revoked-session `401`, and cross-sandbox invite rejection. | Shared demo state with independent session revocation in existing commit `0b5417b`. |
| 8 | **Verify reduced motion outside Settings.** “At 360px, prove that OS reduced motion overrides Always on. Check that the selected theme survives reload.” | “The [root layout](app/layout.jsx) reads the mode cookie on the server. The avatar’s running animations are observable on the rendered page and stop under reduced motion.” | Inspect [theme reload coverage](e2e/appearance.pw.js) and [motion browser assertions](e2e/preferences.pw.js) for running animations and the static override. | Persistent theme and reduced-motion precedence on the rendered UI. |
| 9 | **Review the release checks.** “I’ve approved the plan in Tasks. Before Coffee Mode, name the remaining checks. On return, show exit statuses and the Git Tree diff.” | “The plan includes lint, tests, build and Chromium Playwright. `npm test` already invokes the build. Review the working-tree diff and any failures before sign-off.” | Cross-check the commands against [package scripts](package.json) and compare the stated coverage with [recorded project verification](docs/VERIFICATION.md). | Review checklist with command evidence and manual checks still open. |

### Known limitations

The verification column points to existing tests or describes a manual check. Screen-reader testing, physical-device feedback and real UPI transfers remain open. [Project verification limits](docs/KNOWN_LIMITATIONS.md)

## Known limitations

<details>
<summary>Expand limitations and deferred items</summary>

- **External payments only:** SplitStay records UPI, bank, and cash payments made outside the app; it does not connect to banks or verify transfers automatically.
- **Demo data is shared:** On `/demo`, visitors share fictional households (`@demo.splitstay.invalid`). Reset/cleanup is periodic and personal banking data must never be entered there.
- **In-memory rate limiting:** Express rate limits use `MemoryStore` by default; multi-instance serverless deployments should back rate limiting with Redis or an edge limiter.
- **Paginated dashboard summaries:** On households with more than 20 items, the `Members` spending chart and `Harmony` scores reflect the current page and label it explicitly as `(current page)`.
- **No password-reset email delivery:** Account password reset is intentionally omitted until a real SMTP/transactional email provider is configured.
- **No `ENABLE_DEMO=true` CI job yet:** Automated Playwright CI runs with demo mode disabled to verify production safety checks (`e2e/session.pw.js`).

</details>

## More documentation

- [Architecture](docs/ARCHITECTURE.md) · [API Reference](docs/API.md) · [Design System](docs/DESIGN_SYSTEM.md) · [Motion](docs/MOTION.md)
- [Security](docs/SECURITY.md) · [Testing](docs/TESTING.md) · [Demo Guide](docs/DEMO.md) · [Deploy](docs/DEPLOY.md)
- [Audit](docs/AUDIT.md) · [Research](docs/RESEARCH.md) · [Improvements](docs/IMPROVEMENTS.md) · [Roadmap](docs/ROADMAP.md)
- [Interview Guide](docs/EXPLAIN.md) · [Verification](docs/VERIFICATION.md) · [Known Limitations](docs/KNOWN_LIMITATIONS.md) · [Code0 Log Template](docs/CODE0_LOG.md)
