# SplitStay Architecture

## Stack

- **Frontend**: Next.js 16.5.3 App Router, React 19.3.1, TanStack Query 5, Motion 15, `@m3e/web` 2.16.0, `@material/material-color-utilities` 0.4, CSS custom properties (no Tailwind/MUI/shadcn).
- **Backend**: Express 5.3.0 security host (Helmet, CSP nonces, `TRUST_PROXY`, rate limiting, `X-Robots-Tag`, `Cache-Control: private, no-store`) delegating pages & `/api/**` route handlers to Next.js.
- **Database**: MongoDB via Mongoose 9.13.6 (`optimisticConcurrency: true` on `Flat`).
- **Validation**: Strict Zod 4 schemas on every API mutation and environment variable.
- **Shared math**: Pure integer-paise allocation (`shared/money.js`) and ledger netting (`shared/ledger.js`).

```mermaid
flowchart LR
  U[Browser] --> E[Express 5 Security Layer]
  E -->|Helmet, CSP nonce, Rate limit| N[Next.js 16 App Router]
  N -->|SSR + Metadata + JSON-LD| P[Public Homepage /]
  N -->|Client dynamic M3E boundary| W[Workspace SPA Shell]
  W -->|TanStack Query + X-SplitStay:1| R[Next Route Handlers /api/**]
  R --> C[Controllers & Auth Guard]
  C --> S[Domain Services]
  S --> L[shared/money.js + ledger.js]
  S --> M[Mongoose / MongoDB]
```

## Layering

- `app/` — Server Components, metadata, SEO (`robots.js`, `sitemap.js`, JSON-LD on `/`), `error.jsx`, `not-found.jsx`, and `/api/**` Route Handlers.
- `client/src/design-system/` — Semantic tokens, theme defaults/storage, `Button`/`ConfirmDialog`/`StatusBadge`/`Field`/`Avatar`/`Empty` wrappers over `@m3e/web`.
- `client/src/app/` — App shell, `Appearance`, `Flat`, `HouseArt`, `States` (`/design` fixture gallery).
- `client/src/features/` — Focused domain modules (`auth`, `household`, `dashboard`, `expenses`, `settlements`, `chores`).
- `client/src/lib/` — Strict INR formatting (`paise`, `tryPaise`, `rupees`, `friendlyDate`, `monthLabel`), HTTP wrapper, opt-in Web Audio feedback.
- `server/src/` — Express host, rate limits, error handler, auth/household/expense/settlement/chore services, `seed.js`.
- `shared/` — Pure deterministic financial allocation & netting logic reused by server and tests.

## Data Model

- `User`: `name`, unique lowercase `email`, salted scrypt `hash`, active `session` UUID.
- `Flat` (`optimisticConcurrency: true`): `name`, `members[]` (max 30), sparse `invite` SHA-256 digest + `expires`, bounded `activity[]` (max 500), `chores[]`, `shopping[]` (max 100), `expenses[]`, `payments[]`.
- Balances are **never stored** — always derived from `expenses` + `confirmed` `payments`.
