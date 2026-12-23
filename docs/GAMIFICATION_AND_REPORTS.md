# Ethical Gamification & Visual Dashboard Reports Plan

Research date: 2026-12-22.

## Library Selection (Verified Stars & React 19 Support)

| Library | GitHub Stars | Role | Why Chosen |
|---|---|---|---|
| **Recharts** (`recharts`) | ~27k+ | Monthly spending bar chart, category donut chart, member contribution comparison | React 19 compatible, declarative JSX, crisp SVG scaling, themes cleanly via `--md-sys-color-*` CSS vars, ~50–60 KB gzipped |
| **canvas-confetti** (`canvas-confetti`) | ~12.9k+ | Subtle opt-out celebration burst when a household hits cooperative milestones (e.g. `All settled`) | Zero heavy deps, HTML5 Canvas performant, strictly disabled under `prefers-reduced-motion` / `motion: off` |
| **@blobatar/react** (`blobatar`) | v2.7.0 | Deterministic unique organic jelly/blob profile avatars per member name | Already installed & wired; fixed dimensions for zero CLS |

### Alternatives Considered & Rejected
- **Apache ECharts**: ~66k stars, overkill for <500 household data points (~100–120 KB gzipped even tree-shaken).
- **Nivo**: ~14k stars, heavier bundle (~80–100 KB gzipped) and requires extra care in Next.js App Router.
- **Chart.js / Visx**: Canvas imperative API or low-level D3 boilerplate adds unnecessary maintenance vs Recharts.

## Ethical Gamification Design (Zero Dark Patterns)

Based on Self-Determination Theory (**autonomy, competence, relatedness**):

- **NO public shaming leaderboards** (never ranks who did the fewest chores).
- **NO punitive streaks** or guilt-tripping notifications.
- **Cooperative House Harmony Score** (0–100): factual, shared household indicator combining:
  - % of chores currently on-time / completed (`chores` health)
  - % of recorded payments settled vs pending (`ledger` health)
  - % of expenses without open disputes (`clarity` health)
- **Positive, Low-Pressure Flat Milestones (badges)** computed purely from existing household data (zero extra DB schema bloat!):
  - **First Bill Logged** — House has recorded at least 1 shared expense.
  - **Zero Disputes** — Every shared bill is clear and undisputed.
  - **All Settled** — Every flatmate's net balance is `₹0.00` (triggers optional gentle confetti if motion is enabled!).
  - **Team Players** — At least 3 distinct flatmates have contributed expenses.
  - **Chore Crew** — 75%+ of tracked chores are completed or on schedule.
  - **Organized Home** — Monthly recurring bill scheduled for predictable budgeting.
- **Minimalist Opt-Out**: Respects discreet privacy mode (`hideAmounts`) and Settings `motion: off` (disables confetti immediately).

## Visual Dashboard Reports (`Trends.jsx` upgrade)

1. **Monthly Spending Trend** — Recharts `ResponsiveContainer` + `BarChart` comparing total shared spend across recent months with INR axis & accessible tooltip.
2. **Category Breakdown Donut** — Recharts `PieChart` (inner radius donut) showing top spending categories in the selected month, styled dynamically with semantic palette tokens + accessible text table fallback (`sr-only` / visible legend list).
3. **Member Contribution Comparison** — Recharts horizontal `BarChart` showing total paid per member for complete financial transparency (respects discreet privacy mode!).
4. **Cooperative House Harmony & Milestones Card** — Clean MD3E card displaying shared House Harmony wavy progress bar + earned milestone pills (no toxic competition).

## Accessibility & Performance Rules

- Every Recharts chart wraps in a container with fixed height (zero CLS) + `aria-label` summary + visible semantic text/table alternative.
- Discreet privacy mode (`hideAmounts`) hides all INR chart values and tooltips cleanly.
- Charts are lazily imported (`'use client'`, zero SSR hydration issues).
- Zero hardcoded colors where semantic tokens apply (M3E CSS custom properties).
