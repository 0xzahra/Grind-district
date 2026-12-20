# Weekly Grind District email (consent only)

This patch does **not** send email or install a schedule. It does not touch the existing new-message, release-email, or comeback-reminder preferences or jobs.

## Player journey

1. Settings → Notifications → Weekly email. It is off by default for everyone. A Google sign-in or an existing “Game emails” setting is not weekly consent.
2. The initial pilot requires a claimed Game ID, a valid Privy session, and one server-verified Google-linked Gmail address. The pinned Privy SDK does not expose the Google Workspace domain authority claim, so other domains are not eligible without a separate mailbox-verification flow.
3. The player explicitly chooses the weekly list and attests they are 18 or older. This is self-attestation, not verified age; no date of birth is collected. Settings never displays the address. Consent is bound to the specific account and Gmail destination; a change requires fresh consent.
4. A player can unsubscribe in Settings, even after the Gmail link changes. The future issue footer can link to `/weekly-email-unsubscribe.html#CAPABILITY` (outbound emails never use a public account identifier), where a confirmation button opts out without signing in. Mail clients can use the RFC 8058 POST at `/api/profile?op=weekly-email-off&token=CAPABILITY` with `List-Unsubscribe=One-Click`. GET never changes consent.

The data table is service-only, with explicit Supabase grants and RLS; nothing is backfilled. It holds the player's internal account key, a keyed binding of the server-verified contact, consent version/time, revocation time, and random unsubscribe ID. It does not store raw Gmail addresses, Google subjects, birth dates, readership or open data. Account deletion cascades to consent. Links remain valid for the same consent destination if the player opts back in. If the destination changed, its old link is already suppressed and cannot revoke the new destination.

## Before enabling consent on a target

- Apply the migration only to the explicitly selected target. For preview, first verify the database is the isolated preview project. Do not reuse production values.
- Set `WEEKLY_EMAIL_CONSENT_ENABLED=1`, a server-only randomly generated 32-byte hex `WEEKLY_EMAIL_SECRET`, and `WEEKLY_EMAIL_SUPABASE_REF` matching the exact Supabase project endpoint. Protected API routes fail closed without this setup and the existing server-side Privy and Supabase configuration. Never add the key to a frontend variable. Turning off new consent does not disable old unsubscribe links while the database pin and key remain available. Plan rotation before sending; rotating it would require restoring previous valid unsubscribe links and re-establishing verified contact bindings.
- Verify opt-in, changed-address rejection, and signed-out unsubscribe on the isolated target with a self-controlled fixture. No schedule or real delivery is needed for that check.

## Separate approval before any email delivery

- Approve the exact first draft, sender identity, business postal address and eligible recipients. A sign-in alone does not authorize delivery. Existing app SMTP code for other alerts is not proof that a campaign sender is configured.
- Establish an authenticated sending domain and inbox (SPF, DKIM and DMARC appropriate to the provider). Each issue needs clear sender attribution, the approved business mailing address, a visible unsubscribe link and properly signed RFC 8058 headers. See [Gmail sender guidelines](https://support.google.com/mail/answer/81126) and the [FTC commercial email guide](https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business).
- Build the separately gated batch sender with a bounded pool, durable per-issue/per-recipient deduplication and bounce/complaint suppression. Re-resolve the recipient privately using the current provider identity and `weeklyRecipient` just before submission; never send from a stale opt-in snapshot or treat other alert preferences as opt-ins. Honor broad account-level suppression too. Validate a self-addressed seed send only after separate approval, then approve cadence before activating anything.

## Local checks

- `node --import ./scripts/ts-hooks.mjs tests/weekly-email.check.ts`
- Point `PGLITE_MODULE` at a local PGlite package entry point and run `node tests/weekly-email-schema.check.mjs`. It creates a fresh in-memory PostgreSQL fixture with no connection to Supabase.
- Run `node tests/weekly-email.browser.mjs` with the project's local Playwright and a Chromium executable. It blocks external traffic and uses synthetic identities and an intercepted unsubscribe confirmation.
