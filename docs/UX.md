# Interaction research

These sources document product behaviour. They do not establish which design retains more people. SplitStay has no engagement measurements.

| Reference | Design choice |
|---|---|
| [Orion theme code](https://github.com/RookieEnough/Orion-Store/blob/HEAD/app/src/main/java/com/orion/store/ui/Theme.kt) and [changelog](https://orionstore.net/changelog/) | System, dusk, light, dark and OLED modes. Seed palettes replace Android wallpaper access. Live preview, contrast, type scale, density, motion, reset. |
| [M3E](https://github.com/matraic/m3e) | Use the published web components, including generated theme, navigation, controls, dialog, progress, panels and snackbar. Original vector home illustration. |
| [Splitwise](https://kb.splitwise.com/balances-and-expenses/how-can-i-double-check-my-balances) and [Flatastic](https://www.flatastic-app.com/en/) | Net amount next to recent expenses. Activity, rotating tasks and shopping share the household. |
| [Wise privacy](https://wise.com/help/articles/43UgpRWJlR4kaCUTMqk2mx/how-to-hide-amounts-using-discreet-mode) | One eye button hides dashboard figures on this browser. Detail tabs and exports still show amounts. |
| [Monzo Trends](https://monzo.com/help/budgeting-overdrafts-savings/web-the-differences-between-Summary-and-Trends) and [YNAB](https://www.ynab.com/whats-new/spending-breakdown-on-mobile) | Review the month, category totals and percentages. Compute over the entire household ledger. |
| [Revolut pending transactions](https://www.revolut.com/blog/post/what-does-a-pending-transaction-mean/) and [Wise transfer states](https://wise.com/help/articles/2971625/how-do-i-cancel-my-transfer) | Explain the actor and effect at each step. Payer reviews the amount. Receiver checks the actual transfer. Neither pending nor rejected changes balances. |
| [Apple Pay](https://support.apple.com/en-us/102626) and [Visa sensory branding](https://www.visa.com/en-us/business/innovation/sensory-branding) | Pair explicit completion text with a short spring check. Remove the page fade because it reduced contrast during transitions. |
| [Monzo notification history](https://monzo.com/blog/2019/05/28/fixing-notifications-on-android), [Google SoundPod](https://blog.google/intl/en-in/products/explore-communicate/continuing-our-investments-to-accelerate-payments-with-soundpod/) and [PhonePe on imitation alerts](https://www.phonepe.com/blog/trust-and-safety/what-every-merchant-should-know-about-new-fraud-trends/) | Monzo historically used a cash-register cue. SoundPod announces merchant receipts. SplitStay uses its own two-note C5–G5 cue lasting about 320 ms. Opt in and preview in Appearance. No audio for pending, declined or failed writes. No bank verification or simulated bank receipt. |

## Motion

Appearance controls the motion scheme, and OS reduced motion overrides it. Dashboard figures and chore progress settle to their updated values. Bills keep their place while a sort loads, then move into the new order.

The flatmate avatar row on Overview widens in place to show names on hover, tap, or keyboard activation. Scroll the row sideways if the names exceed the available space. On desktop, Profile, Settings, and Log out sit at the bottom of the navigation rail. One indicator slides between active destinations. On mobile, account controls are in the header.

The desktop workspace is centered beside the rail. The page keeps its scrollbar space between views and shows the thumb while scrolling.

Settings opens with a live preview and grouped shortcuts that show current preferences. Appearance, Layout, and Motion keep a preview alongside detailed controls at wide widths and above them on smaller screens. Google Sans is the default typeface. Roboto Flex and System remain available, and saved typeface choices are preserved.

First-time preference setup starts with Light and Rainbow and offers theme, palette, color style, typeface, and motion controls before households. Welcome keeps login in the header and account creation in the main section. Bills group search, filters, and sort. Settle brings a linked payment review to the top. Chores and Flat use a primary work area with supporting cards that stack on mobile.

In a new expense, expand **More options** and **Itemize receipt + GST & tip**. Reorder draft items by dragging the handle or using the move buttons. After removing a row, **Undo** restores it to the draft. Applying or resetting the itemizer dismisses Undo.

[Material 3 motion guidance](https://m3.material.io/styles/motion/overview/how-it-works)

## Demo

Run npm run build followed by npm run demo, visit http://localhost:3100/demo and choose Ananya. Open a private window as Meera to compare roles. Choose New flat from Ananya’s household switcher to see empty states. The temporary demo database resets on restart. Use /design to inspect component states.

[Home](screens/mob-ocean-home.png) · [Desktop](screens/hero-ocean-light.png) · [OLED](screens/mob-rose-oled.png) · [Bills](screens/mob-lagoon-bills.png) · [Chores](screens/mob-fern-chores.png) · [Settle](screens/mob-mango-settle.png) · [Flat](screens/mob-clay-flat.png) · [Settings](screens/mob-olive-settings.png)
