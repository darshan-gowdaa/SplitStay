# SplitStay Architecture

SplitStay serves one web workspace for household expenses, settlements, chores and shopping. This guide follows the data from the browser to MongoDB and back. See the [system overview](../README.md#architecture) for the application boundary.

## Runtime and request boundary

- **Vercel.** [Next.js Proxy](../proxy.js) sets response headers. Route handlers connect to MongoDB lazily through [the shared Mongoose connector](../server/src/db.js).
- **Node host.** [Express](../server/src/app.js) applies Helmet, CSP nonces, request limits and route-level throttles before handing off to Next.js. `npm run dev`, `npm run demo` and `npm start` use this host.
- **Both runtimes.** [`endpoint()`](../server/src/endpoint.js) checks origin and `X-SplitStay: 1` on writes, resolves the session cookie, and loads a household by ID and membership for scoped routes. Domain services validate action inputs and enforce permissions such as who can edit an expense or confirm a repayment.

## Layering

- `app/` — Server Components, metadata, SEO (`robots.js`, `sitemap.js`, JSON-LD on `/`), `error.jsx`, `not-found.jsx`, and `/api/**` Route Handlers.
- `client/src/design-system/` — Semantic tokens, theme defaults/storage, `Button`/`ConfirmDialog`/`StatusBadge`/`Field`/`Avatar`/`Empty` wrappers over `@m3e/web`.
- `client/src/app/` — App shell, `Appearance`, `Flat`, `HouseArt`, `States` (`/design` fixture gallery).
- `client/src/features/` — Focused domain modules (`auth`, `household`, `dashboard`, `expenses`, `settlements`, `chores`).
- `client/src/lib/` — Strict INR formatting (`paise`, `tryPaise`, `rupees`, `friendlyDate`, `monthLabel`), HTTP wrapper, opt-in Web Audio feedback.
- `server/src/` — Express host, rate limits, error handler, auth/household/expense/settlement/chore services, `seed.js`.
- `shared/` — Pure deterministic financial allocation & netting logic reused by server and tests.

## MongoDB entity relationships

Solid lines show embedded documents. Dotted lines show application references across the model. `FLAT`, `USER`, `USER_QR` and `SETTLEMENT_PROOF` are separate collections. The diagram focuses on membership and money. A flat also embeds chores, shopping items, notes and activity.

```mermaid
erDiagram
  USER ||..o{ MEMBER : "referenced by uid"
  USER ||..o| USER_QR : "has optional UPI QR"
  FLAT ||--|{ MEMBER : "embeds"
  FLAT ||--o{ EXPENSE : "embeds"
  FLAT ||--o{ PAYMENT : "embeds"
  EXPENSE ||--|{ EXPENSE_PART : "allocates"
  PAYMENT ||..o| SETTLEMENT_PROOF : "has optional proof"

  USER {
    ObjectId _id PK
    string email UK
    string session
  }
  FLAT {
    ObjectId _id PK
    string name
    boolean demo
    int __v "version"
  }
  MEMBER {
    string uid "user ID"
    string role
  }
  EXPENSE {
    ObjectId _id
    string payer "user ID"
    int total "paise"
    string mode
    string date
  }
  EXPENSE_PART {
    string id "user ID"
    int amount "paise"
  }
  PAYMENT {
    ObjectId _id
    string payer "user ID"
    string receiver "user ID"
    int total "paise"
    string status
  }
  USER_QR {
    string uid UK
    string mimeType
    Buffer data
  }
  SETTLEMENT_PROOF {
    string householdId
    string paymentId
    string uploadedBy
    Buffer data
  }
```

The [Flat schema](../server/src/modules/households/model.js) enables optimistic concurrency. `UserQr` has a [unique user index](../server/src/modules/auth/qr-model.js), and `SettlementProof` has a [compound unique index](../server/src/modules/settlements/proof-model.js) on household and payment IDs. The ER diagram uses `int` to show the paise invariant. Mongoose represents those fields as `Number`.

## Data flow for expenses and balances

The browser previews proportional splits with the shared allocator. The server validates the submitted split and computes the parts it stores. Reads derive balances from expenses and confirmed payments.

```mermaid
flowchart TB
  Member["Flatmate"]
  Accounts[("User collection")]
  Flats[("Flat collection")]

  subgraph App["SplitStay"]
    Guard("Resolve session and household membership")
    Record("Validate expense and allocate paise")
    Summary("Compute balances and suggested transfers")
  end

  Member -->|"Session, flat ID and request"| Guard
  Accounts -->|"User and active session"| Guard
  Flats -->|"Household and member IDs"| Guard
  Guard -->|"Authorized expense mutation"| Record
  Guard -->|"Authorized household snapshot"| Summary
  Record -->|"Expense, allocated parts and activity"| Flats
  Record -->|"Save result"| Member
  Summary -->|"Balances and transfers"| Member

  style App fill:transparent,stroke:#73839b
  classDef process fill:#edf3fb,stroke:#7387a1,color:#142947
  classDef storage fill:#e0ecff,stroke:#5577ae,color:#142947
  class Member,Guard,Record,Summary process
  class Accounts,Flats storage
```

[`split()` and `ledger()`](../shared/ledger.js) share deterministic integer-paise rules with the [allocator](../shared/money.js). The [household summary](../server/src/modules/households/actions.js) calculates each balance as `paid − share + sent − received`. Pending and rejected payments are excluded from `sent` and `received`.

## Settlement confirmation sequence

The payer sends money outside SplitStay and records a pending payment. The receiver confirms it in the app. This sequence shows the confirmation path after a pending payment already exists.

```mermaid
sequenceDiagram
  actor R as Receiver
  participant A as Household API
  participant S as Settlement service
  participant D as MongoDB

  R->>A: PATCH settlement with status confirmed
  A->>D: Resolve session and load member-scoped flat
  D-->>A: Household snapshot and document version
  A->>S: Validate pending payment and receiver
  S->>S: Recompute transfers with ledger(flat)
  alt Current transfer no longer covers the payment
    S-->>A: Stale repayment
    A-->>R: 409 Conflict
  else Current transfer covers the payment
    S-->>A: Mark confirmed in the household document
    A->>D: Save with optimistic concurrency
    alt Household version changed before save
      D-->>A: Version conflict
      A-->>R: 409 Conflict
    else Save succeeds
      D-->>A: Confirmation persisted
      A-->>R: 200 OK
      R->>A: Reload household summary
      A-->>R: Balances include the confirmed payment
    end
  end
```

[`settle()`](../server/src/modules/settlements/service.js) checks the actor, pending status and current transfer. The [household action](../server/src/modules/households/actions.js) saves the document, and the [error handler](../server/src/middleware/errors.js) maps a version conflict to `409`.
