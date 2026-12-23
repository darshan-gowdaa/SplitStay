# Security Controls

Aligned with OWASP Cheat Sheets (verified 2026-12-22):

- **Password hashing**: Salted Node `scrypt` (`N=32768, r=8, p=1, maxmem=64MB`, 64-byte key) with `timingSafeEqual` and equalized work on unknown emails. Tuned down from `N=131072` (128MB/req) to prevent concurrent memory-exhaustion DoS on small hosting tiers.
- **Sessions & Cookies**: Signed `HS256` JWT (`iss`/`aud` = `"splitstay"`, unique `jti`, explicit `maxAge: "7d"`, strict ObjectId `sub` + UUID `sid` validation before DB lookup) stored in `HttpOnly`, `SameSite=Strict`, `Secure` (on HTTPS) cookie, verified with constant-time `timingSafeEqual` against DB `session` UUID for immediate revocation on logout.
- **CSRF & Origin**: Every mutating request requires exact `Origin === process.env.ORIGIN` AND custom header `X-SplitStay: 1`. No permissive CORS headers are emitted.
- **Authorization & RBAC**: Centralized role/permission policy in `server/src/modules/households/rbac.js` (`admin` vs `member`, plus record-level owner checks). Every household route queries `{ _id: householdId, "members.uid": user.id }` together. Non-members receive `404` even for CSV downloads.
- **Validation & Injection**: Strict Zod 4 schemas reject unknown keys, oversized strings, and MongoDB operators. ObjectIds checked with `/^[a-f0-9]{24}$/`. Streaming request body limit `16 KiB` (`413`).
- **Headers & CSP**: Express Helmet with per-request cryptographic nonce `script-src`, no `unsafe-inline` scripts, `X-Robots-Tag: noindex, nofollow` on non-public routes, `Cache-Control: private, no-store` on `/api/**`.
- **Rate Limiting**: The Express host limits auth, demo, join, and invite requests to 20 per 10 minutes, household writes to 120 per minute, and CSV exports to 30 per 10 minutes. `TRUST_PROXY=1` supports a single reverse proxy. Vercel runs Next.js directly, so any deployment-level throttling needs to be configured at the platform edge.
- **CSV Injection**: Neutralizes leading `= + - @ \t \r \n` and full-width equivalents after whitespace, escapes quotes, strips newlines.
- **Invites**: 72-bit `base64url` random codes stored only as SHA-256 digests, valid 24 hours, revoked on member removal or explicit `DELETE /api/households/:id/invites`.
- **Demo Isolation**: Local `--local --demo` is refused when `NODE_ENV === "production"`, bound strictly to `127.0.0.1`, uses disposable in-memory MongoDB. Hosted live demo requires explicit `ENABLE_DEMO=true` and restricts access to isolated `@demo.splitstay.invalid` accounts and `demo: true` households. Regular registration reserves that email domain for seeded demo identities.
- **Payment receipt privacy**: Household members can see ledger amounts and statuses. Only the payer and receiver can see a payment's UTR and download its screenshot. The download checks household membership and participation before reading the attachment.
- **Financial Integrity**: Integer paise + `BigInt` proportional weights; settlement confirmation re-verifies `ledger(flat).transfers` (blocks stale/double confirmations with `409`); `flat.activity` capped at 500 entries; record cap enforced only on creates.
