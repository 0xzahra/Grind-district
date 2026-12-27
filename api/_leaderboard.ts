// Lessons leaderboard. Every signed-in player is on it: lessons passed come from the player's saved progress
// (player_progress) together with the certificate exams graded on the server (cert_passes, marked verified), so
// players from before the board and everyone who joins later show up without doing anything.
// Underscore = not a Vercel function (served by api/profile.ts op=lb and op=lb-claim).
// The weekly top 3 claim in-game cash with a Claim key; `player_grants` holds one row per player and week, so a
// prize can only be claimed once however many times the key is pressed.
import type { SupabaseClient } from '@supabase/supabase-js'
import { CERT_COURSES } from './_certCourses.js'
import { courseTitles } from '../src/courseTitleHistory.js'

const WAT = 3600_000
const DAY = 86_400_000
export const WEEK_MS = 7 * DAY
/** In-game cash (practice dollars) for 1st, 2nd, 3rd. Never real money or tokens. */
export const LB_REWARDS = [5000, 3000, 2000] as const
/** Weeks start Monday 00:00 WAT. The first week that pays is the one starting Mon 30 Nov 2026. */
export const FIRST_PAID_WEEK = Date.UTC(2026, 10, 30) - WAT
/** Lessons on the path (the old World 1 sorting practice is not on it). */
export const LB_COURSES = Object.keys(CERT_COURSES).filter((c) => c !== 'w1Boss' && c !== 'marketing')
/** "Passed <title>" in a save's activity log, back to the course id. */
const BY_TITLE = new Map<string, string>(LB_COURSES.flatMap((c) => courseTitles(c, CERT_COURSES[c]!).map((title) => [`Passed ${title}`, c] as const)))

export function weekStart(now: number): number {
  const d = new Date(now + WAT)
  const dow = (d.getUTCDay() + 6) % 7
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - dow * DAY - WAT
}
/** Grant id for a week: `lb:` plus the Monday's date (fits the 40 character limit). */
export const weekKey = (start: number): string => `lb:${new Date(start + WAT).toISOString().slice(0, 10)}`

/** One course passed by one player. `at` 0 = passed, time not known (an older save); verified = exam graded here. */
export type Pass = { uid: string; username: string; course: string; score: number | null; of: number | null; at: number; verified?: boolean }
export type Row = { uid: string; username: string; passed: number; verified: number; pct: number; last: number }

/** Most lessons first, then more exam-verified ones, then the best exam scores, then whoever got there earlier. */
export function rank(passes: Pass[], from = 0, to = Infinity): Row[] {
  const by = new Map<string, { username: string; courses: Map<string, Pass>; last: number }>()
  for (const p of passes) {
    if (p.at < from || p.at >= to || !LB_COURSES.includes(p.course)) continue
    const e = by.get(p.uid) ?? { username: p.username, courses: new Map<string, Pass>(), last: 0 }
    const had = e.courses.get(p.course)
    // One course counts once; a verified pass replaces a saved one, and the earlier time is kept.
    if (!had || (p.verified && !had.verified)) e.courses.set(p.course, had && had.at && (!p.at || had.at < p.at) ? { ...p, at: had.at } : p)
    if (p.username && !e.username) e.username = p.username
    by.set(p.uid, e)
  }
  return [...by].map(([uid, e]) => {
    const list = [...e.courses.values()]
    const scored = list.filter((x) => x.score != null && x.of)
    const last = Math.max(0, ...list.map((x) => x.at))
    return { uid, username: e.username, passed: list.length, verified: list.filter((x) => x.verified).length, pct: scored.length ? scored.reduce((s, x) => s + Math.min(1, x.score! / x.of!), 0) / scored.length : 0, last }
  }).sort((a, b) => b.passed - a.passed || b.verified - a.verified || b.pct - a.pct || (a.last || Infinity) - (b.last || Infinity) || (a.uid < b.uid ? -1 : 1))
}

/** Exam passes graded on the server. */
export async function loadPasses(db: SupabaseClient): Promise<Pass[] | null> {
  const out: Pass[] = []
  for (let from = 0; from < 20_000; from += 1000) {
    const r = await db.from('cert_passes').select('privy_user_id,username,course_id,score,of_total,passed_at').order('passed_at', { ascending: true }).range(from, from + 999)
    if (r.error) return null
    for (const x of (r.data ?? []) as Array<{ privy_user_id: string; username: string; course_id: string; score: number | null; of_total: number | null; passed_at: string }>) {
      out.push({ uid: x.privy_user_id, username: x.username, course: x.course_id, score: x.score, of: x.of_total, at: Date.parse(x.passed_at), verified: true })
    }
    if ((r.data?.length ?? 0) < 1000) break
  }
  return out
}

/** Lessons passed in every player's saved progress, timed from the save's activity log when it still holds the
 *  "Passed …" line (saves updated since `since`), otherwise counted without a time. Read only: no save is changed. */
async function loadSavedStandings(db: SupabaseClient, since: number, now = Date.now()): Promise<{ passes: Pass[]; names: Map<string, string> }> {
  const [players, all, recent] = await Promise.all([
    db.from('players').select('privy_user_id, username').limit(20000),
    db.from('player_progress').select('privy_user_id, skills:save->skills').limit(20000),
    db.from('player_progress').select('privy_user_id, activities:save->activities').gte('updated_at', new Date(since).toISOString()).limit(20000),
  ])
  if (players.error || all.error || recent.error || !players.data || !all.data || !recent.data) {
    throw new Error('Incomplete saved standings')
  }
  const names = new Map<string, string>()
  for (const p of (players.data ?? []) as Array<{ privy_user_id?: string; username?: string | null }>) if (p.privy_user_id && p.username) names.set(p.privy_user_id, String(p.username).toLowerCase())
  const timed = new Map<string, Map<string, number>>()
  for (const row of (recent.data ?? []) as Array<{ privy_user_id?: string; activities?: Array<{ at?: number; kind?: string; label?: string }> | null }>) {
    if (!row.privy_user_id || !Array.isArray(row.activities)) continue
    const m = new Map<string, number>()
    for (const a of row.activities) {
      const course = a?.kind === 'skill' ? BY_TITLE.get(String(a.label ?? '')) : undefined
      const at = Number(a?.at)
      if (course && Number.isFinite(at) && at > 0 && at <= now + 60_000) m.set(course, Math.min(m.get(course) ?? Infinity, at))
    }
    timed.set(row.privy_user_id, m)
  }
  const out: Pass[] = []
  for (const row of (all.data ?? []) as Array<{ privy_user_id?: string; skills?: Record<string, { passed?: boolean } | null> | null }>) {
    const uid = row.privy_user_id, username = uid ? names.get(uid) : undefined
    if (!uid || !username || !row.skills || typeof row.skills !== 'object') continue
    const when = timed.get(uid)
    for (const [course, s] of Object.entries(row.skills)) {
      if (s?.passed !== true || !LB_COURSES.includes(course)) continue
      out.push({ uid, username, course, score: null, of: null, at: when?.get(course) ?? 0 })
    }
  }
  return { passes: out, names }
}

export async function loadSavedPasses(db: SupabaseClient, since: number, now = Date.now()): Promise<Pass[]> {
  return (await loadSavedStandings(db, since, now)).passes
}

/** Verified passes are historical records, not a current account directory.
 * Keep the UID's earned results but use its current public handle. Do not show
 * deleted/absent accounts or reattach an old handle to a different account. */
export function currentExamPasses(exam: Pass[], names: ReadonlyMap<string, string>): Pass[] {
  return exam.flatMap(p => {
    const username = names.get(p.uid)
    return username ? [{ ...p, username }] : []
  })
}

/** `user` is the public username (the one on /cv pages), so a row can open that player's profile. */
export type Entry = { rank: number; name: string; user: string; passed: number; streak?: number; verified?: number; me?: boolean }
export type Win = { rank: number; name: string; user: string; gained: number; streak?: number; me?: boolean }
export type Board = {
  total: number
  players: number
  weekStart: number
  weekEnd: number
  rewards: readonly number[]
  firstPayout: number
  /** Graduates: every lesson on the path passed. */
  finished: Entry[]
  climbing: Entry[]
  me: { rank: number; passed: number; finished: boolean } | null
  /** The caller's own week: lessons passed since Monday and their place in this week's race (0 = none yet). */
  weekMe?: { rank: number; gained: number } | null
  week: Win[]
  lastWeek: Win[]
  /** Set when the caller was in last week's top 3: what they can claim, and whether they already did. */
  claim: { rank: number; amount: number; period: string; claimed: boolean } | null
  /** Kept for older clients: always null now that prizes are claimed with the Claim key. */
  reward: null
}

let cache: { at: number; passes: Pass[] } | null = null
const CACHE_MS = 45_000

async function allPasses(db: SupabaseClient, now: number): Promise<Pass[] | null> {
  if (cache && now - cache.at < CACHE_MS && now >= cache.at) return cache.passes
  const exam = await loadPasses(db)
  if (!exam) return null
  const saved = await loadSavedStandings(db, weekStart(now) - WEEK_MS, now).catch(() => null)
  if (!saved) return null
  const passes = [...currentExamPasses(exam, saved.names), ...saved.passes]
  cache = { at: now, passes }
  return passes
}

/** Ranked numbers only. No profile, reward or grant queries on this path. */
export async function publicScores(db: SupabaseClient, now = Date.now()) {
  const passes = await allPasses(db, now)
  if (!passes) return null
  const start = weekStart(now)
  const all = rank(passes)
  return {
    source: 'city' as const, weekStart: start, weekEnd: start + WEEK_MS,
    total: LB_COURSES.length, learners: all.length,
    week: rank(passes, start, start + WEEK_MS).slice(0, 3).map(r => r.passed),
    allTime: all.slice(0, 10).map(r => r.passed),
  }
}

/** Test hook: forget the cached passes. */
export function resetBoardCache(): void { cache = null }

/** Share only a current daily check-in count, never the player's dates or history. */
export function currentCheckInStreak(lux: unknown, now: number): number | undefined {
  if (!lux || typeof lux !== 'object') return
  const { last, streak } = lux as { last?: unknown; streak?: unknown }
  if (typeof last !== 'string' || typeof streak !== 'number' || !Number.isInteger(streak) || streak < 1 || streak > 10_000) return
  // Keep yesterday's streak alive until the player gets their chance to check in today.
  const today = new Date(now + WAT).toISOString().slice(0, 10)
  const yesterday = new Date(now + WAT - DAY).toISOString().slice(0, 10)
  return last === today || last === yesterday ? streak : undefined
}

/** Build the board for a caller. Display names are the in-game public names only: no email, wallet or real name. */
export async function buildBoard(db: SupabaseClient, callerId: string, now = Date.now()): Promise<Board | null> {
  const passes = await allPasses(db, now)
  if (!passes) return null
  const total = LB_COURSES.length
  const all = rank(passes)
  const ws = weekStart(now), lastStart = ws - WEEK_MS
  const wk = rank(passes, Math.max(1, ws), ws + WEEK_MS), last = lastStart >= FIRST_PAID_WEEK ? rank(passes, Math.max(1, lastStart), ws).slice(0, 3) : []
  const shown = new Set<string>()
  const finishedRows = all.filter((r) => r.passed >= total).slice(0, 25)
  const climbRows = all.filter((r) => r.passed < total).slice(0, 25)
  for (const r of [...finishedRows, ...climbRows, ...wk.slice(0, 3), ...last]) shown.add(r.username)
  const names = new Map<string, string>()
  const streaks = new Map<string, number>()
  if (shown.size) {
    const pp = await db.from('public_profiles').select('username,name,lux:look->lux').in('username', [...shown])
    for (const r of (pp.data ?? []) as Array<{ username: string; name: string | null; lux?: unknown }>) {
      names.set(r.username, String(r.name ?? '').trim().slice(0, 24))
      const count = currentCheckInStreak(r.lux, now)
      if (count !== undefined) streaks.set(r.username, count)
    }
  }
  const nm = (r: Row) => names.get(r.username) || r.username
  const fin = all.filter((x) => x.passed >= total), way = all.filter((x) => x.passed < total)
  const place = (r: Row) => (r.passed >= total ? fin : way).indexOf(r) + 1
  const entry = (r: Row): Entry => ({ rank: place(r), name: nm(r), user: r.username, passed: r.passed, verified: r.verified, streak: streaks.get(r.username), ...(r.uid === callerId ? { me: true } : {}) })
  const wrow = (r: Row, i: number): Win => ({ rank: i + 1, name: nm(r), user: r.username, gained: r.passed, streak: streaks.get(r.username), ...(r.uid === callerId ? { me: true } : {}) })
  const mine = all.find((r) => r.uid === callerId) ?? null
  const wi = wk.findIndex((r) => r.uid === callerId)
  const weekMe = callerId ? { rank: wi + 1, gained: wi >= 0 ? wk[wi]!.passed : 0 } : null
  let claim: Board['claim'] = null
  const won = last.findIndex((r) => r.uid === callerId)
  if (won >= 0) {
    const period = weekKey(lastStart)
    const had = await db.from('player_grants').select('grant_id').eq('privy_user_id', callerId).eq('grant_id', period)
    claim = { rank: won + 1, amount: LB_REWARDS[won]!, period, claimed: (had.data ?? []).length > 0 }
  }
  return {
    total, players: all.length, weekStart: ws, weekEnd: ws + WEEK_MS, rewards: LB_REWARDS, firstPayout: FIRST_PAID_WEEK + WEEK_MS,
    finished: finishedRows.map(entry), climbing: climbRows.map(entry),
    me: mine ? { rank: place(mine), passed: mine.passed, finished: mine.passed >= total } : null, weekMe,
    week: wk.slice(0, 3).map(wrow), lastWeek: last.map(wrow), claim, reward: null,
  }
}

/** Claim last week's prize. Only a top-3 player of last week gets one, and only once: the grant row is unique per
 *  player and week, so a second press (or a second device) finds it already there. fresh = credit it now. */
export async function claimBoard(db: SupabaseClient, callerId: string, now = Date.now()): Promise<{ ok: true; rank: number; amount: number; fresh: boolean; period: string } | { ok: false; status: number; error: string }> {
  const passes = await allPasses(db, now)
  if (!passes) return { ok: false, status: 503, error: 'The board could not load right now.' }
  const ws = weekStart(now), lastStart = ws - WEEK_MS
  if (lastStart < FIRST_PAID_WEEK) return { ok: false, status: 409, error: 'The first prizes are paid after the first full week.' }
  const won = rank(passes, Math.max(1, lastStart), ws).slice(0, 3).findIndex((r) => r.uid === callerId)
  if (won < 0) return { ok: false, status: 403, error: 'Only last week\'s top 3 can claim.' }
  const period = weekKey(lastStart), amount = LB_REWARDS[won]!
  const ins = await db.from('player_grants').upsert({ privy_user_id: callerId, grant_id: period, amount }, { onConflict: 'privy_user_id,grant_id', ignoreDuplicates: true }).select('grant_id')
  if (ins.error) return { ok: false, status: 500, error: 'The claim could not be saved. Try again.' }
  return { ok: true, rank: won + 1, amount, fresh: (ins.data ?? []).length === 1, period }
}
