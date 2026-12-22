# Improvement Backlog

Derived from `docs/AUDIT.md` and `docs/RESEARCH.md`.

## P0 — Security, Financial Correctness & Crashes

1. Fix `paise()` decimal parsing bug (`client/src/lib/format.js`) — strict validation, reject >2 decimals, empty, negative, non-finite.
2. Re-validate `ledger(flat).transfers` on settlement confirmation (`server/src/modules/settlements/service.js`) so stale/double payments cannot corrupt balances.
3. Reduce `scrypt` memory footprint from 128MB to 32MB (`N: 32768`) to prevent concurrent OOM DoS (`server/src/modules/auth/service.js`).
4. Bound `flat.activity` to latest 500 entries to prevent 16MB MongoDB BSON overflow (`server/src/modules/households/actions.js`).
5. Gate `userQuery` polling/error banners on authenticated app routes (`client/src/app/App.jsx`).
6. Guard `flat.members[0]` and `flat.balances[user.id]` against undefined/empty (`client/src/app/Flat.jsx`).
7. Replace fragile `event.nativeEvent.submitter.value` in dispute form (`client/src/features/expenses/Expenses.jsx`).

## P1 — Essential Usability, Assignment & Polish

8. Fix logout redirect (`/register` -> `/login`) and remove `minLength` on login password input.
9. Fix `Trends` UTC month shift and `0/0` `NaN%` bug; fix `Statement` zero-balance phrasing (`"All settled"`).
10. Replace native `confirm()` dialogs with accessible `<m3e-dialog alert>` confirmation dialogs.
11. Extend discreet privacy mode toggle across all screens (Home, Bills, Settle, Flat, Statement).
12. Fix snackbar lifecycle (`onclosed` resets toast state) and persist generated invite code with copy-to-clipboard button.
13. Fix `actions.js` 2,000-record cap off-by-one and apply only on create actions (prevent deadlock); return 404 for missing member; unset `flat.expires`; fix recurring bill edit/creator attribution.
14. Add `TRUST_PROXY` support and write/CSV rate limiting in Express; add graceful `SIGINT`/`SIGTERM` shutdown.
15. Add `DELETE /api/households/[householdId]/invites` (revoke invite), `DELETE /api/households/[householdId]/shopping-items/[itemId]`, and `DELETE /api/households/[householdId]/chores/[choreId]` (admin or assignee) + custom/partial settlement entry + cancel pending payment by payer.
16. Strengthen `e2e/flat.pw.js`: fail on `pageerror`, run Axe across all tabs/dialogs/auth/landing/demo/design.
17. Link `/demo` cleanly from `/` and `/login`; render auth forms immediately without waiting for `/api/auth/session`.

## P2 — M3E Redesign, Personalization, Audio & Features

18. Add `tabular-nums` on all currency/numeric displays; clean duplicate/dead CSS; zero full `--md-sys-motion-duration-*` scale for reduced/off motion.
19. Convert `<m3e-nav-item>` to real `href` links; add compact mobile household switcher; add per-expense user share delta (`You lent` / `You owe` / `Not involved`).
20. Upgrade Expenses: search box, filter chips (All / You paid / Disputed / Monthly), curated category selector with matched icons, live split allocation & remaining indicator, duplicate expense action.
21. Upgrade Chores: friendly relative dates (`Today`, `Tomorrow`, `23 Dec`), filter chips (All / Mine / Overdue), chore delete, clear workload summary.
22. Upgrade Shopping: visible card count & inline management (quick add, delete, convert to equal split expense, prevent double convert).
23. Upgrade Settlements: capitalized status pills with icons, partial/custom payment dialog, payer withdraw/cancel pending payment, explicit non-bank record notice.
24. Upgrade Flat / Household: copy invite button, revoke invite button, leave/delete restrictions explained, M3E `<m3e-expansion-panel>` instead of raw `<details>` triangle, role badges, disabled Remove button with explanation when balance non-zero.
25. Upgrade Appearance settings: Orion Store-inspired theme preview, connected segmented mode selector, scrollable palette swatches with custom seed, 9 MCU variants, contrast, density, font family & scale slider with `aria-valuetext`, dashboard section visibility toggle, motion mode, categorized sound preview + volume + haptics, discreet mode toggle, reset defaults.
26. Upgrade `feedback.js` Web Audio synthesizer: original SplitStay subtle cues for save, confirmed settlement, chore complete, shopping item, undo/delete, warning (all opt-in, disabled by default, server-confirmed only).
27. Enrich Demo data (`server/scripts/seed.js`): 5 fictional members (`Ananya`, `Kabir`, `Meera`, `Rohan`, `Isha`) at Gulmohar House, Bengaluru with multi-month realistic INR expenses, recurring bills, confirmed/pending/rejected payments, disputed expense, shopping items, daily/weekly/overdue chores, and a clean empty second household for testing empty states.
28. Expand `/design` component & state gallery (general, financial, chore, household states using fixtures only — no real user data).
29. Upgrade SEO on `/`: add honest `SoftwareApplication` JSON-LD (no fabricated ratings/reviews), clean Open Graph/Twitter metadata, `robots.js` clarity.

## P3 — Code Hygiene, Tests & Documentation

30. Clean unused imports (`@m3e/web/button-group` if unused or actually wire it, `Action` in `Appearance.jsx`), `useId()` in `States.jsx`, Zod schema on `/api/demo/flatmates`.
31. Add `http.js` Content-Type fix and clear HTTP fallback errors.
32. Expand unit tests (`money`, `ledger`, `format`, `chores`, `extras`, `reports`, `feedback`), API integration tests (`access.test.js` covering double-settlement, 409 concurrency, invite revoke, chore delete, shopping delete, payment cancel, member 404, activity cap, demo POST), and Playwright E2E tests (auth, splits, disputes, shopping, settlements, chores, appearance, privacy, responsive widths, axe).
33. Complete documentation: `ARCHITECTURE.md`, `DESIGN_SYSTEM.md`, `MOTION.md`, `SECURITY.md`, `TESTING.md`, `DEMO.md`, `KNOWN_LIMITATIONS.md`, 40+ interview Q&As + 5-min demo script in `EXPLAIN.md`, updated `README.md`, `VERIFICATION.md`.
