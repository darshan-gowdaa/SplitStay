# Known Limitations

- **Single active session per real account**: Logging in on a second device replaces the previous `session` UUID. Demo accounts support the 100 most recent active sessions per character and share fictional household data.
- **Embedded household document**: Up to 30 current members and 2,000 combined expenses, payments, and chores per flat. `activity` is capped at latest 500 entries to stay well under MongoDB's 16 MB BSON limit.
- **Shared pagination offset**: `?page=` applies uniformly across Home/Expenses/Settlements/Chores tabs (20 items per page).
- **Manual recurring posting**: Monthly bills do not auto-post via cron; creators/admins click `Post YYYY-MM-DD` when due (idempotent per month).
- **No real-time sockets or push notifications**: Clients sync via TanStack Query polling every 15 seconds while authenticated.
- **No automatic bank/UPI transfers**: SplitStay strictly records external payments made outside the app.
- **Departed member expenses locked**: Historical expenses involving removed members cannot be edited/deleted to preserve ledger integrity.
- **In-memory rate limiting**: Resets on server restart; use a shared store (e.g. Redis) when running multiple instances.
- **Hosting & cross-browser verification**: Live MongoDB Atlas deployment, physical mobile haptics/audio, full manual screen-reader/WCAG conformance, and Firefox/WebKit Playwright runs were not executed in this local environment.
- **Expenses filter scope**: Search & filter chips filter the currently loaded page of 20 expenses.
