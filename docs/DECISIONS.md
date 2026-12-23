# Current architecture

Next.js 16.5.3 App Router replaces Vite and React Router. The public homepage is a server component. Private screens use the [client-only dynamic import](https://nextjs.org/docs/app/guides/lazy-loading) for browser custom elements from @m3e/web 2.15.1. TanStack Query keeps the interactive screens in sync. The Express entry point applies Helmet and rate limiting and passes requests to [Next route handlers](https://nextjs.org/docs/app/getting-started/route-handlers). Use the repository scripts so the database and security middleware are initialized.

Search engines receive public copy, canonical and social metadata and a homepage-only sitemap. Private pages return noindex plus an HTTP directive. They remain crawlable so crawlers can see the directive, as [Google documents](https://developers.google.com/search/docs/crawling-indexing/block-indexing). Data access always depends on authentication and membership. ORIGIN supplies the canonical origin, never an untrusted Host header.

The initial research below records the earlier plan. The current architecture and [UX research](UX.md) supersede its Vite, router and component dependency choices.

# Decisions and sources

Research snapshot: 22 December 2026. Verify exact compatible package releases against official package metadata at installation; record lockfile versions and do not mistake a documentation version for a confirmed npm release.

- Node: current LTS line 26; choose exact compatible patch after checking [Node releases](https://nodejs.org/en/about/previous-releases) and toolchain engines.
- Express: active major 5, [Express support](https://expressjs.com/en/blog/express-4-end-of-life/).
- React: 19 series, [React versions](https://react.dev/versions).
- Vite: current stable compatible release, [Vite guide](https://vite.dev/guide/).
- React Router: 8, [official documentation](https://reactrouter.com/).
- TanStack Query: compatible current stable release, [documentation](https://tanstack.com/query/latest/docs/framework/react/overview).
- Mongoose: 9 series, [documentation](https://mongoosejs.com/docs/); MongoDB Atlas for deployment.
- Zod: 4 series, [official documentation](https://zod.dev/).
- Vitest and Supertest: compatible current stable releases, [Vitest](https://vitest.dev/guide/) and [Supertest](https://github.com/forwardemail/supertest).
- Playwright: compatible current stable release, [release notes](https://playwright.dev/docs/release-notes).
- Helmet and express-rate-limit: current compatible stable releases, [Helmet](https://helmetjs.github.io/) and [express-rate-limit](https://express-rate-limit.mintlify.app/).
- Material design: [Material 3](https://m3.material.io/) is design source of truth; [M3E](https://github.com/matraic/m3e), MIT-licensed independent project, is mandatory implementation and interaction reference. Implement project components in design-system without adding a component-library dependency. [Material Web](https://github.com/material-components/material-web) is distinct from M3E; check its current maintenance status before relying on it.
- Motion: use the open-source [Motion for React](https://motion.dev/docs/react) and honor reduced motion. Color schemes: [material-color-utilities](https://github.com/material-foundation/material-color-utilities). Accessibility target: [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/).
- Hosting: select and verify an actually available free frontend/server/Atlas configuration in the deployment guide; free-tier limits and policies change.

Use npm workspaces, JavaScript ES modules, React + Vite, Express + Mongoose, CSS Modules and custom properties. Use integer paise and compute balances from source records. Default timezone Asia/Kolkata. Reject unknown fields and MongoDB operators. Include CSRF protection for cookie authentication.

## Implementation snapshot

Node 26.12.1 locally. Installed React 19.3.1, React Router 8.5.5, Query 5.108.9, Vite 8.4.5, Motion 15.0.3, color utilities 0.4.0, Express 5.3.0, Mongoose 9.13.6, Zod 4.6.7, Helmet 9.0.0, express-rate-limit 8.7.6, Vitest 5.1.2, Supertest 7.3.2 and Playwright 1.66.1. See package-lock.json for exact resolutions.

[Splitwise](https://kb.splitwise.com/balances-and-expenses/what-is-simplify-debts) informed recomputation after payments. [Flatastic](https://apps.apple.com/us/app/flatastic-household-chores/id840810742) informed repeating chores. Material Web reports maintenance mode. Use [M3E button behavior](https://github.com/matraic/m3e/blob/main/packages/web/src/button/README.md) with local controls.

The small-flat model embeds lists to make one optimistic save atomic. Read pages share a cursor offset. Same-origin hosting permits [custom-header CSRF protection](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) with strict origin checks.

## Balance and payment actions

Each balance comes from bills paid minus personal shares plus confirmed transfers sent minus confirmed transfers received. The [Splitwise explanation of simplified debts](https://kb.splitwise.com/balances-and-expenses/what-is-simplify-debts) informed the separation between net balance and suggested transfers. Monthly figures use expense dates and count all matching bills.

The WhatsApp PNG is the green digital glyph from [Meta’s brand kit](https://www.meta.com/brand/resources/whatsapp/whatsapp-brand/). The UPI PNG is the [NPCI logo rendered by Wikimedia Commons](https://commons.wikimedia.org/wiki/File:UPI_logo.svg). Both are served locally, preserve the original artwork and identify actions. The trademarks belong to their owners.

## First visit and returning flatmates

- The welcome page lets visitors change the group size on a sample ₹900 bill. The result updates immediately, and the live demo offers a populated flat with no account setup. This follows the recommendation to let people learn through use and keep onboarding optional. [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines/onboarding)
- Registration explains the next choice before submission. Both account forms support password managers, show or hide the password, and keep entered values when the server rejects a submission. The error appears beside the submit action. [web.dev sign-in form guidance](https://web.dev/articles/sign-in-form-best-practices)
- The demo explains pending payments, overdue chores and recovery actions in context. Its examples are independent of the shared ledger. The approach follows usability research on when to show help. [Nielsen Norman Group research](https://www.nngroup.com/articles/onboarding-tutorials/)
- No retention lift has been measured. The flows target plausible abandonment points such as account setup before seeing value, confusing payment states and losing form input after an error.

## Navigation, feedback and data fetching

- The phone bar has five primary destinations. Household settings live in the header. The desktop rail uses the same destination labels and order. [Material 3 navigation bar guidance](https://m3.material.io/components/navigation-bar/guidelines)
- One M3E snackbar announces saved changes, warnings and errors. Inline form errors remain next to their fields. Payment forms close after a successful API response so mistakes and failures can be corrected without retyping.
- The household cache previews notice pinning and deletion and shopping-item removal. Failed requests restore the previous snapshot. Balances and payment status always come from the server.
- Tabs load their own modules. Home loads its spending chart when it approaches the viewport, and expense filter requests are cancelled when superseded.
- Warm demo preparation reads five users in one query and two households in one query. Payment proof listings filter embedded records in MongoDB before sending them to the server. Settlement screenshot images still load only when opened.
