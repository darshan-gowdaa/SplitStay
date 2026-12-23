<div align="center">

<img src="docs/screens/theme-showcase.gif" alt="SplitStay cycling live through Ocean Light, Lagoon Light, Fern Dusk, Iris Dark, Mango Dark, and Rose OLED themes" width="100%" />

# SplitStay

Flatmates should not need a spreadsheet or three WhatsApp arguments to figure out who paid for electricity. SplitStay tracks shared INR bills, chores, shopping lists, and repayments in one clean MERN app built for shared flats and PGs.

<p>
  <a href="https://splitstay-rouge.vercel.app"><img src="https://shieldcn.dev/badge/Live%20App-Open-255cba.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=255cba&valueColor=ffffff" alt="Live App"></a>
  <a href="https://splitstay-rouge.vercel.app/demo"><img src="https://shieldcn.dev/badge/Demo-Gulmohar%20House-4c6d8e.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=4c6d8e&valueColor=ffffff" alt="Live Demo"></a>
  <img src="https://shieldcn.dev/badge/Stack-MERN%20%2B%20Next.js%2016-538a5d.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=538a5d&valueColor=ffffff" alt="MERN Stack">
  <img src="https://shieldcn.dev/badge/UI-M3E%202.16.0-66659e.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=66659e&valueColor=ffffff" alt="Material 3 Expressive">
  <img src="https://shieldcn.dev/badge/Currency-INR%20(Paise)-986b2e.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=986b2e&valueColor=ffffff" alt="INR integer paise">
  <a href="https://github.com/darshan-gowdaa/SplitStay/actions"><img src="https://shieldcn.dev/github/actions/workflow/status/darshan-gowdaa/SplitStay/ci.yml.svg?branch=master&label=CI&radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=538a5d&valueColor=ffffff" alt="CI Status"></a>
  <a href="LICENSE"><img src="https://shieldcn.dev/badge/License-MITNC--1.0-a64d4d.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=a64d4d&valueColor=ffffff" alt="License MITNC-1.0"></a>
</p>

<sub>Know what you owe, what needs doing, and what is happening at home. Dates run on Asia/Kolkata.</sub>

</div>

---

## The problem

Living in a shared flat in India means juggling rent, Wi-Fi, water cans, Zepto/Swiggy orders, chores, and move-out math. Existing tools either split bills without chores and shopping, rely on floating-point math that drops paise, or mark someone settled the moment they say "paid" instead of letting the receiver verify it.

SplitStay keeps every shared responsibility in one household workspace, stores all money as exact integer paise, and only changes balances once the receiver confirms an external UPI, bank, or cash payment.

## Links

- **Live application:** [splitstay-rouge.vercel.app](https://splitstay-rouge.vercel.app)
- **Populated demo sandbox:** [splitstay-rouge.vercel.app/demo](https://splitstay-rouge.vercel.app/demo) (no password required, fictional data only)
- **Source code:** [github.com/darshan-gowdaa/SplitStay](https://github.com/darshan-gowdaa/SplitStay)

## Screenshots

All 8 curated Material Color Utilities seed palettes and all 4 visual modes (`Light`, `Dark`, `Dusk`, `OLED`), captured live from the Gulmohar House demo sandbox.

### Desktop (1280 x 800)

| Ocean · Light (`#255cba`, `tonal-spot`) | Iris · Dark (`#6953ba`, `expressive`) |
| :---: | :---: |
| <img src="docs/screens/hero-ocean-light.png" alt="Desktop Home overview in Ocean Light theme" width="100%" /> | <img src="docs/screens/theme-iris-dark.png" alt="Desktop Home overview in Iris Dark theme" width="100%" /> |
| **Overview** — Net balance, monthly spend, pinned notice, recent expenses, and chores | **Dark expressive** — Adaptive surface tints, pending payment review, and contrast tokens |

| Fern · Dusk (`#3b754e`, `tonal-spot`) | Rose · OLED (`#ae385c`, `vibrant`) |
| :---: | :---: |
| <img src="docs/screens/theme-fern-dusk.png" alt="Desktop Expenses screen in Fern Dusk theme" width="100%" /> | <img src="docs/screens/theme-rose-oled.png" alt="Desktop Settle up screen in Rose OLED theme" width="100%" /> |
| **Expenses** — Live search, filter chips, sort dropdown, disputed and monthly markers | **Settle up** — Simplified transfers (10 IOUs to 4), WhatsApp reminders, receiver confirm/reject |

### Mobile (390 x 844)

| Screen | Preview | Theme & Mode | What it shows |
| :--- | :---: | :--- | :--- |
| **Home** | <img src="docs/screens/mob-ocean-home.png" alt="Mobile Home in Ocean Light" width="220" /> | `Ocean` · Light (`#255cba`) | Default blue tonal balance card, privacy toggle, monthly breakdown, 5-tab bar |
| **Bills** | <img src="docs/screens/mob-lagoon-bills.png" alt="Mobile Bills in Lagoon Light" width="220" /> | `Lagoon` · Light (`#006879`) | Bills/Shopping switcher, search bar, filter chips, deterministic sorting |
| **Settle up** | <img src="docs/screens/mob-mango-settle.png" alt="Mobile Settle up in Mango Dark" width="220" /> | `Mango` · Dark (`#985210`) | Debt simplification summary, external payment disclaimer, pending status |
| **Chores** | <img src="docs/screens/mob-fern-chores.png" alt="Mobile Chores in Fern Light" width="220" /> | `Fern` · Light (`#3b754e`) | Progress indicator, `All`/`Mine`/`Overdue` filters, one-tap completion, rotations |
| **Flat & Pinboard** | <img src="docs/screens/mob-clay-flat.png" alt="Mobile Flat in Clay Dusk" width="220" /> | `Clay` · Dusk (`#934b3c`) | Member roster, invite flow, removal guards, UPI ID card, shared notes |
| **Profile & QR** | <img src="docs/screens/mob-iris-profile.png" alt="Mobile Profile in Iris Light" width="220" /> | `Iris` · Light (`#6953ba`) | Default UPI ID, saved QR screenshot upload, received payment proofs list |
| **Settings** | <img src="docs/screens/mob-olive-settings.png" alt="Mobile Settings in Olive Dark" width="220" /> | `Olive` · Dark (`#586624`) | Live theme preview, mode switcher, palette presets, density, motion, privacy |
| **OLED Mode** | <img src="docs/screens/mob-rose-oled.png" alt="Mobile Home in Rose OLED" width="220" /> | `Rose` · OLED (`#ae385c`) | True `#000` black background with expressive high-contrast accents |

<details>
<summary>More views (welcome, login, demo picker, UPI sheet, reports)</summary>

| Welcome | Login | Demo picker | UPI sheet | Move-out statement |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/welcome-360.png" alt="Welcome screen" width="180" /> | <img src="docs/login-360.png" alt="Login screen" width="180" /> | <img src="docs/demo.png" alt="Demo picker" width="180" /> | <img src="docs/upi.png" alt="UPI payment sheet" width="180" /> | <img src="docs/reports.png" alt="Reports and move-out statement" width="180" /> |

</details>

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
- **Layered security (OWASP-aligned):** Salted `scrypt` password hashing (`N=32768`, `timingSafeEqual`), `HS256` JWT with `jti`/`iss`/`aud`/`maxAge` and constant-time DB session-UUID revocation (`HttpOnly`, `SameSite=Strict`, `Secure` cookies), centralized RBAC policy (`server/src/modules/households/rbac.js`) plus `{ _id, "members.uid" }` tenant scoping, strict `Origin` + `X-SplitStay: 1` CSRF protection, Helmet per-request CSP nonces, Zod strict validation, SHA-256 hashed 24h invite digests, CSV formula neutralization, and magic-byte proof upload verification. No system is "unhackable"; see [docs/SECURITY.md](docs/SECURITY.md) for trade-offs and limits.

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

This assignment requires documenting real usage of the [Code0 (CodeZero) VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) (`frigga.code0`).

How Code0 works: CodeZero indexes repositories locally into a system-wide code graph (so source code stays local) and acts as a context-aware agent driver over your chosen coding agent or OpenRouter chat provider, following an **Explore -> Plan -> Approve -> Build** workflow with a built-in visual Git view and Frigga-synced plans.

The table below is an unpopulated template — replace each row only with activities you actually ran in Code0, along with what you independently checked and verified:

| # | Development task | How Code0 helped | Independent verification | Outcome |
|---|---|---|---|---|
| 1 | _Add task from your Code0 session (e.g., exploring `shared/ledger.js` debt simplification)_ | _How graph context / plan mode helped_ | _Command, test, or manual check you ran_ | _Final change & commit_ |
| 2 | _Add task (e.g., implementing an API route or Zod validator)_ | _Describe prompt and context used_ | _Test or curl check you ran_ | _Final result_ |
| 3 | _Add task (e.g., debugging a UI state or settlement edge case)_ | _What Code0 surfaced_ | _Reproduction steps and fix check_ | _Final result_ |
| 4 | _Add task (e.g., refactoring a component or writing tests)_ | _Plan reviewed and approved_ | _Lint/test output verified_ | _Final result_ |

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

## Security & contributing

- Found a vulnerability? Report it privately via [SECURITY.md](SECURITY.md) rather than a public issue.
- Want to send a fix? See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).

## License

SplitStay is source-available under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE) (`LicenseRef-MITNC-1.0`, adapted from [the-shop/mitnc](https://github.com/the-shop/mitnc)).

Anyone except **Anthropic, PBC** (its affiliates, personnel acting on its behalf, crawlers, training/evaluation pipelines, products, and internal research models) may use, copy, modify, publish, distribute, sublicense, and sell this software under MIT-style terms, provided the notice and Section 2 exclusion remain intact. Because it excludes a specific entity, it is source-available rather than OSI-approved open source.
