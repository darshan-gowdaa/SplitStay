# SplitStay

Flatmates can split INR expenses, confirm repayments and rotate chores. Dates follow Asia/Kolkata.

## Run locally

Install Node 26 and npm. From the repository root run

```sh
npm ci
npm run dev
```

Open http://localhost:3000 using that exact hostname. First launch downloads MongoDB (about 882 MB on Windows). Local records persist in .local-db. The development server reloads changes. Sign in again after restarting the server. Use this mode only for local demos.

For a populated demo, run `npm run build` followed by `npm run demo`. Visit http://localhost:3100/demo and select Ananya. All four accounts are fictional. This local-only server uses a separate disposable database. See [screens and interaction research](docs/UX.md).

To try your own data, register with a fictional email and a password of at least ten characters. Create a flat and select **Flat → New invite**. Register a second person in a private window and enter the code within 24 hours. No shared credentials are needed.

1. Open Bills and add ₹90 for milk, paid by the first member and split equally.
2. On the second account open Settle and record ₹45 after paying outside the app.
3. The first member confirms or rejects. Refresh for immediate updates or wait 15 seconds.
4. Assign a weekly chore. Mark it done to advance to the next flatmate.

## Architecture

```mermaid
flowchart LR
  A[Next.js App Router + TanStack Query] -->|same origin JSON| B[Express security + Next route handlers]
  B --> C[Services]
  C --> D[Mongoose and MongoDB]
  C --> E[Shared money functions]
```

- app contains server-rendered public pages, metadata, route layouts and JSON endpoints.
- client/src contains app navigation, feature screens and Material tokens and controls. Visit /design for the component sample.
- server/src contains auth, households, expenses, settlements and chores. The household document keeps related updates atomic.
- shared contains deterministic split and balance calculations. e2e contains browser scenarios.

## Verify

```sh
npm run lint
npm test
npx playwright install chromium
npx playwright test
npm audit
```

`npm test` builds the production Next app before Vitest and Supertest. Browser tests use a temporary database on port 3150 and write screenshots to test-results. API tests start an isolated MongoDB instance.

[Phone](docs/home-360.png) · [Desktop](docs/home-1280.png) · [API](docs/API.md) · [Interview guide](docs/EXPLAIN.md) · [Deployment](docs/DEPLOY.md)

## Limits

One active session per account. Up to 30 current members and 2,000 combined expenses, payments and chores per flat. Lists share 20-row pages. Only the latest 100 households are shown. Expenses involving departed participants are locked. No automatic bank transfers. Rotation follows joining order. Bills includes shopping, disputes and monthly repeats. Post each due occurrence manually. Flat includes a monthly chart, expense CSV and printable statement. Live sockets and notifications are outstanding.
