# Demo Guide

## Live Demo Sandbox

- URL: https://splitstay-rouge.vercel.app/demo
- Controlled by `ENABLE_DEMO=true` (disabled by default).
- Uses isolated `@demo.splitstay.invalid` accounts and `demo: true` flats. Concurrent reviewers share each demo user's stable session UUID so selecting Ananya never kicks another visitor.

## Local Demo

```sh
npm run build
npm run demo
```

Open `http://localhost:3100/demo`.

## Fictional Household: Gulmohar House (Bengaluru)

5 fictional flatmates (random UUID passwords, isolated disposable MongoDB, resets on restart):

| Member | Role | Useful for checking |
|---|---|---|
| **Ananya** | Admin | Hero credit balance, receiver confirm/reject for Meera's pending ₹1,500 payment, invite create/revoke, member removal guards, recurring rent, empty `"New flat"` switcher |
| **Kabir** | Member | Creator/payer of disputed `"Friday dinner"` expense and Electricity bill |
| **Meera** | Member | Pending ₹1,500 payment (can cancel pending record), overdue `"Clean the kitchen"` chore, opened dispute |
| **Rohan** | Member | Rejected payment history, Wi-Fi recurring bill, completed chore |
| **Isha** | Member | OTT bundle & LPG bills, weekly hallway chore, confirmed payment history |

## Scenarios Included

- 4 months of realistic INR expenses across Rent, Groceries, Utilities, Internet, Dining, Home, Subscriptions.
- Mixed split modes (`equal` and `shares` on rent).
- Disputed expense with discussion thread.
- Recurring monthly bills (Rent and Wi-Fi).
- Pending, confirmed, and rejected payment records.
- Shared shopping list (4 items ready to convert or delete).
- Active, overdue, daily, weekly, fortnightly, and completed chores.
- Second household `"New flat"` (owned by Ananya alone) for inspecting empty states.
