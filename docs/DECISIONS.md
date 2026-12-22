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
