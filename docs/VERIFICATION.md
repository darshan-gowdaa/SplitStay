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

The M3E redesign uses the upstream web package, native inputs within M3E fields and browser confirmation prompts for destructive actions. I checked the five populated phone tabs and appearance settings with axe during design work. Automated coverage on the final Next build includes the shared dashboard and offline and appearance workflows. A local production Lighthouse run scored 100 in performance, accessibility, best practices and SEO on the public homepage. These checks cover selected states and environments.

Next.js handles pages and API routes. Express applies HTTP security. The demo uses a temporary database and four fictional users. Live Atlas deployment, device sound and vibration quality, full WCAG conformance, sockets and notification delivery remain unverified or outstanding. No Code0 usage is claimed.
