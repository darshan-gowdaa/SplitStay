# SplitStay Test Pyramid

Organized following senior software engineering separation of concerns:

| Layer | Folder | Focus | Runner |
|---|---|---|---|
| **Unit & Property** | `tests/unit/`, `shared/*.test.js`, `client/src/lib/*.test.js` | Integer-paise conservation, `BigInt` splits, theme defaults (`Ocean` `#255cba`), Orion spring presets, audio safety contract, UTC-safe dates | `vitest run` |
| **Security** | `tests/security/`, `server/src/modules/expenses/reports.test.js` | CSV formula injection fuzz vectors (ASCII, whitespace, CRLF, full-width), strict Zod validation | `vitest run` |
| **Integration / API** | `tests/integration/`, `server/src/access.test.js` | Live demo flag gating, CSRF/Origin, `HttpOnly`/`SameSite=Strict`, household isolation (`404`), stale settlement confirmation (`409`), invite revoke, chore/shopping delete, logout revocation | `vitest run` (Supertest + ephemeral MongoDB) |
| **E2E, A11y & SEO** | `e2e/` | Multi-browser flat workflow (`360dark`, `360light`, `1280light`), Axe across all 5 tabs, SSR `splitstay_mode` cookie theme persistence, offline banners, print view, CSV download, crawler SEO/JSON-LD | `npm run test:e2e` (Playwright + Axe) |

Run all suites:

```sh
npm run lint
npm test
npm run test:e2e
```
