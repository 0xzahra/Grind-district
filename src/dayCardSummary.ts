// Export eligibility is intentionally narrower than the private diary. Never pass
// free-form activity labels/details, handles, balances or transactions to the canvas.
import { localDayKey, recapRows, type snapshot } from './dayRecap.ts'
import { makeDaybook } from './daybookModel.ts'
import { isWalletActivity, type Activity } from './logic.ts'

export function cardRows(data: ReturnType<typeof snapshot>, activities: readonly Activity[], includeCounts: boolean, now: number): string[] {
  const day = localDayKey(now)
  const today = activities.filter(a => Number.isFinite(a.at) && a.at <= now && localDayKey(a.at) === day)
  const safe = today.filter(a => !isWalletActivity(a))
  const base = makeDaybook([{ day, ms: data.today, lessons: data.lessons, counts: data.counts }], today, now)[0]!
  const rows = recapRows(data, false)
  const extra: string[] = []
  const quantity = (n: number, singular: string, plural = singular + 's') => n + ' ' + (n === 1 ? singular : plural)
  // Seed a lesson summary if this save predates the recap recorder. Never repeat an event already counted.
  if (base.lessonCount && !data.counts.lesson) rows.unshift(quantity(base.lessonCount, 'lesson completed', 'lessons completed'), ...base.lessons.slice(0, 2).map(title => '✓ ' + title))
  if (!data.counts.risk && !data.counts.defi) {
    const trades = safe.filter(a => a.kind === 'trade').length
    if (trades) extra.push('Trading practice ×' + trades)
  }
  const visits = safe.filter(a => a.kind === 'social' && /^Visited\b/i.test(a.label)).length
  const workshops = safe.filter(a => a.kind === 'skill' && /^Joined workshop:/i.test(a.label)).length
  const work = safe.filter(a => a.kind === 'gig').length
  if (visits) extra.push(quantity(visits, 'city visit'))
  if (workshops) extra.push(quantity(workshops, 'workshop joined', 'workshops joined'))
  if (work) extra.push(quantity(work, 'work activity', 'work activities'))
  // Give the former Activity card’s highlights space before repetitive practice rows.
  rows.splice(Math.min(rows.length, rows[0]?.includes('completed') ? 1 + rows.slice(1, 3).filter(line => line.startsWith('✓ ')).length : 0), 0, ...extra)
  if (includeCounts) {
    if (base.purchases) rows.push(quantity(base.purchases, 'in-game purchase'))
    if (base.players) rows.push(quantity(base.players, 'player interaction'))
    if (base.agents) rows.push(quantity(base.agents, 'agent interaction'))
  }
  return rows
}
