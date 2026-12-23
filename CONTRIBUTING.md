# Contributing

Bug reports, fixes, accessibility improvements, and clean tests are welcome.

## Setup

Requires Node.js 26 and npm.

```sh
git clone https://github.com/darshan-gowdaa/SplitStay.git
cd SplitStay
npm ci
npm run dev
```

First launch starts a local MongoDB instance via `mongodb-memory-server-core` under `.local-db`.

## Before opening a PR

1. Branch from `master` with a short descriptive name (e.g. `fix/split-rounding`).
2. Keep production JS/JSX files under `client/src/` and `server/src/` at or below **200 lines**.
3. Follow existing conventions:
   - Use `@m3e/web` components and semantic CSS tokens (no Tailwind/MUI/shadcn).
   - Store and calculate money as integer paise only.
   - Keep balances and settlements strictly server-confirmed.
4. Run checks:

```sh
npm run lint
npm test
npm run test:e2e
```

5. Use clear commit messages (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`).

## License

SplitStay is licensed under **MITNC-1.0** (`LicenseRef-MITNC-1.0`, see [LICENSE](LICENSE)). By submitting a contribution, you agree that your contribution is licensed under the same terms.
