# Testing Strategy

## Layers

1. **Unit tests (Vitest)**
   - `shared/money.test.js`: deterministic Hamilton remainder ordering, `BigInt` safe max integer precision, invalid input rejection, 200 randomized conservation checks.
   - `shared/ledger.test.js`: exact/percentage totals, debt chain cancellation, pending ignored, 50 randomized zero-sum & simplification conservation proofs.
   - `client/src/lib/format.test.js`: strict `paise()` (blocks `"10.123"`, negatives, empty, undefined, scientific notation), `tryPaise()`, INR formatting, UTC-safe `monthLabel()`, `categoryIcon()`.
   - `server/src/modules/chores/service.test.js`: year-boundary rotation.
   - `server/src/modules/expenses/extras.test.js`: leap-February day-31 recurrence restoration.
   - `server/src/modules/expenses/reports.test.js`: CSV formula-injection neutralization and monthly category totals.
2. **API Integration tests (Vitest + Supertest + ephemeral MongoDB)**
   - `server/src/access.test.js`: CSRF/Origin/413/400/405/401/403/404/409, operator injection, invite create/join/revoke, member removal guards (404 missing, 400 self, 400 nonzero balance), expense CRUD, discussion/dispute/resolve, monthly recurrence idempotency, shopping add/delete/purchase/double-purchase, chore fortnightly/delete, settlement confirm/reject/cancel + **stale confirmation 409 regression**, cookie flags, cache-control, logout revocation.
3. **End-to-End & Accessibility (Playwright + Axe)**
   - `e2e/flat.pw.js`: 2-browser concurrent household workflows across `360dark`, `360light`, `1280light` — registration, invite join, expense creation, payment record/confirm, weekly chore rotation, privacy toggle, multi-flat invite isolation, CSV download, print media, logout -> `/login`, zero horizontal overflow, zero `pageerror`, **Axe scan on Home, Bills, Settle, Chores, and Flat**.
   - `e2e/appearance.pw.js`: OLED mode, Iris palette, opt-in sound toggle/preview, Escape dismissal, reload persistence, reduced motion, reset, offline alert & disabled submit, zero `pageerror`.
   - `e2e/routes.pw.js`: JS-disabled SSR SEO check on `/`, canonical, OG, `SoftwareApplication` JSON-LD, `robots.txt`, `sitemap.xml`, `noindex` + `X-Robots-Tag` on all private routes, 404 status.

## Commands

```sh
npm run lint
npm test          # runs next build + vitest run
npm run test:e2e  # playwright test (requires chromium)
npm audit
```
