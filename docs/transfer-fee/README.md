# Player transfer fee — staged, not active

This is a review package, not an automatic database migration. It is outside
`supabase/migrations/` deliberately. No production rollout or application to a
shared database is implied by a Git push.

- Existing rule: the service deducts 200 basis points from in-game cash sent
  to other players. Accepted requests call the same function. Legacy history
  continues to use stored amounts, including past fees.
- New client: the signed-in wallet reads a quote through `cash-fee` and
  confirms the rate again on submission. An absent quote RPC (PGRST202) is
  treated as the reviewed 2% legacy estimate, never as zero. Other failures
  do not enable Send/Accept until the quote is retried. No real payment,
  token transfer, swap, mint or top-up logic changes.
- Proposal: `apply.sql` adds a service-only fee lookup in the same transaction as
  changing `cash_send`. New sends, including previously pending requests when
  accepted, credit the full amount and do not update the treasury. The sender
  still pays exactly the stated amount. No backfill, history edits or refunds.

## Release order

1. Follow the [hosted isolation preflight](preview-preflight.md). The test
   website is not evidence of an isolated database. Never point test
   transactions at live player accounts.
   Run `node --experimental-strip-types --import ./scripts/ts-hooks.mjs tests/cash-quote.check.ts`
   and `npm run build`. The in-memory test uses only synthetic players:
   `node docs/transfer-fee/check.mjs`, with `@electric-sql/pglite@0.3.14`
   available as a local test dependency (not shipped).
2. On an isolated branch with the original cash schema, apply the exact
   `apply.sql` as **one transaction** using the migration tool. The guard
   refuses unreviewed definitions. Verify grants, quote 0, sender/recipient
   cents, accepted requests, history and rollback before requesting release.
3. Only with separate approval for the actual target, deploy the compatible
   client and API first, then use a new timestamped migration from this
   package. Verify lookup and function digest after the migration. Cached old
   clients may still *estimate* 2% until refreshed. A cache miss in PostgREST
   can also show that conservative estimate briefly, never a false zero.
4. To restore the reviewed 2% policy, apply `rollback.sql` as a separate
   transaction before reverting the matching UI/API. The guarded rollback
   removes only the added lookup and restores the prior function. Stop if
   any function digest differs. Never roll back transfer rows or balances.

## Review on the test deployment

Open `/transfer-fee-preview.html` on the lesson-art test host. It replays three
recorded receipts (direct send, half-cent rounding, and a request opened
before the change) from disposable PostgreSQL. There is no database connection,
account creation, wallet interaction, or live settlement on the page. The
normal test wallet still uses the existing backend rate until an isolated
backend becomes available or a rollout is approved. The demo is not linked
from the regular game.

Regenerate the receipts with `node docs/transfer-fee/make-preview-fixtures.mjs`
using the same local PGlite dependency as `check.mjs`. Use `--check` to assert
that the published fixtures exactly match the SQL test instead of updating
them. Both test scripts use synthetic identities and in-memory storage only.
