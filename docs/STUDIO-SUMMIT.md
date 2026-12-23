# Grind District Summit (Studio preview)
- Basecamp 2026 is the arrival/sharing inspiration, not a conferencing backend.
- The premium conference shell is 22×14 m with upgraded scale; interior 52×64 m, 8.4 m tall, 28 raked rows, 1,008 rendered seats with four aisles. Device-adaptive NPC crowd budget remains separate.
- Existing conference talks, house talk, event rewards, practice interview and spaces remain intact.
- Optional organizer approval, drafts, publishing, share links, consented free RSVP, cancellation, ticket and check-in are wired to the authenticated profile route. SQL locks the event row to avoid overselling; one ticket per account, maximum 1,000.
- Staging SQL and PGlite test are in tools/summit-staging, not an automatic production migration. Guest remains welcome to explore the venue. Server returns a clear unavailable state unless preview, staging switch, and exact isolated Supabase URL match.
- Only approved HTTPS stream hostnames are accepted. No real event, public attendee roster, paid video provider, invented attendance or concurrent scale claim. Verify real organizer and attendee sessions; test under load and on physical phones before opening registration. 1,000 rendered seats and 1,000-ticket limit are not evidence of 1,000 simultaneous streams.
