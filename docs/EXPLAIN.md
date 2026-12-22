# Explaining SplitStay

Next.js App Router tracks which flat and tab you opened. TanStack Query retrieves the current user and household and refreshes them after writes. Express applies Helmet and rate limits. Next route handlers validate requests and load only a flat that includes the current user. Controllers pass data to services. Mongoose saves the household and its activity in one versioned write. Auth stores separate users. Expenses use shared arithmetic. Settlements record decisions. Chores move tasks to the next member.

## Interview practice

1. Why paise? Integers avoid floating point currency drift.
2. Why BigInt? Weight times amount may exceed safe Number precision.
3. Who gets spare paise? Largest fractional remainders first, with member ID breaking ties.
4. How does percentage work? One percent equals 100 basis points. The total must be 10,000.
5. What does a positive balance mean? The household owes this member money.
6. How does simplification work? Match debtors to creditors until each net is zero. This greedy approach makes no minimum-count guarantee.
7. Why confirm? A payer alone cannot change balances by claiming payment.
8. Why hash invites? Only the issued code should allow joining, even if a stored digest leaks.
9. What invalidates invites? Replacement, expiration or member removal.
10. How are passwords stored? Salted scrypt hashes.
11. Why HttpOnly? Page scripts cannot read the session cookie directly.
12. How is logout enforced? Remove the matching session ID and clear the cookie.
13. How is CSRF blocked? Require an exact origin and a custom header. Cross-origin preflights receive no permission.
14. How is access scoped? Filter by household ID and authenticated member ID together.
15. Why strict Zod schemas? Reject unexpected fields and objects where primitives are required.
16. Who may edit? Expense creator or household admin.
17. What if two people save together? Version conflicts return 409 so the stale client can refresh.
18. How does rotation work? Move one position in membership order and advance the due date by the interval.
19. How would this scale? Move growing lists into indexed collections and use transactions for related writes.
20. What do tests prove? Unit cases check arithmetic and rotation, API scenarios check boundaries, and two browsers exercise shared state. Axe checks only a subset of accessibility.
