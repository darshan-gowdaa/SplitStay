# Security Policy

## Reporting a vulnerability

If you find a security issue in SplitStay, please report it privately through
[GitHub Security Advisories](https://github.com/darshan-gowdaa/SplitStay/security/advisories/new)
instead of opening a public issue.

Include:
- Affected route, component, or file
- Steps to reproduce (use a local instance or disposable test data)
- Expected vs actual behavior and potential impact

Please do not test against real user households or enter personal/banking data in `/demo`.

## Supported versions

| Branch | Supported |
| --- | --- |
| `master` | Yes |
| Older commits / forks | No |

## Security model notes

- All monetary values are stored and calculated as integer paise (`BigInt` proportional allocation).
- Session cookies use `HttpOnly`, `SameSite`, and `Secure` in production; state-changing requests enforce `X-SplitStay: 1` and origin checks.
- Uploaded UPI proof/QR images are magic-byte verified and served with `X-Content-Type-Options: nosniff` and `Cache-Control: private, no-store`.
- See [docs/SECURITY.md](docs/SECURITY.md) for full details and known limitations (such as in-memory rate limiting on default single-node setups).

## Response target

This is a personal/assignment project maintained by one author. I aim to acknowledge valid reports within 72 hours and patch confirmed P0/P1 issues on `master` as soon as practical.
