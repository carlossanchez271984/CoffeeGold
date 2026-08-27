# Security Specification & Test Payloads

## Data Invariants
1. A user can only read and write their own document at `/users/{userId}`.
2. Farm plots under `/users/{userId}/farmPlots/{plotId}` are owned strictly by `{userId}`.
3. Transactions under `/users/{userId}/transactions/{transactionId}` are owned strictly by `{userId}`.

## The Dirty Dozen Payloads
1. Writing to another user's profile path `/users/victim_uid`.
2. Spoofing `uid` in document payload during create.
3. Injecting extra unmapped fields into user document.
4. Setting negative balances or arbitrary string types into gold balance.
5. Attempting list queries on users without owner filtering.
6. Injecting oversized string values (> 128 chars) into name/uid fields.
7. Modifying another user's farm plot.
8. Modifying `createdAt` timestamp on existing transactions.
9. Modifying transaction entries of another user.
10. Spoofing admin role on user creation.
11. Reading private user details unauthenticated.
12. Injecting invalid non-alphanumeric IDs into plot paths.
