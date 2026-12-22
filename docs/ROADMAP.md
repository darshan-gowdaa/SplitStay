# SplitStay Improvement Roadmap

Execution sequence for branch `improvement/product-polish` (target: hiring assignment ready before Thu 24 Dec 2026, 8 PM IST).

| Phase | Milestone | Key Deliverables | Exit Criteria |
|---|---|---|---|
| 0 | Audit & Baseline | `AUDIT.md`, baseline lint/test/build/E2E, screenshot inspection | Verified baseline state on branch |
| 1 | Research & Strategy | `RESEARCH.md`, `IMPROVEMENTS.md`, `ROADMAP.md`, M3E API check | Verified sources with URLs & access dates |
| 2 | P0/P1 Backend & Shared Hardening | Settlement double-pay fix, scrypt tuning, activity cap, record-cap fix, member 404/expires, invite revoke, shopping/chore delete, payment cancel, recurring bill fixes, `TRUST_PROXY`, graceful shutdown, expanded demo seed | `npm test` passes with new regression & API tests |
| 3 | P0/P1 Frontend Foundation & Tokens | `paise()` strict fix, `http.js` fix, `feedback.js` sound categories, `tabular-nums`, full motion-off tokens, clean CSS, reusable M3E `ConfirmDialog`, `StatusBadge`, `Skeleton` | `npm run lint` + `npm run build` clean |
| 4 | Navigation, Auth, Home & Privacy | Immediate auth forms, logout->`/login`, password toggle, `/demo` links, real `href` nav items, mobile household switcher, global discreet privacy mode, per-expense share delta, dashboard section visibility | Direct links, refresh, back/forward, privacy verified |
| 5 | Expenses, Settlements, Chores, Shopping & Flat | Search/filter/category chips, live split allocation preview, duplicate expense, dispute fix, M3E confirm dialogs, custom/partial payment + cancel pending, friendly chore dates/filters/delete, shopping delete & quick add, invite copy/revoke, Trends UTC/NaN fix, Statement "All settled" | E2E covers all core workflows |
| 6 | Appearance, Motion & Design Gallery | Orion Store-inspired Appearance dialog (modes, custom seed, 9 variants, contrast, density, font scale, section visibility, motion, sound preview + volume, haptics, reset), `/design` expanded state fixtures | Screenshots inspected across light/dark/OLED/mobile/desktop |
| 7 | Testing, Accessibility, Security & SEO | Expanded Vitest + Supertest + Playwright + Axe (all tabs, dialogs, auth, demo, design, landing), `SoftwareApplication` JSON-LD, `npm audit`, Lighthouse production check | Zero test/lint/build failures; real evidence recorded |
| 8 | Documentation & Final Review | Updated `README.md`, `API.md`, `EXPLAIN.md` (40+ Q&As + 5-min demo script), `VERIFICATION.md`, `DESIGN_SYSTEM.md`, `MOTION.md`, `SECURITY.md`, `TESTING.md`, `DEMO.md`, `KNOWN_LIMITATIONS.md`, `ARCHITECTURE.md`; final git hygiene & commits | Clean working tree, verified commits |
