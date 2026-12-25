# Verification & Traceability

Local production build reviewed on 23 December 2026 (IST) on `improvement/product-polish`.

The hosted app passed smoke checks in Chromium, Firefox and WebKit for the interactive welcome example, login form, demo preview, fictional flatmate session, balance breakdown and UPI asset. Local ESLint, the production build, 47 Vitest tests and all 12 Chromium Playwright tests passed. npm audit reported zero known vulnerabilities.

Run Playwright once per browser with `--browser=chromium`, `--browser=firefox` or `--browser=webkit`. Separate runs start fresh local servers. A single `--browser=all` run can exhaust the shared rate limit.

## Requirement Traceability Matrix

| Requirement | Implementation | Verification | Status | Remaining Limitation |
|---|---|---|---|---|
| Accounts, cookies, CSRF, isolation, roles | `server/src/modules/auth`, `households`, `app.js`, `proxy.js` | `server/src/access.test.js` | Verified | Single session for real users |
| Exact integer-paise arithmetic & zero-sum ledger | `shared/money.js`, `shared/ledger.js`, `client/src/lib/format.js` | `money.test.js`, `ledger.test.js`, `format.test.js`, `tests/unit/money.property.test.js` | Verified | Lexicographic ID tie-break |
| Stale/double settlement protection & cancel pending | `server/src/modules/settlements/service.js`, `Payments.jsx` | `access.test.js` (`409` stale confirm, `403`/`200` cancel) + E2E | Verified | Manual external payments only |
| Live & local demo sandbox (`Gulmohar House`) | `server/scripts/seed.js`, `app/api/demo/flatmates/route.js` | `tests/integration/demo-guard.test.js` + live `/demo` check | Verified | Shared sandbox (`ENABLE_DEMO=true`) |
| Light rainbow default & SSR remembered Theme mode | `theme.js` (`light`, `Ocean` `#255cba`, `rainbow`, `splitstay_mode`), `app/layout.jsx` | `tests/unit/theme-preferences.test.js`, `e2e/appearance.pw.js`, `e2e/session.pw.js` | Verified | Non-cookie fallback uses `light` |
| Unique live Blobatar avatars (`@blobatar/react`) | `client/src/design-system/components/Button.jsx` | Demo screenshots + two-width sweep | Verified | Hover animation disabled under reduced motion |
| MD3E skeletons, morphing loader, callouts, FAB, zero CLS | `DashboardSkeleton`, `ListSkeleton`, `MorphLoader`, `CalloutBanner`, `m3e-fab` | `next build` + E2E Axe clean across all 5 tabs | Verified | Manual screen-reader pass pending |
| Orion springs & advanced tabbed Settings | `SPRINGS` in `theme.js`, tabbed `Appearance.jsx` | `tests/unit/theme-preferences.test.js`, `e2e/appearance.pw.js` | Verified | Local storage per browser |
| CSV formula-injection defense | `server/src/modules/expenses/reports.js` | `reports.test.js`, `tests/security/csv-injection.test.js` | Verified | Client downloads open in user app |
| Audio safety contract | `client/src/lib/feedback.js` | `tests/unit/feedback.test.js` | Verified | Physical speaker QA pending |
| SEO, JSON-LD & crawler separation | `app/page.jsx`, `app/robots.js`, `app/sitemap.js`, `proxy.js` | `e2e/routes.pw.js` | Verified | Custom domain optional |

## Local checks on 23 December

- ESLint and the Next.js production build passed. Vitest passed 44 tests in 17 files. npm audit reported zero known vulnerabilities.
- All nine Chromium Playwright tests passed. They cover 360px light and dark flows and 1280px light flows, account switching, disabled demo navigation, preference backups and the interactive gallery.
- A separate populated demo sweep ran Axe on the landing page, registration, login, gallery, demo, household chooser, dashboard, bills, settlements, chores, members, settings and profile. No violations or horizontal page overflow appeared at 360px light or 1280px dark.
- On this machine, time from navigation to the first visible h1 was 175–876 ms across those runs. This measures heading visibility, not full interactivity or hosted performance.
- Two browsers selected Ananya simultaneously. The session integration test verifies independent logout, revocation and rejection of cross-demo invites in both directions.
- Rohan’s payment dialog disabled submission for an empty amount and exposed no payment link or payment QR. Real bank transfers were not attempted.
- Automated checks cannot establish full WCAG conformance. Physical device, screen reader, WebKit and Firefox checks remain open.
