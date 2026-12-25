<div align="center">

<img src="docs/screens/theme-showcase.gif" alt="SplitStay cycling live through Ocean Light, Lagoon Light, Fern Dusk, Iris Dark, Mango Dark, and Rose OLED themes" width="100%" />

# SplitStay

SplitStay helps flatmates split shared bills in rupees, review repayments, share a shopping list and rotate chores.

<p>
  <a href="https://splitstay-rouge.vercel.app"><img src="https://shieldcn.dev/badge/Live%20App-Open-255cba.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=255cba&valueColor=ffffff" alt="Live App"></a>
  <a href="https://splitstay-rouge.vercel.app/demo"><img src="https://shieldcn.dev/badge/Demo-Gulmohar%20House-4c6d8e.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=4c6d8e&valueColor=ffffff" alt="Live Demo"></a>
  <img src="https://shieldcn.dev/badge/Stack-MERN%20%2B%20Next.js%2016-538a5d.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=538a5d&valueColor=ffffff" alt="MERN Stack">
  <img src="https://shieldcn.dev/badge/UI-M3E%202.16.0-66659e.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=66659e&valueColor=ffffff" alt="Material 3 Expressive">
  <img src="https://shieldcn.dev/badge/Currency-INR%20(Paise)-986b2e.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=986b2e&valueColor=ffffff" alt="INR integer paise">
  <a href="https://github.com/darshan-gowdaa/SplitStay/actions"><img src="https://shieldcn.dev/github/actions/workflow/status/darshan-gowdaa/SplitStay/ci.yml.svg?branch=master&label=CI&radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=538a5d&valueColor=ffffff" alt="CI Status"></a>
  <a href="LICENSE"><img src="https://shieldcn.dev/badge/License-MITNC--1.0-a64d4d.svg?radius=999&split=true&height=28&fontSize=12&labelColor=1e2636&labelTextColor=ffffff&color=a64d4d&valueColor=ffffff" alt="License MITNC-1.0"></a>
</p>

<sub>Dates follow Asia/Kolkata.</sub>

**[Try live demo](https://splitstay-rouge.vercel.app/demo)** · **[Run locally](#setup-and-install)**

<sub>[Why SplitStay](#why-splitstay) · [Features](#features--workflows) · [Screenshots](#screenshots) · [Setup](#setup-and-install) · [Security](#security--privacy) · [Testing](#testing--verification) · [Code0](#ai-development-experience-code0) · [Docs](#more-documentation)</sub>

</div>

---

SplitStay stores amounts in integer paise. External UPI, bank and cash repayments change household balances when the receiver confirms them.

## Why SplitStay

| Capability | SplitStay | Typical split apps | Spreadsheet |
| --- | --- | --- | --- |
| Exact currency math | Integer paise with `BigInt` allocation | Floating-point or tier-gated | Manual formulas |
| Debt simplification | Built in, zero extra fees | Often limited or paid | Manual |
| Repayment verification | Receiver confirms external UPI/bank/cash entries; UTR and proof images stay private to payer and receiver | Trust-based or region-locked | Manual |
| Household workflow | Bills, shopping list, rotating chores, pinboard, move-out statement | Bills only | Separate sheets |
| Self-hosting & themes | Express + Next.js + MongoDB, 8 seed palettes, 4 modes, 9 M3 styles | Closed source | Local file |

## Features & workflows

- Split bills equally, by exact amount, by percentage, or by whole shares. Itemized receipts support tax and tips.
- Record full or partial external payments. The receiver confirms or rejects each entry. UTRs and proof screenshots stay private to the payer and receiver.
- Search expenses across the ledger, discuss charges, and post monthly recurring bills when due.
- Rotate chores, convert shopping items into shared bills, and pin household notices.
- Compare monthly spending, export formula-safe CSV, and print a move-out statement.
- New accounts start on Light with the Rainbow colour style and can change theme, palette, colour style, typeface, and motion on first sign-in. Google Sans is the default, with Roboto Flex and System as alternatives.
- Material 3 Expressive layouts cover Welcome, Overview, Bills, Settle, Chores, Flat, and Settings. Settings previews preferences before users leave the screen.
- Household and onboarding pages require a valid session. Sign-out clears workspace caches and updates other tabs on the same origin.

## Tech stack

SplitStay uses **React** for the interactive workspace, **Express** as the standalone HTTP host, **Node.js** to run the server and tooling, and **MongoDB** (via Mongoose) for accounts and household records. React runs inside Next.js App Router. Express runs standalone via `npm run dev` and `npm start`, handling rate limits and security middleware before forwarding requests to Next.js pages and Route Handlers. Vercel runs the Next.js app and Route Handlers directly.

TanStack Query manages client fetching and cache invalidation. Material 3 Expressive provides UI components. Zod validates API input. Vitest, Supertest, Playwright, and Axe cover unit, security, API integration, and browser accessibility checks.

The UI uses self-hosted Google Sans, theme-derived color roles, and spring motion that follows the operating system’s reduced-motion preference. [UI details](docs/UX.md) · [Material 3 Expressive](https://m3.material.io/blog/building-with-m3-expressive)

## Architecture

```mermaid
flowchart LR
  Browser["React workspace"] -->|"Same-origin HTTP"| Routes["Next.js Route Handlers"]
  Routes -->|"Session and household checks"| Services["Domain services"]
  Services --> DB[("MongoDB")]
  Services --> Math["Shared paise math"]
```

The server computes balances from expenses and confirmed repayments. The workspace reads those balances through the household API. See [entity relationships, expense data flow, and confirmation sequence](docs/ARCHITECTURE.md) for detailed diagrams.

## Security & privacy

- Sessions use `HttpOnly`, `SameSite=Strict` cookies backed by revocable UUIDs; protected pages return `Cache-Control: private, no-store`.
- Write routes check origin, the `X-SplitStay` header, Zod schemas, household membership, and Express rate limits.
- UTRs and uploaded payment screenshots are visible only to the payer and receiver; other flatmates receive redacted ledger entries and `404` on proof downloads.

## Setup and install

Install **Node.js 24 LTS** or **Node.js 26**, plus npm. GitHub Actions runs on Node 26.

```sh
git clone https://github.com/darshan-gowdaa/SplitStay.git
cd SplitStay
npm ci
```

Local scripts manage MongoDB and ephemeral sessions automatically. For a standalone Express deployment, copy [`.env.example`](.env.example) to `.env` and fill in:

```sh
MONGO_URI=mongodb://127.0.0.1:27017/splitstay
ORIGIN=http://localhost:3000
JWT_SECRET=<at-least-32-random-characters>
# TRUST_PROXY=1
# ENABLE_DEMO=true
```

- `MONGO_URI` — MongoDB connection URI (`mongodb://` or `mongodb+srv://`)
- `ORIGIN` — exact application origin (no trailing slash or path)
- `JWT_SECRET` — locally generated secret, at least 32 characters
- `TRUST_PROXY` — set to `1` behind a single reverse proxy (optional)
- `ENABLE_DEMO` — set to `true` to enable fictional `/demo` accounts against a dedicated demo database (optional)

Vercel uses the same variables (`MONGO_URI`, `ORIGIN`, `JWT_SECRET`, optional `ENABLE_DEMO`) in project settings.

### Sample API call

```http
GET /api/households/{householdId}?page=1&review={paymentId}
Cookie: <HttpOnly SameSite=Strict session cookie>
```

```json
{
  "payments": [],
  "reviewPayment": {
    "_id": "<paymentId>",
    "total": 50,
    "status": "pending",
    "utr": "435612345679",
    "hasProof": true
  }
}
```

When the current history page omits a pending payment, the receiver still gets it in `reviewPayment` with receipt metadata. For that payment, the payer and uninvolved flatmates receive `"reviewPayment": null`, and uninvolved flatmates never see `utr` or `hasProof`. See [docs/API.md](docs/API.md) for every endpoint and error code.

## How to run

| Task | Commands | Open |
| --- | --- | --- |
| Local development | `npm run dev` | `http://localhost:3000` |
| Local seeded demo | `npm run build`, then `npm run demo` | `http://localhost:3100/demo` |
| Standalone Express server | Configure `.env`, run `npm run build`, then `npm start` | Configured `ORIGIN` |

The first local run downloads a MongoDB binary. Development data persists in `.local-db`; the local demo uses disposable data.

Log in or create an account from Welcome. New accounts see preference setup once, then continue to their households. Theme, typeface, and motion are stored in the browser. The account records whether setup is complete. Demo visitors can open Gulmohar House directly from the demo picker.

## Screenshots

[Open Gulmohar House](https://splitstay-rouge.vercel.app/demo) to inspect shared splits, pending repayments, and rotating chores. Click the preview below to play the [full 72-second MP4 walkthrough](https://cdn.jsdelivr.net/gh/darshan-gowdaa/SplitStay@master/docs/demo-walkthrough.mp4) ([download file](docs/demo-walkthrough.mp4)).

<a href="https://cdn.jsdelivr.net/gh/darshan-gowdaa/SplitStay@master/docs/demo-walkthrough.mp4"><img src="docs/demo-walkthrough-thumb.png" alt="SplitStay demo walkthrough preview (72s): welcome split, demo picker, pinned Home note, disputed bills, settle up with payment screenshot, chores, flat pinboard, UPI QR profile, and OLED settings" width="100%" /></a>

| Demo role | What to try |
| --- | --- |
| **Ananya** (Admin) | Review Meera's pending repayment in **Settle**, check recurring bills, inspect the move-out statement in **Flat** |
| **Rohan** (Flatmate) | Open **Pay via UPI** in **Settle**, check shared balances, mark assigned chores done |
| **Meera** (Flatmate) | Compare a payer's view of the pending repayment and open a disputed bill discussion |

### Welcome, Demo & Settings

| Welcome · Landing page | Demo · Gulmohar House | Settings · Overview |
| :---: | :---: | :---: |
| <img src="docs/screens/expressive-welcome.png" alt="SplitStay landing and welcome screen with live grocery split preview" width="100%" /> | <img src="docs/screens/expressive-demo.png" alt="SplitStay demo flatmate picker in Light and Rainbow theme" width="100%" /> | <img src="docs/screens/expressive-settings.png" alt="SplitStay Settings overview with live theme preview and grouped preferences" width="100%" /> |

### Desktop (1280 x 800)

| Ocean · Light | Iris · Dark |
| :---: | :---: |
| <img src="docs/screens/hero-ocean-light.png" alt="Desktop Home overview in Ocean Light theme" width="100%" /> | <img src="docs/screens/theme-iris-dark.png" alt="Desktop Home overview in Iris Dark theme" width="100%" /> |
| **Overview** — Balance, monthly spend, chores | **Dark expressive** — Adaptive surface roles |

| Fern · Dusk | Rose · OLED |
| :---: | :---: |
| <img src="docs/screens/theme-fern-dusk.png" alt="Desktop Expenses screen in Fern Dusk theme" width="100%" /> | <img src="docs/screens/theme-rose-oled.png" alt="Desktop Settle up screen in Rose OLED theme" width="100%" /> |
| **Bills** — Search, filters, sorting | **Settle up** — Transfers and confirmation |

| Profile · My UPI QR |
| :---: |
| <img src="docs/screens/upi-qr-dialog.jpg" alt="Desktop Profile showing Ananya's saved fictional demo UPI QR dialog with copy UPI ID action and received payment screenshots behind" width="100%" /> |
| **Profile & UPI QR** — Saved demo QR preview, copy UPI ID, received payment screenshots |

### Mobile (390 x 844)

| <img src="docs/screens/mob-ocean-home.png" alt="Mobile Home in Ocean Light" width="180" /> | <img src="docs/screens/mob-lagoon-bills.png" alt="Mobile Bills in Lagoon Light" width="180" /> | <img src="docs/screens/mob-mango-settle.png" alt="Mobile Settle up in Mango Dark" width="180" /> | <img src="docs/screens/mob-fern-chores.png" alt="Mobile Chores in Fern Light" width="180" /> |
| :---: | :---: | :---: | :---: |
| **Home** · Ocean Light | **Bills** · Lagoon Light | **Settle** · Mango Dark | **Chores** · Fern Light |

| <img src="docs/screens/mob-clay-flat.png" alt="Mobile Flat in Clay Dusk" width="180" /> | <img src="docs/screens/mob-iris-profile.png" alt="Mobile Profile in Iris Light" width="180" /> | <img src="docs/screens/mob-olive-settings.png" alt="Mobile Settings in Olive Dark" width="180" /> | <img src="docs/screens/mob-rose-oled.png" alt="Mobile Home in Rose OLED" width="180" /> |
| :---: | :---: | :---: | :---: |
| **Flat** · Clay Dusk | **Profile** · Iris Light | **Settings** · Olive Dark | **OLED** · Rose OLED |

<details>
<summary>More views (welcome, login, demo picker, UPI sheet, reports)</summary>

| Welcome | Login | Demo picker | UPI sheet | Move-out statement |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/welcome-360.png" alt="Welcome screen" width="180" /> | <img src="docs/login-360.png" alt="Login screen" width="180" /> | <img src="docs/demo.png" alt="Demo picker" width="180" /> | <img src="docs/upi.png" alt="UPI payment sheet" width="180" /> | <img src="docs/reports.png" alt="Reports and move-out statement" width="180" /> |

</details>

## Testing & verification

```sh
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
npm audit --omit=dev --audit-level=high
```

`npm test` builds the production app and runs 60 Vitest and Supertest tests across 20 files, including 200 randomized paise conservation checks, 50 ledger simplification proofs, CSV formula-injection fuzz vectors, and magic-byte proof upload checks. The 18 Chromium Playwright checks cover preference setup, guest redirects, cross-account navigation, Appearance dialog overflow/morphing, `/demo` skeleton loading, the shared ledger, and Axe WCAG 2.2 AA scans. [Test coverage](docs/TESTING.md) · [GitHub Actions](https://github.com/darshan-gowdaa/SplitStay/actions)

## AI development experience (Code0)

These captures show CodeZero (`frigga.code0` 2.3.7) on the SplitStay repository. The chats used **Auto** for read-only analysis and **Planned** for a MongoDB seed proposal. The OpenRouter sessions show the models that actually responded after fallback. The source and test links record the checks behind each outcome.

### Five Code0 development activities

| Task | Session | What the repository confirms |
| --- | --- | --- |
| 1. Trace expense creation | Auto · Codex · [Chat](docs/code0-chat-expense.png) | The [HTTP endpoint](server/src/endpoint.js) uses a membership-scoped lookup before the [household action](server/src/modules/households/actions.js) saves the [validated split](server/src/modules/expenses/service.js). [API coverage](server/src/access.test.js) · [Browser coverage](e2e/flat.pw.js). |
| 2. Find a pending payment outside the current page | Auto · Codex · [Chat](docs/code0-chat-trace-auto.png) | The API returns the receiver's `reviewPayment` separately from paginated history. [API coverage](server/src/access.test.js) and [browser coverage](e2e/flat.pw.js) exercise that flow. |
| 3. Compare Express and Vercel deployment | Auto · Codex · [Chat](docs/code0-chat-deploy.png) | The [Express host](server/src/app.js) wires per-process rate limiters. [Vercel deployment](docs/DEPLOY.md) uses Next.js directly. The chat leaves live firewall settings and deployed environment values for runtime verification. |
| 4. Review receipt visibility | Auto · OpenRouter · NVIDIA Nemotron 3.5 Lightning · [Chat](docs/code0-task-5-receipt-privacy.png) | The [access tests](server/src/access.test.js) cover payer and receiver access, redacted receipt fields for another member, and that member's `404` for proof downloads. The [proof route](app/api/households/%5BhouseholdId%5D/settlements/%5BpaymentId%5D/proof/route.js) uses `/settlements/:paymentId/proof` under the household, correcting the path in the chat. |
| 5. Check integer-paise allocation | Auto · OpenRouter · LiquidAI LFM3-1.7B · [Chat](docs/code0-task-6-money-invariants.png) | [The allocator](shared/money.js) rejects unsafe totals before computing with `BigInt`, so each converted share stays within the accepted total. [Property tests](tests/unit/money.property.test.js) cover paise conservation and ledger invariants. |

<details>
<summary>Additional planning and repository checks</summary>

| Task | Session | Outcome |
| --- | --- | --- |
| Plan a standalone MongoDB seed command | Planned · OpenRouter · NVIDIA Nemotron 3.5 Lightning · [Draft](docs/code0-chat-planned.png) | The plan needs revision. [The household model](server/src/modules/households/model.js) embeds payments, and the proposed seed command remains a draft. [Current seed helper](server/scripts/seed.js). |
| Review household permissions and write checks | Repository verification | [The endpoint](server/src/endpoint.js) checks origin and the write header. [Role and session tests](tests/unit/rbac-auth.test.js) cover membership, admin permissions and session claim validation. |
| Check CSV export and monthly recurrence | Auto · OpenRouter · Recursive Flint 1.1 · no final answer captured | Repository tests cover [formula-like CSV input](tests/security/csv-injection.test.js), [day-31 restoration after leap February](server/src/modules/expenses/extras.test.js) and [repeated generation for the old due date](server/src/access.test.js). |
| Check chore updates and reduced motion | Repository verification | [Optimistic update tests](tests/unit/optimistic.test.js) verify chore completion leaves balances alone. [Browser coverage](e2e/preferences.pw.js) checks that reduced motion stops running avatar animations. |

</details>

### CodeZero workspace gallery

| Git Tree | Functions |
| :---: | :---: |
| <a href="docs/code0-git-tree.png"><img src="docs/code0-git-tree.png" alt="CodeZero Git Tree with the master branch, commit history and changed files" width="100%" /></a> | <a href="docs/code0-functions.png"><img src="docs/code0-functions.png" alt="CodeZero Functions view tracing expense controllers through services to the shared ledger" width="100%" /></a> |
| Branches, commit history and files in the selected commit | Expense entry points and their dependencies |

| Tasks | Graph |
| :---: | :---: |
| <a href="docs/code0-tasks.png"><img src="docs/code0-tasks.png" alt="CodeZero Tasks drawer with the MongoDB seed request beside the repository graph" width="100%" /></a> | <a href="docs/code0-graph.png"><img src="docs/code0-graph.png" alt="CodeZero dependency graph with app, client, server and shared modules" width="100%" /></a> |
| The seed request awaiting a plan | The captured module graph shows 27 nodes and 56 edges |

<details>
<summary>Expanded chats for Auto and Planned mode</summary>

| Expense creation · Auto | Pending payment review · Auto |
| :---: | :---: |
| <a href="docs/code0-chat-expense.png"><img src="docs/code0-chat-expense.png" alt="Auto chat tracing expense creation and identifying API and Playwright tests" width="100%" /></a> | <a href="docs/code0-chat-trace-auto.png"><img src="docs/code0-chat-trace-auto.png" alt="Auto chat tracing the Review button and a pending payment outside the current history page" width="100%" /></a> |

| Deployment review · Auto | MongoDB seed draft · Planned |
| :---: | :---: |
| <a href="docs/code0-chat-deploy.png"><img src="docs/code0-chat-deploy.png" alt="Auto chat reviewing Express rate limits and Vercel deployment checks" width="100%" /></a> | <a href="docs/code0-chat-planned.png"><img src="docs/code0-chat-planned.png" alt="Planned chat showing proposed verification steps for a standalone MongoDB seed command" width="100%" /></a> |

| Receipt privacy · Nemotron | Paise allocation · LiquidAI |
| :---: | :---: |
| <a href="docs/code0-task-5-receipt-privacy.png"><img src="docs/code0-task-5-receipt-privacy.png" alt="OpenRouter chat reviewing UTR and receipt-proof visibility with NVIDIA Nemotron 3.5 Lightning" width="100%" /></a> | <a href="docs/code0-task-6-money-invariants.png"><img src="docs/code0-task-6-money-invariants.png" alt="OpenRouter chat reviewing integer-paise allocation and tie-breaking with LiquidAI LFM3-1.7B" width="100%" /></a> |

</details>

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
- [Research](docs/RESEARCH.md) · [UX Notes](docs/UX.md) · [Known Limitations](docs/KNOWN_LIMITATIONS.md)

## Security & contributing

- Found a vulnerability? Report it privately via [SECURITY.md](SECURITY.md) rather than a public issue.
- Want to send a fix? See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- Maintained by [Darshan Gowda G S on GitHub](https://github.com/darshan-gowdaa) · [Website](https://www.darshan-gowdaa.tech/)

## License

SplitStay is source-available under the [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE) (`LicenseRef-MITNC-1.0`, adapted from [the-shop/mitnc](https://github.com/the-shop/mitnc)).

Anyone except **Anthropic, PBC** (its affiliates, personnel acting on its behalf, crawlers, training/evaluation pipelines, products, and internal research models) may use, copy, modify, publish, distribute, sublicense, and sell this software under MIT-style terms, provided the notice and Section 2 exclusion remain intact. Because it excludes a specific entity, it is source-available rather than OSI-approved open source.
