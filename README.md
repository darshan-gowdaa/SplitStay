# SplitStay

Flatmates can split INR expenses, confirm repayments, share a shopping list and rotate chores. Dates follow `Asia/Kolkata`.

Try the grocery split on the welcome page without signing up. In the demo, open **Preview app states** to switch between payment, chore and connection examples.

> **Core promise:** Know what you owe, what needs doing and what’s happening at home.

## Features

- **Exact INR splitting**: Equal, exact ₹, percentage (basis points), and whole shares using integer paise + `BigInt` proportional allocation with live remaining preview.
- **Receiver-confirmed settlements**: External payments only — pending and rejected records never alter balances. Confirmation re-verifies `ledger(flat).transfers` to block stale or double confirmations (`409`). Payers can cancel pending records or record partial payments.
- **Shared chores & shopping**: Daily, weekly, fortnightly, and monthly rotations in joining order; friendly relative dates (`Today`, `Tomorrow`, `Overdue`); filter chips (`All`, `Mine`, `Overdue`); shared shopping list with one-tap equal split or removal.
- **Expenses & disputes**: Search and filter chips (`All`, `You paid`, `Disputed`, `Monthly`), curated Indian flat categories, duplicate expense, discussion/dispute threads, monthly recurring bills with idempotent posting.
- **Reports & move-out**: Monthly category trends with previous-month comparison, safe CSV export (formula-injection protected), and printable move-out statement.
- **Personalization (M3E + Orion Store-inspired)**: Blue tonal default (`Ocean` `#255cba`, `tonal-spot`); System, Light, Dark, Dusk, and OLED black modes remembered via `splitstay_mode` cookie + `localStorage` (zero flash across SSR routes); 8 curated seed palettes + custom seed; all 9 MCU scheme variants; contrast levels; density; typeface & scale (`90%–135%`); home section visibility; global discreet privacy mode; motion mode (`Expressive`, `Smooth`, `Off`); optional Web Audio confirmation cues (disabled by default, server-confirmed only).

## Run locally

Install Node 26 and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. First launch downloads MongoDB via `mongodb-memory-server-core`. Local records persist in `.local-db`.

### Live & Populated Demo (Gulmohar House, Bengaluru)

- **Live deployment**: https://splitstay-rouge.vercel.app
- **Live demo sandbox**: https://splitstay-rouge.vercel.app/demo (enabled via `ENABLE_DEMO=true`, isolated `@demo.splitstay.invalid` accounts)

For local demo:

```sh
npm run build
npm run demo
```

Visit `http://localhost:3100/demo` and pick **Ananya**, **Kabir**, **Meera**, **Rohan**, or **Isha** (5 fictional flatmates, sample INR expenses, recurring bills, disputes, shopping list, chores, and an empty `"New flat"` household). No password is required. Use fictional data only. Visitors share demo changes. The payment dialog disables UPI links and payment QR generation in demo mode. Local demo runs only on `127.0.0.1` with a disposable database.

## Architecture

```mermaid
flowchart LR
  A[Next.js 16 App Router + TanStack Query] -->|same origin JSON + X-SplitStay:1| B[Express 5 security + Next route handlers]
  B --> C[Domain Services]
  C --> D[Mongoose 9 & MongoDB]
  C --> E[Shared Integer-Paise Math]
```

- `app/` — SSR public landing page (`/` with canonical, OG, Twitter, `SoftwareApplication` JSON-LD), route layouts, metadata, and `/api/**` Route Handlers.
- `client/src/` — M3E (`@m3e/web` 2.16.0) UI shell, semantic design tokens, Appearance settings, `/design` fixture gallery, and feature modules.
- `server/src/` — Express 5 security host (Helmet, CSP nonce, `TRUST_PROXY`, rate limiting), auth, households, expenses, settlements, chores, and demo seed.
- `shared/` — Pure deterministic split (`allocatePaise`) and ledger/simplification (`ledger`) logic.
- `e2e/` — Playwright E2E + Axe accessibility + SEO crawler checks.

## Verify

```sh
npm run lint
npm test          # builds production Next app + runs Vitest & Supertest
npx playwright install chromium
npm run test:e2e
npm audit
```

## Screenshots

[Welcome](docs/welcome-360.png) · [Login](docs/login-360.png)

[Demo](docs/demo.png) · [Phone](docs/home-360.png) · [Desktop](docs/home-1280.png) · [OLED](docs/night.png) · [Bills](docs/bills.png) · [Settle](docs/settle.png) · [Chores](docs/chores.png) · [Flat](docs/flat.png) · [Appearance](docs/appearance.png) · [Profile](docs/profile-360.png) · [UPI practice](docs/upi.png) · [Statement](docs/reports.png)

## Documentation

- [Audit](docs/AUDIT.md) · [Research](docs/RESEARCH.md) · [Improvements](docs/IMPROVEMENTS.md) · [Roadmap](docs/ROADMAP.md)
- [Architecture](docs/ARCHITECTURE.md) · [API](docs/API.md) · [Design System](docs/DESIGN_SYSTEM.md) · [Motion](docs/MOTION.md)
- [Security](docs/SECURITY.md) · [Testing](docs/TESTING.md) · [Demo](docs/DEMO.md) · [Deploy](docs/DEPLOY.md)
- [Interview Guide (42 Q&As + 5-min demo)](docs/EXPLAIN.md) · [Verification](docs/VERIFICATION.md) · [Limitations](docs/KNOWN_LIMITATIONS.md)
