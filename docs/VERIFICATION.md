# Verification and handoff

| Requirement | Implementation | Evidence |
|---|---|---|
| Accounts, cookies, access, invite roles | server/src/modules/auth and households | server/src/access.test.js and two isolated browser contexts |
| Exact arithmetic, netting | shared/money.js and ledger.js | unit tests including remainder order, weighted large values, percentage and debt chain |
| Editing, removal, confirmation | server/src/modules/expenses and settlements | API tests reject unauthorized edits, nonzero removal and payer decisions. Browser confirms a payment. |
| Chore rotation and home | modules/chores and client/src/app/Flat.jsx | year boundary test and browser rotation |
| Shopping, monthly, disputes | modules/expenses/extras.js | API scenario with duplicate conversion and posting, leap-month unit test |
| Report and spreadsheet | modules/expenses/reports.js and features/dashboard | CSV unit test, download and print media checks |
| Theme and navigation | client/src/design-system and app | e2e/flat.pw.js covers 360 light/dark and 1280 light. Axe runs on dashboard only. |
| Build and checks | .github/workflows/ci.yml | See GitHub Actions for the run on each commit. |

## Review limits

The named ponytail-review, bug-hunter and security-audit skills were unavailable. Manual code review identified stale invite display and stale data after access loss. The app now keys queries by account, hides failed results and checks invite path. Browser regression covers switching flats. npm audit found no known dependency vulnerabilities locally. This does not constitute a security audit.

Material review of the dashboard on a 0–2 scale gives task clarity 2, hierarchy 2, semantics 1, tokens 1, adaptive behavior 2, states 1, accessibility 1, expressive restraint 2. The initial wrapping navigation and weak balance emphasis were fixed. Remaining work includes full type and shape scales, more loading and error states, a complete gallery, FAB menu, sheets, snackbars, wavy progress and a full keyboard and contrast review. Native confirmation prompts are still used.

The server uses a single household controller and router for related embedded records. Shared services handle each operation. The local demo replaces a seeded login with registration. Atlas deployment, long-running load, full WCAG conformance, socket updates and notifications are unverified or outstanding. No Code0 usage is claimed.
