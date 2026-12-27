import { SKILL_META, type SkillId } from './logic.ts'
import { readStudyRhythm, studyYears, type StudySummary } from './studyRhythm.ts'
import { localDayKey, practiceNames, readWrappedDays, timeLabel, type DayRecapRecord } from './dayRecap.ts'

export type WrappedYearData = {
  year: number
  coverage: 'partial'
  /** Latest calendar date included, not a promise that records exist through that date. */
  through: string
  yearInProgress: boolean
  lessons: number
  hours: number | null
  /** Recorded Playground practice actions, not every city action. */
  activities: number
  metrics: readonly { label: string; value: string; detail?: string }[]
  highlights: readonly { month: number; title: string; detail?: string }[]
  /** Years the player can switch to: recorded years plus the current year and the default year. */
  years: readonly number[]
  rhythm?: StudySummary
}
/** Kept for older imports. */
export type Wrapped2026Data = WrappedYearData

type PracticeKey = keyof typeof practiceNames
type SafeDay = { ms: number; lessons: Set<SkillId>; practice: Partial<Record<PracticeKey, number>> }
const practiceKeys = Object.keys(practiceNames) as PracticeKey[]
// Discard corrupt counts that would make a year's total overflow a safe integer.
const MAX_COUNT = Math.floor(Number.MAX_SAFE_INTEGER / (366 * practiceKeys.length))
const count = (n: unknown): number =>
  typeof n === 'number' && Number.isSafeInteger(n) && n > 0 && n <= MAX_COUNT ? n : 0
const isDayKey = (s: unknown): s is string => {
  if (typeof s !== 'string' || !/^\d{4}-[0-9]{2}-[0-9]{2}$/.test(s)) return false
  const date = new Date(s + 'T00:00:00.000Z')
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === s
}
const quantity = (n: number, noun: string) => `${n} ${noun}${n === 1 ? '' : 's'}`

/** Calendar years that have at least one dated day of recorded activity, oldest first. */
export function wrappedYearsWithData(records: readonly DayRecapRecord[], now = Date.now()): number[] {
  const today = localDayKey(now)
  const years = new Set<number>()
  for (const entry of records) {
    if (!entry || !isDayKey(entry.day) || entry.day > today) continue
    const active = (Number.isFinite(entry.ms) && entry.ms > 0)
      || (Array.isArray(entry.lessons) && entry.lessons.some(id => typeof id === 'string' && Object.hasOwn(SKILL_META, id)))
      || practiceKeys.some(key => count(entry.counts?.[key]) > 0)
    if (active) years.add(Number(entry.day.slice(0, 4)))
  }
  return [...years].sort((a, b) => a - b)
}

/**
 * The Wrapped year for today, from the live calendar.
 * February to December: the current year, still in progress.
 * January: the year that just ended, if it has recorded activity (that is the Wrapped people look back on),
 * otherwise the new current year.
 */
export function defaultWrappedYear(records: readonly DayRecapRecord[], now = Date.now()): number {
  const date = new Date(now)
  const current = date.getFullYear()
  if (date.getMonth() === 0 && wrappedYearsWithData(records, now).includes(current - 1)) return current - 1
  return current
}

export function wrappedYearChoices(records: readonly DayRecapRecord[], now = Date.now()): number[] {
  const current = new Date(now).getFullYear()
  return [...new Set([...wrappedYearsWithData(records, now), current, defaultWrappedYear(records, now)])]
    .filter(year => year <= current).sort((a, b) => b - a)
}

/** Only committed, dated records owned by the current browser/account slot are eligible. */
export function summarizeWrappedYear(records: readonly DayRecapRecord[], now = Date.now(), year?: number): WrappedYearData {
  const today = localDayKey(now)
  const chosen = Number.isInteger(year) ? year! : defaultWrappedYear(records, now)
  const START = `${chosen}-01-01`
  const END = `${chosen + 1}-01-01`
  const LAST = `${chosen}-12-31`
  const through = today < START ? `${chosen}-01-01` : today < END ? today : LAST
  const days = new Map<string, SafeDay>()
  for (const entry of records) {
    if (!entry || !isDayKey(entry.day) || entry.day < START || entry.day > through || entry.day >= END) continue
    const day: SafeDay = days.get(entry.day) ?? { ms: 0, lessons: new Set<SkillId>(), practice: {} }
    // Days are owner-slot aggregates, not individual events; don't add a duplicated row.
    if (Number.isSafeInteger(entry.ms) && entry.ms >= 0 && entry.ms <= 90_000_000) {
      day.ms = Math.max(day.ms, entry.ms)
    }
    for (const id of Array.isArray(entry.lessons) ? entry.lessons : []) {
      if (typeof id === 'string' && Object.hasOwn(SKILL_META, id)) day.lessons.add(id)
    }
    for (const key of practiceKeys) {
      const n = count(entry.counts?.[key])
      if (n) day.practice[key] = Math.max(day.practice[key] ?? 0, n)
    }
    days.set(entry.day, day)
  }

  let activeDays = 0, ms = 0, activities = 0
  const unique = new Set<SkillId>()
  const totals: Partial<Record<PracticeKey, number>> = {}
  const months = new Map<number, { courses: SkillId[]; practice: number; ms: number }>()
  for (const [date, day] of [...days].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)) {
    const n = practiceKeys.reduce((sum, key) => sum + (day.practice[key] ?? 0), 0)
    if (!(day.ms || n || day.lessons.size)) continue
    activeDays++
    const month = Number(date.slice(5, 7))
    const summary = months.get(month) ?? { courses: [], practice: 0, ms: 0 }
    summary.practice += n
    summary.ms += day.ms
    for (const id of day.lessons) {
      if (unique.has(id)) continue
      unique.add(id)
      summary.courses.push(id)
    }
    for (const key of practiceKeys) {
      if (day.practice[key]) totals[key] = (totals[key] ?? 0) + day.practice[key]!
    }
    activities += n
    ms += day.ms
    months.set(month, summary)
  }
  const favorite = [...practiceKeys].sort((a, b) => (totals[b] ?? 0) - (totals[a] ?? 0))[0]
  const favoriteCount = favorite ? totals[favorite] : undefined
  const tied = favoriteCount && practiceKeys.filter(key => totals[key] === favoriteCount).length > 1
  const metrics: WrappedYearData['metrics'] = [
    ...(activeDays ? [{ label: 'Active days recorded', value: String(activeDays), detail: 'Days with tracked time, a lesson pass, or practice' }] : []),
    ...(favorite && favoriteCount && !tied ? [{ label: 'Most-practised lab', value: practiceNames[favorite], detail: quantity(favoriteCount, 'recorded action') }] : []),
  ]
  const highlights: WrappedYearData['highlights'] = [...months].flatMap<WrappedYearData['highlights'][number]>(([month, summary]) => {
    if (summary.courses.length) return [{
      month, title: quantity(summary.courses.length, 'lesson') + ' completed',
      detail: summary.courses.slice(0, 2).map(id => SKILL_META[id].title).join(' · '),
    }]
    if (summary.practice) return [{ month, title: quantity(summary.practice, 'recorded practice action') }]
    if (summary.ms) return [{ month, title: timeLabel(summary.ms) + ' of active time recorded' }]
    return []
  })
  return {
    year: chosen, coverage: 'partial', through, yearInProgress: today >= START && today < END,
    lessons: unique.size, hours: ms ? ms / 3_600_000 : null, activities, metrics, highlights,
    years: wrappedYearChoices(records, now),
  }
}

/** The original 2026 summary, kept for older callers and checks. */
export function summarizeWrapped2026(records: readonly DayRecapRecord[], now = Date.now()): WrappedYearData {
  return summarizeWrappedYear(records, now, 2026)
}

export function readWrapped(now = Date.now(), year?: number): WrappedYearData {
  const records=readWrappedDays(now), current=new Date(now).getFullYear(), rhythmicYears=studyYears().filter(y=>y<=current)
  const chosen=year??(new Date(now).getMonth()===0&&rhythmicYears.includes(current-1)?current-1:defaultWrappedYear(records,now))
  const data=summarizeWrappedYear(records,now,chosen),rhythm=readStudyRhythm(now,chosen)
  return {...data,years:[...new Set([...data.years,...rhythmicYears])].sort((a,b)=>b-a),...(rhythm.ms||rhythm.sessions?{rhythm}:{})}
}

export function readWrapped2026(now = Date.now()): WrappedYearData {
  return readWrapped(now,2026)
}

/** Label for the Profile button, e.g. "2026 Wrapped". */
export function wrappedButtonLabel(now = Date.now()): string {
  try { return readWrapped(now).year + ' Wrapped' } catch { return new Date(now).getFullYear() + ' Wrapped' }
}
