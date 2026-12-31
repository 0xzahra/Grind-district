// Server-only eligibility reference. The caller supplies a verified player ID
// and server clock, never a browser Save, price, reward or clock.
import { createHash } from 'node:crypto'
import { EVENT_WEEK } from '../../src/events.ts'

const HOUR = 3_600_000
const LAGOS_OFFSET = HOUR
export class EventEligibilityError extends Error {
  code: 'invalid_event' | 'invalid_player' | 'event_closed'
  constructor(code: EventEligibilityError['code']) { super(code); this.code = code }
}

/** Lagos programme time is explicit, independent of the server's local timezone.
 * The existing client uses local time; a future cutover must display the server's
 * schedule and use authenticated identity before invoking this verifier.
 */
export function planScheduledEvent(player: string, eventId: string, serverNow: number) {
  if (typeof player !== 'string' || !/^[a-zA-Z0-9:_-]{1,100}$/.test(player))
    throw new EventEligibilityError('invalid_player')
  const match = typeof eventId === 'string' && /^(\d{4})-(\d{2})-(\d{2})-(AMA|Spaces talk|Demo day|Panel|Workshop)$/.exec(eventId)
  if (!match || !Number.isSafeInteger(serverNow)) throw new EventEligibilityError('invalid_event')
  const [,yy,mm,dd,kind] = match
  const year=Number(yy), month=Number(mm), day=Number(dd)
  if (year < 2000 || year > 2100) throw new EventEligibilityError('invalid_event')
  const midnight = Date.UTC(year,month-1,day)
  const date = new Date(midnight)
  if (date.getUTCFullYear()!==year || date.getUTCMonth()!==month-1 || date.getUTCDate()!==day)
    throw new EventEligibilityError('invalid_event')
  const event = EVENT_WEEK[date.getUTCDay()]?.find(e=>e.kind===kind)
  if (!event) throw new EventEligibilityError('invalid_event')
  const startsAt = midnight + event.hour*HOUR - LAGOS_OFFSET
  const opensAt = startsAt - 2*HOUR, closesAt = startsAt + HOUR
  if (serverNow < opensAt || serverNow > closesAt) throw new EventEligibilityError('event_closed')
  const digest = createHash('sha256').update(JSON.stringify(['scheduled-event-v1',player,eventId])).digest('hex')
  return {
    proofId: 'scheduled-event:v1:' + digest,
    player, eventId, kind: 'event' as const,
    amountCents: event.xp * 100, reputation: event.rep,
    title: event.title, startsAt, opensAt, closesAt,
  }
}
