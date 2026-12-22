> Original planning snapshot. See README.md and docs/DECISIONS.md for the delivered Next.js architecture.

# SplitStay plan

## Outcome and scope

A mobile-first shared-flat app for India. P1 and its security, accessibility, tests and documentation are mandatory. Start P2 only after P1 passes; P3 only if time remains. Estimates below are active work, not a delivery guarantee.

## User flows

- Register or log in; create a household or join using an unexpired invite; log out.
- Admin creates invites and manages members. A member with nonzero balance cannot be removed.
- Add, inspect, edit or delete an expense; choose payer, date, category and equal, exact, percentage or shares split. Creator or admin controls edits and deletion.
- See computed balances and suggested transfers; payer records payment; receiver confirms or rejects it. Only confirmed payments change balances.
- Assign a chore, set a due date and rotation, complete it and see overdue status.
- Dashboard shows personal net balance, assigned chores and recent household activity.
- P2: generate recurring bills once per scheduled occurrence; dispute expenses and comment; convert shopping list to expense; view monthly charts, export safe CSV and print a move-out statement.

## Data model

- User: display name, normalized unique email, password hash, timestamps.
- Household: name, members with user and role; unique expiring invite represented by a protected token.
- Expense: household, creator, payer, description, category, local date, integer total paise, split mode and member allocations, timestamps.
- Settlement: household, payer, receiver, integer amount, pending/confirmed/rejected state, timestamps.
- Chore: household, title, assignee, due date, rotation ordering/rule, completion history and timestamps.
- Activity: household, actor, event, relevant target, timestamp; no sensitive payloads.
- P2: recurring bill with unique occurrence key; dispute and comments; shopping list and items.
- Index household-scoped list queries and stable cursor or bounded pagination. Use transactions or equivalent concurrency controls for invariants involving multiple writes.

Money is nonnegative safe integer paise at input boundaries. Shares and percentages use integer arithmetic and deterministic remainder ordering. Compute balances from expense allocations and confirmed settlements; never store editable balances. Resolve concurrency for confirmation, removal and financial edits so the member-removal invariant holds.

## API outline

All routes use /api; household routes require authentication and membership unless specifically joining. Each mutation validates a strict Zod schema; controllers delegate to services.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | /auth/register, /auth/login, /auth/logout | Session lifecycle |
| GET | /auth/me, /auth/csrf | Current user and CSRF token |
| GET, POST | /households | List and create households |
| POST | /households/join | Join with invite |
| POST, DELETE | /households/:id/invites, /households/:id/members/:userId | Admin invite and member removal |
| GET | /households/:id/dashboard, /balances, /activity | Dashboard, computed balances and paginated history |
| GET, POST | /households/:id/expenses | Paginated list and create |
| GET, PATCH, DELETE | /households/:id/expenses/:expenseId | Read, update and delete |
| GET, POST | /households/:id/settlements | List and record payment |
| POST | /households/:id/settlements/:settlementId/confirm, /reject | Receiver decision |
| GET, POST | /households/:id/chores | List and create |
| PATCH, POST | /households/:id/chores/:choreId, /complete | Update and complete |
| P2 | /households/:id/recurring-bills, /disputes, /shopping, /reports | Recurrence, disputes, shopping and reports |

All abbreviated paths in rows beginning /balances, /activity, /reject and /complete inherit their preceding household or resource prefix.

## Screens and design

Screens: register, login, household create/join, household dashboard, expenses and expense editor, balances and settlements, chores and chore editor, members/invites, hidden design gallery. P2 adds recurring, disputes, shopping, reports and print view.

Design: follow https://github.com/matraic/m3e as component and interaction reference, without installing a design system; compare against official Material guidance. Use CSS Modules and custom properties. Generate semantic light/dark roles from one seed using material-color-utilities; Roboto Flex type scale; Material Symbols; 8px spacing; semantic shape, elevation and motion tokens. Spring motion uses Motion and respects reduced motion. Bottom navigation on narrow screens, rail on wider screens; 48px targets, visible focus, keyboard access, dialog focus management, semantic error and loading states. Gallery demonstrates tokens, controls and states. Audit at 360px and desktop in both schemes.

## Milestones and active-work estimates

1. Research, decisions and approval: 2–4 hours.
2. Workspace, tokens, base components and accessibility foundation: 5–8 hours.
3. Auth and households including invitation and permissions: 8–12 hours.
4. Expenses, exact splits, balances and activity: 12–18 hours.
5. Settlement confirmation, chores and dashboard: 10–16 hours.
6. P1 end-to-end, accessibility, security and documentation: 10–16 hours.
7. P2 if time permits: 16–28 hours; P3 only after P2.
8. Final audit, CI, deployment guide and handoff: 4–8 hours.

After each vertical slice: lint, tests, build, review diff and make a small commit. Run requested available scans at P1/P2 boundaries. Missing named skills are not impersonated. Total P1 estimate: 51–82 active hours. Deadline makes scope risk substantial; do not claim completion without passing checks.

## Security and verification

JWT in httpOnly cookie, password hashing, strict CORS allowlist, secure cookie configuration, CSRF tokens and origin checks, Helmet and rate limiting for auth and invites. Validate environment and strict input; prohibit untrusted MongoDB operators. Restrict every household access and nested resource by membership; enforce roles in services. One consistent JSON error handler. No secrets in Git.

Unit tests cover rounding, deterministic splits, debt simplification, rotations and P2 recurrence. API tests use Vitest, Supertest and in-memory MongoDB, including cross-household denial and role checks. Playwright covers the full register/join/expense/settlement flow at 360px and desktop, plus axe checks. CI runs lint, test and build; run npm audit and report remaining findings. Verify E2E dependencies and MongoDB transaction support in the chosen test setup.

## Risks and decisions needing follow-up

- P1 estimate may exceed remaining time. Keep all P1 requirements; drop P3 then P2.
- Named ponytail-review, bug-hunter and security-audit skills are absent. Report limitation; obtain them or explicitly approve an alternative later.
- Atlas and deployment require user-controlled accounts and configuration; do not commit secrets.
- Cross-site cookie and CSRF configuration depend on final hosting domains. Prefer same-origin deployment where feasible.
- M3E is an independent third-party project, not Google guidance. Use it as required reference; official Material guidance remains design source of truth.
- Accessibility automation does not prove WCAG conformance; include manual keyboard, focus, contrast and reduced-motion checks.
