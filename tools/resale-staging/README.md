# 50% durable-asset resale – isolated authority reference

**Not deployed.** Neither the real city Save nor any wallet or production database is used. This is an executable local Postgres reference for the user-requested 50% buyback, replacing the initial three-product proof with the actual positive-price catalog. Do not apply to a production or shared database.

- 170 actual currently listed paid durable SKUs across 13 categories: homes, styles, luxury items, floors, furniture, finishes, roofs, drones, vehicles, wardrobe, glass wall, makeup kit, and Founders collectible pack.
- Catalog is generated from literal fixed-price existing game data (generate-catalog.py). All pricing is in integer play-money cents. Free and earned items are excluded.
- Server stores the original paid amount in a permanent acquisition receipt and uses an atomic balance row lock for purchase and sale. A revision rejects stale balance requests. A repeated sale returns the original receipt without crediting again, even after repurchase; cross-player guesses are rejected. Returns half of original paid amount rounded down to a cent. Price changes do not affect an old sale quote.
- Home-attached pieces must refer to their actual owned home acquisition. Sell dependent purchased pieces before selling the home. Enforce existing furniture quantity limits and no cross-home or cross-account ownership guessing.
- No buyer-controlled price, cash-out, real asset, token, refund of services, grade, certificate, rank grant or payment settlement.

## Reproduce

    python tools/resale-staging/generate-catalog.py
    npm --prefix /tmp/gd-postgres-qa install --no-audit --no-fund @electric-sql/pglite@0.6.4
    PGLITE_MODULE=file:///tmp/gd-postgres-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/resale-catalog.check.mts

The actual ephemeral database regression passed all 170 catalog entries plus original acquisition-price retention after changing the catalog, same-receipt replays, concurrent sales, re-purchases, stale revisions, ownership isolation, free-item rejection and attached-property deletion gate. RLS and service-only RPC privileges tested. Browser roles cannot directly buy/sell.

## Before integration into the city

1. Existing city ledger, wallet topups, home/style/furniture store, wardrobe, makeup, cards, vehicles and startup recovery currently use mixed account-scoped local state and last-write-wins progress sync. A client Save cannot prove a player paid for an item. Integrate every actual purchase route with authoritative receipt creation and an account-version-aware save protocol; balances and ownership must not be separately overwritten by stale writes.
2. Historic purchases without a verified durable receipt cannot get invented current-price refunds. Preserve original ownership, eligible only after migration of trustworthy records. Do not charge more or confiscate anything.
3. Featured discounted bundles, repeated home wall installation, business licenses, earned cards, rank/Free Will upgrades and consumables are not covered by the fixed-catalog reference. Bundle receipts must allocate the actual discounted paid amount once across unique entitlements; do not refund each component at list price. Business inventory/trading/wallet holdings use existing market semantics, not a blanket store buyback. Review eligibility and dependencies before enabling.
4. Integrate removal/reset for equipped vehicle/clothing/drone, applied styles/floors/finishes, placed furniture and owned home access; no strand or clip player, no loss of separately owned goods.
5. Use a dedicated preview backend, authenticated test account, no production keys, test UI and cross-device concurrency. Independent security review and scoped production approval before enabling real player balance changes.

No production migration, no real wallet action, no existing player balance or ownership changes.

## Funding provenance and discounts

The separate receipt-allocation.ts reference (receipt-allocation.check.mts) verifies integer-cent earned-first funding, a 50% resale return that preserves the original earned/topped-up credit buckets without converting between them, and allocation of the actual discounted bundle price across purchased components using a deterministic largest-remainder calculation. 9,999 valid nonzero funding permutations and discounted bundle examples pass. The isolated SQL transaction now stores earned/topped-up paid amounts and returns each source bucket correctly; the database regression explicitly purchases using mixed balance and confirms the provenance-preserving half refund. The bundle-specific allocation still needs transactional integration with actual storefront receipts, and neither source math nor SQL is wired into city runtime yet.

## Transactional daily sale bundles and remaining account sync gates

Tested the 4 real Boutique offers produced by `featured()` for 30 December 2026 (two for each figure). The staged trusted offer table derives the existing 20%-off, rounded-dollar price from immutable list snapshots. One locked transaction buys both entitlements, reserves unique receipts, rejects duplicate ownership, expiry, stale revision and cross-account request reuse, then writes two immutable allocated purchase amounts with the exact earned/top-up provenance. Each piece can be sold separately at half its actual allocated paid amount; replays cannot credit twice. The reference now includes the original $30 starter gold chain (171 fixed SKUs, 14 categories); its existing live $10 legacy buyback is unchanged until the authoritative implementation is integrated.

    PGLITE_MODULE=file:///tmp/gd-postgres-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/bundle.check.mts

The real account sync must change before enabling sales: `api/profile.ts` currently accepts a full last-write-wins client save; `src/extras.ts` deliberately unions owned wardrobes/homes, and can resurrect a sold item on another device. Its home merge also omits current floor/furniture/exterior collections. Actual live `state.ts` still calculates grants, spend, and top-ups client-side. A price-verified receipt database alone cannot fix that boundary; migrate credits and ownership together under versioned authenticated transactions, use server tombstones/owned purchase projection (rather than union), and reject stale saves without discarding unrelated course progress. No legacy refund without verified original receipt. No changes to actual storefronts, real credit, real wallets, main branch or production DB.

## Authoritative ownership snapshot and device sync projection

`snapshot.sql` adds a service-only consistent read of a player's balance version and all immutable purchase receipts, including sold receipts. The same balance row lock serializes snapshot reads against purchase/sale writes. It never reads a real player account. `projection.ts` converts only authoritative receipt rows and a sealed verified legacy entitlement baseline to the actual city inventory shape (vehicles, drones, boutique, starter chain, makeup, Founders pack, home/floor/style/finish/roof/furniture/luxury/glass). Cosmetics cannot confer paid ownership. Sold items are excluded, equipped sold drone/vehicle and worn items reset safely, sold floor/finish/roof/style references fall back, and furniture placements are keyed by immutable acquisition ID then remapped to the city's existing ordinal mesh keys. Old-device snapshots are rejected by revision instead of unioning back sold ownership. Unknown or invalid receipt records fail closed. Legacy entitlements have no refundable price and must never come from untrusted client memory.

```
PGLITE_MODULE=file:///tmp/gd-postgres-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/projection.check.mts
```

Actual PGlite test: buy three copies of furniture, sell the middle one, preserve the first and third placements, then sell equipped drone, worn jewellery, and installed floor. Readback confirms source-bucket balance, correct ownership/visual reset, stale snapshot and account rejection, no refund for the preserved legacy baseline, and no other account receipts. This is a safe projection contract, not active city sync. All other in-game rewards, credit spends and top-up fulfillment still need to be server-authoritative before plugging in the real ledger; do not replace a player's existing balance with test credits or migrate guessed purchases. The furnished live account needs an independently validated baseline and existing-account-only opt-in preview verification.

## Verified non-store settlement boundary (still isolated)

`settlement.sql` adds immutable event proofs and one shared balance revision for verified grants, course passes, stipends, events, bounties, top-ups, services and tax. The event proof's owner/type/amount are stored by a trusted verifier, never the browser. The service-only RPC may read proofs but cannot create them, and an event can settle only once. Every debit spends earned credits before topped-up credits; top-ups enter only the topped-up bucket and earners only the earned bucket. It uses the same row lock and revision as paid asset buys/sales.

    PGLITE_MODULE=file:///tmp/gd-postgres-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/settlement.check.mts

Actual isolated test interleaves a verified course reward, provider top-up, service debit, mixed-bucket purchase and 50% resale. Replayed proof and stale revision are safe, insufficient credits refuse without writing, browser roles cannot invoke or manufacture proofs, unrelated accounts are unaffected.

Integration requires actual server verifiers for each of the existing earnCash/spendInGame call sites (82 matches at audit, including definitions), direct ledger assignments in state.ts, trading/staking, peer cash transfer and all Base/NEAR/Solana/Intent settlement rails. The real cash_sync currently accepts the client balance, and a client-local top-up replay list is not cross-device authority. Do not enable new resale while any of those paths can overwrite the authoritative ledger. This reference intentionally does not accept arbitrary activity log text or a client-supplied saved balance as proof; no live player payment or account changes.

## Peer transfer settlement (isolated)

`peer-transfer.sql` replaces the unsafe client-supplied cash snapshot boundary in the test model for direct peer sends only. Both player balances are locked in a fixed order shared with storefront operations, and both revisions advance atomically. The existing direct-transfer range ($1–$1,000,000), 2% city fee rounded to cents and 30/hour sender limit are preserved. Fee components remain recorded in an immutable transfer ledger; earned and topped-up funds are conserved separately, after the fee. A repeated transfer ID returns the current sender snapshot without debiting again, a conflicting ID or stale sender revision is rejected, and the recipient account is never created from an untrusted request. Only the service role may call this function; the authenticated server handler must derive the payer from a verified session and must never expose raw authority or accept payer IDs from the browser. This is not a wallet or real-money transfer.

    PGLITE_MODULE=file:///tmp/gd-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/peer-transfer.check.mts

Actual PGlite regression passes mixed-bucket direct send, fee conservation across a recipient's purchase and resale, wrong-account or conflicting replay, stale sender balance, insufficient funds, service-only permissions and rate limit. Remaining: request/accept/reject lifecycle on this same ledger, trusted top-up and all reward verifiers, atomic profile-save/ownership integration and dedicated authenticated preview. No production database, existing user account or wallet touched.

## Peer request lifecycle (isolated)

`peer-requests.sql` extends the shared ledger with pending requests. A request
does not move credits. Only the designated payer can accept or decline; only
the requester can cancel. Acceptance calls the same locked, versioned peer
transfer primitive, preserving credit provenance and the 2% fee. A failed
transfer leaves the request pending. Replays do not pay twice, and an existing
direct transfer cannot be attached to a pending request.

```sh
PGLITE_MODULE=file:///tmp/gd-postgres-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/peer-requests.check.mts
```

The isolated PostgreSQL test covers role restrictions, ownership, stale and
insufficient balances, replay, decline, cancellation, transfer collision and
request limits. The server must authenticate identities before calling these
functions. No live account, storefront, production migration or wallet is
connected. The remaining gates are trusted event verification, versioned
profile and inventory integration, and authenticated preview testing.

## Versioned device preferences (isolated)

`preferences.sql` provides a deliberately narrow server-only preference
contract for the existing graphics, map size, time of day, volume, hints and
reduced motion settings. Both the balance revision and a separate preference
revision must match. The balance lock is acquired first, consistent with
purchase and sale operations. Reads return the authoritative receipt snapshot
separately from preferences. Unknown fields, including balances, entitlements,
course results and nested legacy extras, are rejected rather than merged.

This is not a replacement for the complete progress sync. It does not migrate
old saves or enable a live endpoint. A future authenticated handler must derive
the player from the verified session, project ownership from the receipt
snapshot and verified legacy baseline, and retain separate verified course
and economy records. Do not route the old full-save endpoint into this RPC.

    PGLITE_MODULE=file:///tmp/gd-postgres-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/preferences.check.mts

The isolated database test checks role restrictions, invalid fields and values,
stale writes from another device, and reads after purchase and sale. No live
accounts or wallets are accessed.

## Course reward verification boundary (isolated)

`course-rewards.sql` adds a separate trusted grader role and immutable
per-player, per-course reward evidence. The claim RPC accepts only the player,
course and ledger revision. It checks the stored pass and server-calculated
bonus (up to the existing $15 cap), materializes the event proof and settles
once on the shared ledger. A missing or failed grade cannot pay. A zero bonus
does not move credits. Neither browser roles nor the service role can insert
grades or directly create proof rows.

The current quick-check runs on the client and is not yet a trusted grader.
Do not connect this claim to client-reported scores. A future server grading
handler must validate actual course questions and first-attempt reward logic,
write the immutable grade under the separate grader authority, and derive the
player from the authenticated session. The separate role must be provisioned
only in the isolated test environment; the test does not deploy it anywhere.

    PGLITE_MODULE=file:///tmp/gd-postgres-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/course-rewards.check.mts

The local database regression covers denied proof writes, failed grades,
cross-account claims, stale revisions, zero rewards and replay protection.

## Server-graded quick-check steps (isolated)

The server-only `course-step.ts` adapter uses the actual course bank to
validate a single answer. It derives the question count and correctness; the
browser supplies only the course, question index and selected choice. The
authenticated handler must derive player identity from the verified session.
Only the server may invoke `course-step.sql` with the derived values.

The database remembers the first miss per question, prevents later answers
from erasing it, and awards the existing 1500-cent maximum proportionally
when all questions are solved. It uses the existing locked settlement and
per-course receipt, so replay cannot pay twice. Course length changes fail
closed. Both the standard course and marketing studio rounding paths are preserved.
Legacy reward migration and versioning of course content remain required.

    node --experimental-strip-types tools/resale-staging/course-step-bank.check.mts
    PGLITE_MODULE=file:///tmp/gd-postgres-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/course-step.check.mts

The bank test checks every actual choice. The isolated database test covers
first-miss tracking, rounding, account isolation, permissions and replay.
No handler is exposed, and no live account or production database is touched.

## Storefront integration boundary

The staged dispatcher accepts only named operations and derives prices,
correctness and ownership from server data. The unmounted HTTP boundary
requires verified identity, a known player and an explicit eligibility check.
The optional authentication helper uses the existing Privy and NEAR session
verification. No HTTP route is registered by this work.

The city Realty panel now has an optional Resale tab. It remains hidden unless
the isolated storefront binding has received a valid authoritative snapshot
and its required readiness check passes. It displays only verified purchase
receipts, quotes half the original paid amount and requires confirmation.
The client coordinator rejects stale or foreign snapshots, serializes local
mutations and refreshes after a failed response without repeating a purchase
or sale. The binding disables quotes after an uncertain sale until refreshed.

The binding is not enabled. Before enabling it, implement the authenticated
preview route, server eligibility rules, verified legacy baseline, every
remaining credit and payment mutation, and replacement of the old full-save
and ownership merge paths. The projection must be applied to the actual city
without reintroducing local ownership. A dedicated isolated backend and
account are required. Do not enable it against production.

    PGLITE_MODULE=file:///tmp/gd-postgres-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/dispatch.check.mts
    node --experimental-strip-types tools/resale-staging/http-boundary.check.mts
    node --experimental-strip-types tools/resale-staging/client-coordinator.check.mts
    node --experimental-strip-types tools/resale-staging/storefront-binding.check.mts

The DOM test uses LinkeDOM 0.18.12 in a temporary test directory:

    LINKEDOM_MODULE=file:///tmp/gd-postgres-qa/node_modules/linkedom/esm/index.js node --experimental-strip-types tools/resale-staging/resale-shelf.check.mts

## Isolated preview route

`api/resale-preview.ts` provides the actual HTTP boundary for the dedicated
staging branch only. It returns 404 outside Vercel preview on
`studio-resale-staging`, unless an isolated project and explicit test
allowlists are configured. It never creates a database or migrates accounts.
The stage project URL must match its separately configured project reference
and differ from the production URL. The separate service key stays on the
server. Test players must already exist in the isolated ledger. The route
rejects unauthenticated requests, unlisted accounts and unlisted purchase or
course resources. No live settings or credentials were changed.

The route, configuration gates, existing signed NEAR session and rejection
paths were tested locally. The targeted TypeScript check for the route and
binding passed. A real isolated backend and an approved test account are
still required for authenticated preview verification. The city does not
install the binding automatically. Do not enable it until the other economy
and profile paths are authoritative.

    node --experimental-strip-types tools/resale-staging/preview-config.check.mts
    node --experimental-strip-types tools/resale-staging/server-auth.check.mts
    node --experimental-strip-types tools/resale-staging/preview-route.check.mts

## Preserving legacy ownership without inventing refunds

The isolated schema supports a separately authorized, one-time legacy
entitlement import. A migration operator supplies a reviewed manifest with
stable IDs, catalogue SKUs and home attachments. The import validates
ownership limits, parent relationships and account isolation. It never
creates credits or assigns a historical purchase price. An identical retry
is harmless; a changed manifest or an already active account is rejected.

Legacy entitlements remain owned and can host new paid furniture, but cannot
be sold for credit without a separately verified original payment receipt.
The server snapshot supplies the preserved entitlements to the projection.
The preview HTTP route refuses accounts until their baseline is sealed.
The service role cannot run the import or insert legacy rows directly.
The separate migration role must never be given to the web application.

This does not establish that old client saves are trustworthy. Before any
real migration, reconcile balances and payment provenance independently,
review each entitlement manifest and obtain explicit approval for the
cutover. No real accounts were imported by this work.

    PGLITE_MODULE=file:///tmp/gd-postgres-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/legacy-import.check.mts

## Failed local application and stale refresh

The isolated coordinator now blocks mutations if applying an authoritative
snapshot fails. It retains the highest observed revision, so an older response
cannot restore sold ownership. The storefront keeps quotes disabled after a
failed or stale refresh until a valid snapshot is applied. A lost mutation
response is never retried automatically.

    node --experimental-strip-types tools/resale-staging/client-coordinator.check.mts
    node --experimental-strip-types tools/resale-staging/storefront-binding.check.mts

These tests passed locally. No live city binding, account, wallet or production
database was changed.

## Versioned city resume checkpoint

`checkpoint.sql` is a separate isolated store for the actual city's position
and intro acknowledgement. It accepts only `posX`, `posZ`, and `seenIntro`.
Coordinates are untrusted resume hints, not evidence of visits, purchases,
course passes or rewards. The service-only read/write operations require the
authenticated player identity supplied by the server boundary. Writes compare
both the balance revision and an independent checkpoint revision under the
same account lock. Stale devices cannot overwrite newer checkpoints.

The staged dispatcher supports `checkpoint-read` and `checkpoint-write`;
neither accepts a full Save, inventory, wallet, account ID or extra fields.
This is not wired to the city autosave or live profile endpoint. The existing
full-save endpoint must be replaced in a separately gated cutover after every
other verified progress and economy path is integrated.

    PGLITE_MODULE=file:///tmp/gd-stage-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/checkpoint.check.mts
    PGLITE_MODULE=file:///tmp/gd-stage-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/dispatch.check.mts

## Checkpoint client and conflict handling

The isolated `checkpoint-client.ts` reads only the server checkpoint and
serializes writes using the returned balance and checkpoint revisions. It
validates coordinates, rejects stale responses and drops responses belonging
to a previous account. On a lost or rejected write it refreshes without
replaying the write. Its transport must be bound to the verified account and
replaced on sign-out. The HTTP boundary now returns 409 for stale checkpoint
revisions, like other revision conflicts.

This is not installed as city autosave. The legacy full-save and economy
paths still require a reviewed authority cutover. No live account or database
has been changed.

    node --experimental-strip-types tools/resale-staging/checkpoint-client.check.mts
    node --experimental-strip-types tools/resale-staging/http-boundary.check.mts

## Isolated city session lifecycle

`city-session.ts` composes the existing verified snapshot projector,
storefront, and versioned checkpoint client behind an explicit authority
gate. It serializes sale controls and checkpoint writes, refreshes the
checkpoint revision after mutations, and disposes the shelf on account
change. A pending startup cannot install a shelf after disposal.

The caller must supply a verified account-scoped transport and a genuine
complete-authority gate. This helper does not install itself in the city,
disable legacy writes, or migrate accounts. Do not enable it until all
credit, ownership, progress and profile paths have been moved to the
same server authority and the isolated authenticated preview is verified.

The integration test exercises the real sale controls against a simulated
server, including a sale in flight while a checkpoint is queued:

    node --experimental-strip-types tools/resale-staging/city-session.check.mts
    node --experimental-strip-types tools/resale-staging/storefront-binding.check.mts

## Scheduled event registration eligibility (isolated)

`scheduled-event.ts` derives the canonical event, amount, reputation and
per-player proof key from the shared weekly programme. It accepts only an
authenticated server-resolved player, a canonical event ID and the server
clock. The registration window opens two hours before the event and closes
one hour after it starts, matching the existing game rule. The reference
uses Lagos time explicitly, regardless of the server process timezone.

The current game displays device-local event times. Before cutover, serve
the canonical Lagos schedule from the server and show its timezone to every
player. Do not treat a client `open`, reward amount, attendance claim or
saved event list as proof. This verifies eligibility to join, not physical
attendance. A trusted, separately privileged server writer must record the
immutable proof and verify exact existing fields on replay; the ordinary
service role cannot create proofs. Settle through the existing locked
ledger, and update reputation and registration in the same reviewed
transaction. A failed or late retry must read the existing receipt rather
than mint a second proof. No handler, database migration or live reward
path is enabled by this reference.

    TZ=UTC node --experimental-strip-types tools/resale-staging/scheduled-event.check.mts
    TZ=America/New_York node --experimental-strip-types tools/resale-staging/scheduled-event.check.mts

## Verified Campus milestones (isolated)

Apply `course-milestones.sql` after `course-step.sql`. The staged dispatcher
uses the wrapper to settle the existing $25 Campus stipend once after a
verified Internet or Spot pass, and the $50 World 1 reward once after verified
Internet, Money and Web Eras passes. The course bonus, milestones and ledger
entries share the same transaction and account lock. A replay cannot grant a
second reward. No browser-provided amount or completion flag is accepted.

These are isolated reference functions, not a live migration or a cutover.
Legacy accounts need a verified baseline to avoid rewarding past passes again.
The server must grade every answer against the actual course bank before calling
the service-only function. Do not enable the legacy client reward alongside it.

    PGLITE_MODULE=file:///tmp/gd-stage-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/course-milestones.check.mts
    PGLITE_MODULE=file:///tmp/gd-stage-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/dispatch.check.mts

## Verified scheduled event registration (isolated)

`event-registration.sql` installs a reviewed copy of the weekly programme
from `src/events.ts`. Its service-only registration RPC uses the database
clock and Lagos schedule, not a browser's time, reward, reputation or
attendance claim. It locks the player's balance, settles the canonical reward
once and records registration and its reputation entitlement atomically.
A replay returns the original registration even after the window closes.

This records joining an event, not proof of physical attendance. The stored
reputation entitlement still needs authoritative rank/profile projection
before cutover. The preview must explicitly allow event IDs through
`RESALE_STAGE_ALLOWED_EVENTS`; the authenticated dispatcher also requires
an eligibility decision. No live handler or database is enabled.

    PGLITE_MODULE=file:///tmp/gd-stage-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/event-registration.check.mts
    node --experimental-strip-types tools/resale-staging/preview-config.check.mts

## Verified event progress projection (isolated)

Apply `event-progress.sql` after `event-registration.sql`. The service-only
read returns only the authenticated player's verified new event receipts. The
pure `projectEventProgress` helper adds their XP and separate reputation to an
independently verified baseline, skips IDs already accounted for, and derives
rank from the existing game ladder. It never awards money or writes a profile.

This is not a full profile authority. A trusted migration must establish the
baseline and already-accounted IDs before enabling any real account; the event
join path must also reject already-imported registrations before settlement.
Other XP/reputation sources and rank starting grants still require verified
server paths. No live profile or database is changed by these files.

    PGLITE_MODULE=file:///tmp/gd-stage-qa/node_modules/@electric-sql/pglite/dist/index.js node --experimental-strip-types tools/resale-staging/event-progress.check.mts

## Rank grant planning (isolated, not settlement)

`rank-grants.ts` derives the existing one-time starter and rank-step amounts
from `RANK_START` and the rank ladder. It plans all uncredited contiguous
tiers, including when several thresholds are crossed at once. It accepts only
an independently verified player, revision, XP and credited-tier checkpoint.
A regressed rank or stale revision is rejected.

This is a pure planner, not authority to mint credits. The eventual server
must derive the checkpoint from immutable grant receipts, lock it with the
balance, and settle each deterministic grant ID exactly once. Never accept
these fields from a client or infer historical grants from a browser save.
No runtime, production database, account or wallet is changed.

    node --experimental-strip-types tools/resale-staging/rank-grants.check.mts
