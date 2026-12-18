# Founder worksheet: test the first lesson with no spend

**Current plan · 18 December 2026.** Use voluntary, free playtests. There is no paid offer to validate now, no payment collection, no paid acquisition and no budget commitment. The game, practice, certificate and local CV remain free. The older priced-service concept below is archived, not an instruction to run it.

### What to learn first

With a campus group admin’s permission, invite a few adult beginners to try the same guest lesson. Ask for three things: the first moment they got stuck, whether they reached an earned certificate on their CV without help, and whether they chose another challenge. Time the whole trip starting from the link, including reading and loading. Two minutes is a target to test, not an achieved result. Record anonymous counts only. Check voluntary returns if participants agreed to follow-up; unknown is not zero.

### First lesson baseline
The seven bundled English recordings in the preview baseline total **54.1 seconds** (local MP3 metadata). The player's normal caption/voice timing yields at least **61.2 seconds** of play before adding load, transitions and four decisions. That leaves less than a minute for everything else under the two-minute goal. This is an asset measurement, not evidence that a person finishes on time.

Local QA on 18 Dec: a desktop Chromium software-WebGL run reached the real 3D guest city and opened the first Campus lesson using the shortcut. A separate Chromium integration exercised the unmodified lesson, grading and CV modules with a fresh guest at 390px: seven clips, four correct decisions, earned local certificate, then an explicitly opened CV listing that lesson. No wallet, mint, networked account or payment. The CV milestone was zero before the CV action and one afterward. This automated fast-forward is **not** the two-minute unassisted phone test. A heavily loaded software-rendering machine did not yield a reliable full-city timing; keep physical iPhone/Android tests open. Run the local integration with `node --import ./scripts/ts-hooks.mjs tests/featured-lesson.browser.mjs` and the layout suite with `node tests/featured-lesson-controls.check.mjs` (Playwright and Chromium required).

<details>
<summary>Archived paid-service and distribution hypotheses (deferred; do not run)</summary>

## An offer you can deliver without a checkout project

**Founding Player CV Clinic, pilot price ₦1,000** (a test price, not an established price). An adult who has earned a lesson result and viewed it on their in-game CV can reserve one of ten 10-minute sessions with the founder. They leave with a personally edited line describing that *specific practice* and one concrete improvement to their learner profile. They can share a single redacted line; no CV upload, credentials or public posting needed. The free proof they already earned does not change. Skip has no penalty. Do not show this to youth or before the first win.

First validate with 5–10 adult strangers individually. Ask for a price decision against an actual slot, not “Do you like the idea?” Record declines too. **Would pay** means they pick the priced offer; **paid** means an authorized payment actually cleared. Count unique paying people, not tickets, clicks, likes, reservations or transfers of game credits. If at least three choose a specific slot at the stated price, arrange a small real pilot using an owner-approved payment and refund process. If zero or one choose, interview decliners and change the offer before adding checkout. For two, run five more interviews before committing. These are pilot decision thresholds, not results.

Draft, for owner review after first win: “You’ve got your first Grind District lesson on your CV. Want to spend ten minutes with me turning it into one line you can use to explain your work? I’m testing this at ₦1,000. Would you book that this week, or stick with the free result?”

## One observable path

1. First-time adult opens the tagged game link. Start a stopwatch **at the link**, not after loading.
2. Player takes the correct age route, opens the featured lesson, completes its existing decisions, sees the certificate, then sees that same completed lesson on their own in-game CV. No wallet, signup, public profile, mint or purchase required. Never award proof for tapping a link. Target: this takes at most 120 seconds unassisted, **including load, normal reading/listening and decisions**. If it cannot, fix the slowest step or test an honestly shorter unit; do not remove assessment or label skipped playback as learner evidence.
3. Only now offer eligible adults the optional clinic. Log option chosen/declined, then independently log payment and delivery. No offer for incomplete sessions.
4. Next day and next week: count **unprompted** returns when observable, report unknown otherwise. A reminder-driven return is a separate cohort.

## One new channel a week, next to X and Telegram

Week 1: one campus computing club’s WhatsApp group. Seek the group admin’s permission; do not scrape members or DM strangers from the membership list. Same no-wallet path across channels; label the comparison links separately, e.g. `/?lesson=internet&src=campus-wa-w1`, `src=founder-x-w1`, `src=founder-tg-w1`. **Do not assume tags become stored analytics.** Until aggregate attribution is verified, ask the host to record aggregate starts during an agreed playtest window. If exposure cannot be counted, report raw completions rather than an invented conversion rate. Week 2: try one student society’s QR table with its permission. Change only one channel or one offer variable per round.

Draft for a club admin: “Could five adult members try one free Web3 lesson in their browser and tell me where they get stuck? No wallet or payment. I’m testing whether the first certificate actually makes sense on their CV. Happy to send one link for you to share if it fits.”

**Measurement change:** previous builds emitted the existing `cv_seen` milestone when opening the certificate or rendering Profile. This batch uses the explicit CV action after a pass instead. Do not compare old-new conversion percentages as if definitions matched; a passive glance without an explicit action is not counted. No new telemetry endpoint or data field was added.

Start with [the ten-learner observation sheet](kano-first-ten-pilot.md). For each channel, capture counts: distinct adult starters → unassisted CV first wins → price conversations → specific bookings → cleared payments → clinics delivered; note median unassisted link-to-CV time and Day 1/Day 7 returns among observable starters. Record denominator and unknowns alongside each percentage. Use anonymous tally marks; keep any voluntarily supplied booking contact private and separate. Ask a different scam-safety question later if evaluating learning transfer. A single cohort is exploratory, not proof of broad demand.

## The eleven operating checks

| # | Operating practice | Grind District evidence / action | What counts next |
|---|---|---|---|
| 1 | Speak to 50 potential customers | Help, Telegram, DMs and community conversations are channels. Log the underlying need, not a private message or handle. | Deduplicated interview tally; existence of a Help button alone does not verify 50 conversations. |
| 2 | Validate before building | Ask 5–10 strangers about the gated clinic at an explicit price; log “no” and why. | Specific priced commitments, not compliments. |
| 3 | Ship an MVP | Browser city, guest lesson, quiz, certificate and CV are the path. | Verify a fresh guest on the actual deployment; keep tests and release IDs. |
| 4 | First ten paying customers | Sell one manually delivered add-on after value is visible. Founder reports zero revenue so far. | Ten distinct cleared payments and delivered sessions; reservations are separate. |
| 5 | Founder-led sales | Founder runs the first conversations and clinics, hears objections directly. | Asked → booked → paid, with common objections and no coercive follow-up. |
| 6 | Build an audience | X and community audiences exist. The founder-reported 2,387+ visitors are not necessarily unique learners, returners or buyers. | Count attributable first wins and real introductions; no follower target. |
| 7 | Test distribution | One new opt-in channel per week alongside X and Telegram, with a bounded window. | Repeat the channel yielding unassisted first wins; retain costs and sample sizes. |
| 8 | Retain | One featured lesson, one actual pass and one visible CV result within two minutes is a target to test. | Unassisted completion, timed median, D1/D7 return, plus one later transfer-of-learning check. |
| 9 | Automate low-risk work | Give ArewaOS/Grok a schema for anonymous daily totals and unanswered *themes*, not raw texts. Draft one weekly report and invitation; founder reviews. | First verify a safe read-only data source. Do not claim bot integration or automatically send emails/posts. |
| 10 | Community standards | Ask an existing community partner to challenge the clearest snag from an anonymized test. | One actionable correction from a consenting reviewer, then retest. |
| 11 | Ship daily | Record tested learner-facing fixes, including no-ship days when a gate fails. | Test URL + commit + observed behavior + rollback scope, not commit counts. |

A private 10-minute review at the end of each week is enough: Which channel delivered first wins? Which step lost the most people? Did anyone pay and receive value? Write one change for next week; do not add features to compensate for missing evidence.

### Run a private weekly review
ArewaOS, Grok or a founder can run `node scripts/founder-review.mjs < weekly-counts.json`. It reads only aggregate JSON rows from standard input, prints a text draft locally, rejects extra fields, and never sends messages or contacts an external service. `[]` produces “No cohorts recorded”; it doesn't fabricate a baseline. Do not store real contacts, receipts or private interview notes in this repo.

Each row uses `week` (ISO `YYYY-Www`), `channel` (campus-whatsapp, founder-x, founder-telegram, campus-qr or other-consented), `starters, firstWins, priceConversations, bookings, paid, delivered, d1Observed, d1Returned, d7Observed, d7Returned` (unique people *within that cohort*, counted once at each stage), and `medianUnassistedSeconds` (positive integer or null). Never add rows across overlapping channels and call the sum distinct people. A booking or game top-up is not a paid clinic. Count only cleared payments and completed delivery; each stage is a subset of the stage before it. Unobservable returners are unknown. Run `node tests/founder-review.check.mjs` for synthetic regression checks; its rows are not project analytics.


</details>
