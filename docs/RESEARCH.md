# Product, UX & Design System Research

Research access date: 2026-12-22. Verified product behavior is separated from SplitStay design hypotheses. No retention lift is claimed without direct measurement.

## Product Research Matrix

| Product | Feature | How it works | User benefit | Evidence | SplitStay adaptation | Priority |
|---|---|---|---|---|---|---|
| Splitwise | Debt simplification | Reduces multi-person IOUs to fewer transfers via net-balance matching while keeping each person's net unchanged | Fewer UPI transfers between flatmates | [Splitwise Simplify Debts](https://kb.splitwise.com/balances-and-expenses/what-is-simplify-debts) (verified 2026-12-22) | Show simplified transfers with clear "why" net-balance breakdown | P1 |
| Splitwise | Flexible split modes | Supports equal, exact, percentage, and shares splits | Handles rent/room-size and uneven groceries | [Splitwise split options](https://www.geeksforgeeks.org/splitwise-system-design-overview/) & search summary (verified 2026-12-22) | Keep 4 integer-safe modes with live remaining preview | P1 |
| Tricount | Fast flat expense entry | Flat single-screen form: Who paid, How much, Split how | Low friction at point of purchase | [Tricount Play Store listing](https://play.google.com/store/apps/details?id=com.tribab.tricount.android) (verified 2026-12-22) | Fast Add Expense dialog with numeric keyboard, category chips, smart presets | P1 |
| Splid | Clear green/red net balance | Instant visual status showing owed vs owes | 5-second balance comprehension | App UX analysis (search summary 2026-12-22) | Hero card with positive/negative/zero label + icon + tabular INR | P1 |
| Settle Up | Recurring household bills | Supports repeating household expenses | Less manual entry for rent/Wi-Fi/maid | App UX analysis (search summary 2026-12-22) | Monthly recurring bill schedule with explicit idempotent post action | P1 |
| Google Pay India & PhonePe | Clear confirmation hierarchy | Large recipient + amount, secondary metadata tucked away; UPI soundbox bridges noise | Immediate reassurance without clutter | [Billcut UPI soundbox UX](https://www.billcut.com/) & search summary (verified 2026-12-22); [PhonePe imitation fraud warning](https://www.phonepe.com/blog/trust-and-safety/what-every-merchant-should-know-about-new-fraud-trends/) (verified) | Prominent receiver/amount review; NEVER imitate UPI sounds or imply bank transfer | P1 |
| Monzo | Trends & Summary | Category totals + month comparison over full ledger | Answers where flat money goes | [Monzo Summary vs Trends](https://monzo.com/help/budgeting-overdrafts-savings/web-the-differences-between-Summary-and-Trends) (verified 2026-12-22) | Monthly Trends with previous-month delta, category bars, accessible table | P2 |
| Wise | Discreet mode | Toggle hides financial amounts on screen for public privacy | Prevents shoulder surfing | [Wise discreet mode help](https://wise.com/help/articles/43UgpRWJlR4kaCUTMqk2mx/how-to-hide-amounts-using-discreet-mode) (verified 2026-12-22) | Extend privacy eye toggle across ALL tabs (Home, Bills, Settle, Flat, Statement) | P1 |
| Revolut | Pending transfer clarity | Clearly distinguishes pending vs completed states | Prevents double-paying and false confidence | [Revolut pending transactions](https://www.revolut.com/blog/post/what-does-a-pending-transaction-mean/) (verified 2026-12-22) | Explicit status pills (`Pending`, `Confirmed`, `Rejected`) + actor note; pending never alters balance | P1 |
| YNAB | Intentional categories | Structured spending buckets and monthly review | Higher household financial clarity | [YNAB spending breakdown](https://www.ynab.com/whats-new/spending-breakdown-on-mobile) (verified 2026-12-22) | Curated Indian flat categories (Rent, Groceries, Electricity, Wi-Fi, Gas, Water, Food, Cleaning, Subscriptions, Maintenance, Other) | P1 |
| Jupiter & Fi Money | Local Indian spend categorization | Categorized Indian household/UPI spend views & bill reminders | Familiar mental model for Indian professionals | [Jupiter Money](https://jupiter.money/) & Play Store listings (verified 2026-12-22) | INR formatting (`en-IN` lakh/crore grouping), `Asia/Kolkata` dates, Indian demo household | P1 |
| Flatastic | Shared flat hub | Combines chores, shopping list, expenses, and rotating tasks | Single app for flatmates | [Flatastic](https://www.flatastic-app.com/en/) (verified 2026-12-22) | Keep Home, Expenses, Settle, Chores, Household cohesive with shared shopping | P1 |
| Tody & Sweepy | Cleanliness urgency cues | Emphasizes overdue/due tasks visually without rigid guilt | Fair household awareness | Search summary (2026-12-22) | Show `Overdue`, `Due today`, `Tomorrow`, and friendly dates with color + text label | P2 |
| Bring! & AnyList | Scannable shopping lists | Quick item add, category cues, attribution, clear completed | Prevents double buying | Search summary (2026-12-22) | Upgrade shopping list: quick add, quantity, delete, one-tap convert to equal expense | P2 |
| Todoist & Google Tasks | Undo snackbar & calm empty states | Friendly empty state copy + reversible feedback after action | Safer, lower-anxiety task completion | Material Design snackbar guidance & search summary (2026-12-22) | Friendly illustrations/copy on empty states; explicit status snackbars that reset cleanly | P2 |
| Orion Store | M3E theming & appearance | Light/Dark/Dusk/OLED modes, tonal seed palettes, expressive spring motion, shape morphing, wavy progress indicators, density & settings controls | Personalized, tactile, calm-yet-expressive UI | [RookieEnough/Orion-Store](https://github.com/RookieEnough/Orion-Store) & [ARCHITECTURE.md](https://github.com/RookieEnough/Orion-Store) (verified 2026-12-22) | Dedicated Appearance settings dialog/route with System/Light/Dark/Dusk/OLED, curated + custom seeds, 9 MCU variants, contrast, density, font scale, dashboard section customization, sound/haptics, reset | P1 |
| M3E Web Components | Platform-native web M3E | 154 custom elements in `@m3e/web` 2.15.1 (`dialog`, `nav-bar`, `nav-rail`, `chips`, `segmented-button`, `button-group`, `badge`, `divider`, `tooltip`, `skeleton`, `callout`, `select`, `slider`, `expansion-panel`) | Accessible, dynamic-themeable M3E without Tailwind/MUI | [matraic/m3e](https://github.com/matraic/m3e) & [matraic.github.io/m3e](https://matraic.github.io/m3e) + local `custom-elements.json` (verified 2026-12-22) | Use real `@m3e/web` elements for chips, segmented buttons, dialogs, dividers, badges, tooltips, callouts, nav links | P1 |

## Material 3 Expressive Principles Applied

Source: [Material 3 Expressive](https://m3.material.io/) (accessed 2026-12-22).

1. **Motion physics**: Spring-based spatial tokens (fast/default/slow spatial) for movement/size and damped effects tokens for opacity/color. Standard vs Expressive vs Reduced motion modes.
2. **Typography**: Roboto Flex variable font with emphasized weights for hierarchy, `font-variant-numeric: tabular-nums` on every financial figure so numbers align cleanly.
3. **Color & Surfaces**: Semantic roles generated via `@material/material-color-utilities` (`m3e-theme`), 9 MCU scheme variants (`tonal-spot`, `expressive`, `vibrant`, `neutral`, `monochrome`, `fidelity`, `content`, `rainbow`, `fruit-salad`), plus Dusk and pure `#000` OLED modes.
4. **Restraint**: One expressive hero balance card per Home screen with original `HouseArt` vector illustration and wavy progress indicators for chores/trends; routine lists, forms, and settings stay calm and scannable.
5. **Accessibility**: WCAG 2.2 AA target — 48px touch targets, color + icon + text for every financial/chore state, Escape dismissal and focus return on dialogs, reduced motion respected everywhere (including M3E shadow DOM tokens).

## Sound & Haptics Research

- Sources: Web Audio UX synthesis guidance ([Design Google](https://design.google/), [UX Matters](https://www.uxmatters.com/), accessed 2026-12-22) and [PhonePe anti-fraud advisory](https://www.phonepe.com/blog/trust-and-safety/what-every-merchant-should-know-about-new-fraud-trends/).
- Duration guidance: 50–150ms subtle taps, 200–400ms confirmations, never >600ms.
- SplitStay rules:
  - Optional and **disabled by default**.
  - Never copy Google Pay/PhonePe/Visa/bank tones.
  - Never play success tones for **pending** settlements or failed requests.
  - Only play after **server confirms** the write.
  - Distinct gentle synthesized Web Audio cues per category (save, confirmed settlement, chore complete, shopping item, undo/delete, warning).
  - Always paired with visible text/icon feedback and optional haptics (`navigator.vibrate`) where supported.

## Security & SEO Official Sources

- [OWASP CSV Injection](https://owasp.org/www-community/attacks/CSV_Injection) — neutralize leading `= + - @ \t \r \n` and full-width equivalents.
- [OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) — exact `Origin` check + custom `X-SplitStay: 1` header + `SameSite=Strict` HttpOnly cookie.
- [OWASP NoSQL Injection](https://owasp.org/www-community/attacks/NoSQL_Injection) — strict Zod primitive validation, regex-checked ObjectIds, no raw operator passthrough.
- [OWASP Content Security Policy](https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html) — per-request nonce `script-src`, no `unsafe-inline` scripts.
- [Google Search Central: Block Indexing](https://developers.google.com/search/docs/crawling-indexing/block-indexing) — private routes stay crawlable with `noindex` + `X-Robots-Tag: noindex, nofollow` so Googlebot observes the directive; public `/` indexed with canonical, Open Graph, Twitter, sitemap, and `SoftwareApplication` JSON-LD (no fabricated ratings/reviews).
- [Next.js 16 App Router Docs](https://nextjs.org/docs) — server components for public SEO shell, client boundary for `@m3e/web` custom elements, dynamic `generateMetadata`, route-level loading/error/not-found.

## Hypotheses (Unverified Without User Testing)

- Adding per-expense user share delta (`You lent ₹960` / `You owe ₹410`) on Home and Bills should reduce cognitive effort compared to showing only the gross bill total.
- Live allocation preview during Exact / Percentage / Shares entry should reduce validation errors on first submit.
- Extending discreet privacy mode across all household tabs should better match user expectations of the eye icon.
- Curated Indian expense categories with matched icons should improve scanning speed and chart consistency.
