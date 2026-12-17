# Hosted preview isolation: zero fee on player transfers

**Status: local evidence only.** Nothing in this package changes a hosted database. A working Vercel preview URL, the separate SQL replay page, and a passed local test are not proof of different backing databases. No change to Production is part of the preview approval.

## Local validation without credentials

Use a disposable checkout with project dependencies and the test-only
`@electric-sql/pglite@0.3.14`. The SQL suite calls PGlite in memory, with no
network calls or real accounts. Installing dependencies beforehand is the only
step here that downloads anything.

```sh
node --experimental-strip-types --import ./scripts/ts-hooks.mjs tests/cash-quote.check.ts
node docs/transfer-fee/check.mjs
node docs/transfer-fee/make-preview-fixtures.mjs --check
node docs/transfer-fee/verify-preview-target.mjs --self-test
```

The SQL test applies and reverses the reviewed proposal only in memory. It
checks direct sends, a pending request accepted under the new rate, unchanged
history and treasury, insufficient balance/minimum/self-send/rate-limit
rejections, identical grants, atomic abort on a permission mismatch, and
actual fee restoration on a subsequent send and accepted request. It also
checks both sides of a partial wallet sync, repeated acknowledgements, RPC
grants, role-restricted quote access, and refusal to restore a drifted helper.

## Required proof before applying on a hosted preview

1. **Pin both identities.** In the Supabase dashboard, independently record the
   current Production project ref and the ref of a new data-less project or
   isolated Supabase branch for `lesson-art`. Record the branch's own service
   credentials only in the secret store. Use synthetic accounts and balances
   only; do not clone Production data, reuse Production Privy, or enable
   top-ups, on-chain minting, outgoing mail, or shared write-enabled webhooks
   just to test this change. See [Supabase's branch isolation guide](https://supabase.com/docs/guides/deployment/branching).
2. **Inspect actual effective Vercel scopes.** Confirm `main` is still the
   Production branch and the candidate deployment has target **Preview**,
   Git branch `lesson-art` and the expected full commit SHA. Look at the
   actual effective branch-specific `SUPABASE_URL` and `VITE_SUPABASE_URL`
   rather than the project defaults or a local .env. Require the server
   service key and any client anon/publishable key to originate from the same
   isolated Supabase project. Inspect inherited/shared variables and connected
   integrations for overrides. Rebuild the preview after changing config;
   existing deployments keep their old settings. Never paste or log keys, a
   database connection string, or a full env dump. See
   [Vercel environment scope](https://vercel.com/docs/environment-variables).
3. **Cross-check metadata offline.** Pull the plain HTTPS API origins from
   step 2 and the direct database **hostname only** from the verified preview
   Supabase dashboard. Use `disabled` for the browser origin only if the
   client Supabase config is genuinely unset. Substitute actual non-secret
   values for all the capitalized placeholders. Use the actual target, branch
   and project from the deployment (shown below with their required values).
   Collect the reviewed commit from Git and deployed commit independently,
   not by repeating the value from one source:

   ```sh
   node docs/transfer-fee/verify-preview-target.mjs preview lesson-art zahra-projects/grind-district \
     REVIEWED_GIT_SHA DEPLOYED_GIT_SHA \
     PRODUCTION_PROJECT_REF PREVIEW_PROJECT_REF \
     PREVIEW_SERVER_API_ORIGIN PREVIEW_BROWSER_API_ORIGIN PREVIEW_DIRECT_DB_HOST
   ```

   The command requires matching full SHAs, different 20-character refs and the exact
   branch-specific origins/hostname. A pass verifies the supplied metadata
   against itself, **not** Vercel's deployed environment or secret provenance.
   It intentionally does not certify custom domains or database pooler hosts;
   use canonical Supabase API origins and the direct hostname for this review.
4. **Prove reachability with isolated credentials.** From the isolated
   Supabase dashboard or authenticated operator session targeting the
   explicitly verified ref, check the existing function fingerprint and
   privileges with the read-only query below. In the pinned Vercel deployment
   verify that the branch-only synthetic user can sign in and reach the known
   synthetic wallet state, and the read-only fee quote is 200 before migrating.
   Do not seed, connect, log in or attempt transfers on Production. If a test
   would require shared credentials or any real account, stop. Separately
   verify the deployment alias resolves to the pinned candidate.

   Run [inspect-policy.sql](inspect-policy.sql) read-only in the isolated
   project. The result contains only public function metadata. For each
   present signature require exactly one definition, service execution true,
   authenticated and anonymous execution false. A missing helper must report
   zero definitions and null digest/privileges. Stop on unknown overloads,
   a different fingerprint, or missing checks; never edit the digest to force
   a match. These MD5 values check definition drift, not authenticity:

   | Routine | Before and after rollback | Proposed |
   | --- | --- | --- |
   | cash_send | `b685828bf9310faa1bcc4cc4494b7045` | `3fa4b1bfa2558cc861333f10db9ae0f4` |
   | cash_transfer_fee_bps | absent | `d44dfc49263953f9fb0180b1bd1badd3` |
   | cash_answer | `addfcecd7904995ba5319ba8860c81d9` | unchanged |
   | cash_request | `1fe9ab59fc5137f8eb0ef78734d11c18` | unchanged |
   | cash_sync | `cac9df0ed08fc3c04d81541265a1e5fd` | unchanged |

5. **Apply, retest and rollback only on the isolated project.** Under separate
   authorization for the verified target, apply exactly `apply.sql` in one
   transaction; never use an implicit linked production push, and keep the
   SQL out of automated migrations for a preview-only rollout. Repeat the
   read-only inspection and confirm the authenticated preview quote is 0.
   Verify a synthetic direct send and a pending request acceptance both credit
   the full amount, with no treasury movement or change to prior history.
   Confirm that stale quotes require review before a send or acceptance. Use synthetic sender and recipient sessions
   to confirm each receipt appears once after refresh and never alters prior
   receipt amounts. An absent helper's legacy 200 quote is not a
   passing deployment. Rehearse rollback even on success before considering
   a release. On a mismatch, stop, investigate and only if the target,
   function guards and approval still match, apply `rollback.sql` in one
   transaction on the same verified preview project; check digest, unchanged
   balances/history through the rollback, and a fresh small synthetic send
   and accepted request at 200 bps. Keep Production unchanged.

Until Vercel is accepting verified preview builds and an isolated Supabase
target plus scoped credentials have been confirmed, the hosted transfer rate
stays as-is. No migration or rollback should run there based on this document
alone.
