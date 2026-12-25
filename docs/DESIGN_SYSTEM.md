# SplitStay Design System

Based on [Material 3 Expressive](https://m3.material.io/), implemented with [`@m3e/web`](https://github.com/matraic/m3e) (2.16.0) and `@material/material-color-utilities`. Inspired by [Orion Store](https://github.com/RookieEnough/Orion-Store).

## Semantic Tokens (`client/src/design-system/tokens/global.css`)

- **Surfaces**: `--base` (`surface-container-low`), `--panel` (`surface-container-lowest`), `--wash` (`primary-container`), `--onwash` (`on-primary-container`).
- **Text**: `--fg`, `--muted`, `--brand`.
- **Financial & status roles**: `--pos` (positive / confirmed / owed to you), `--neg` (negative / overdue / rejected / disputed), `--warn-bg`/`--warn-fg` (pending / due today). Every state pairs color with icon + text.
- **Shape**: `--round: 28px`, `--radius-md: 20px`, `--radius-sm: 16px`, `--pill: 999px`.
- **Typography**: Roboto Flex Variable (or System choice) via `@fontsource-variable/roboto-flex`. Every financial figure uses `font-variant-numeric: tabular-nums` (`.num`).
- **Modes**: `auto` (system), `light`, `dark`, `dusk`, `oled` (`#000` base / `#101010` panel).
- **Default theme**: Light mode with `Ocean` (`#255cba`) and `rainbow` variant, persisted in `localStorage` and mirrored to `splitstay_mode` cookie so SSR pages (`/`, `/login`, loading, errors) remember Theme mode with zero flash. First-time sign-in onboarding prompts users to keep or change theme, palette, color style, typeface, and motion.
- **Seed Palettes**: Ocean (default), Lagoon, Fern, Iris, Rose, Mango, Olive, Clay + custom color picker.
- **Scheme Variants**: All 9 MCU variants (`tonal-spot`, `expressive`, `vibrant`, `neutral`, `monochrome`, `fidelity`, `content`, `rainbow`, `fruit-salad`).
- **Contrast & Density**: `standard` / `medium` / `high` contrast; `comfortable` / `compact` density; text scale `90%–135%`.

## M3E Components Used

`m3e-theme`, `m3e-theme-icon`, `m3e-nav-bar`, `m3e-nav-rail`, `m3e-nav-item` (with real `href`), `m3e-button`, `m3e-icon-button`, `m3e-icon`, `m3e-card`, `m3e-form-field`, `m3e-checkbox`, `m3e-switch`, `m3e-filter-chip`, `m3e-avatar`, `m3e-dialog` (including `alert` via `ConfirmDialog`), `m3e-snackbar`, `m3e-expansion-panel`, `m3e-linear-progress-indicator` (`variant="wavy"`), `m3e-loading-indicator`.

No Tailwind, MUI, shadcn/ui, Bootstrap, or browser `confirm()`/`alert()`/`prompt()`.

## Adaptive Breakpoints

- **Phone (`< 800px`)**: Compact bottom `m3e-nav-bar`, mobile household switcher, stacked single-column cards, keyboard-friendly forms, safe-area padding, minimum 48px touch targets.
- **Tablet & Desktop (`>= 800px`)**: Left `m3e-nav-rail`, header household switcher, asymmetric 2-column content grid (`1.15fr 1fr`), max width `1180px`.

## Sound Identity (`client/src/lib/feedback.js`)

Original synthesized Web Audio cues — **opt-in, disabled by default**, only after server confirmation, never imitating UPI/bank sounds:
- `confirmed` (C5–G5, ~260ms): Receiver confirmed settlement record.
- `save` (E5, ~140ms): Expense, chore assignment, dispute resolved, or bill posted.
- `chore` (D5–A5, ~160ms): Chore completed.
- `shopping` (F5, ~110ms): Shopping item added.
- `delete` (B4–G4, ~160ms): Deleted record or cancelled pending payment.
- `warning` (F4, ~180ms): Reserved for alerts.
- Pending and rejected payments emit **zero** completion audio.
