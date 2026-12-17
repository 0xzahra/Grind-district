// Only an aggregate, never a profile lookup. Previews must not read the shared
// database, send credentials, forward user input, or grant rewards.
import { createClient } from '@supabase/supabase-js'
import { publicScores, weekStart, WEEK_MS } from './_leaderboard.js'
import { readStandings, type PublicStandings } from '../src/publicStandings.js'

const SITE = 'https://www.grinddistrict.app'
type PublishedRow = { rank?: unknown; lessons?: unknown; lessons_this_week?: unknown }

/** The older public city feed publishes only three weekly positions. Never
 * infer the number of active learners from them or from the all-time count. */
export function projectStandings(input: unknown, now = Date.now()): PublicStandings | null {
  if (!input || typeof input !== 'object') return null
  const raw = input as Record<string, unknown>
  const w = raw.this_week as { from?: unknown; to?: unknown; top3?: unknown } | undefined
  const start = weekStart(now)
  if (w?.from !== new Date(start).toISOString() || w.to !== new Date(start + WEEK_MS).toISOString()) return null
  const rows = (list: unknown, max: number, key: 'lessons' | 'lessons_this_week') => {
    if (!Array.isArray(list) || list.length > max || !list.every((row: PublishedRow, i) => row?.rank === i + 1)) return null
    return list.map((row: PublishedRow) => row[key])
  }
  const week = rows(w.top3, 3, 'lessons_this_week')
  const graduates = rows(raw.graduates, 10, 'lessons')
  const climbing = rows(raw.all_time, 10, 'lessons')
  if (!week || !graduates || !climbing || graduates.some(n => n !== raw.lessons_on_the_path)) return null
  return readStandings({
    source: 'live-public', weekStart: start, weekEnd: start + WEEK_MS,
    learners: raw.learners, total: raw.lessons_on_the_path, week,
    allTime: [...graduates, ...climbing].slice(0, 10),
  })
}

async function published(): Promise<PublicStandings | null> {
  // The current production build has only the read-only public MCP scoreboard.
  // Its public names are discarded on the server, not hidden with CSS.
  const opts = { redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(12_000) } as const
  const r = await fetch(SITE + '/mcp', {
    ...opts, method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'lessons_leaderboard', arguments: {} } }),
  })
  const reply = r.ok ? await r.json() : null
  const result = reply?.id === 1 && !reply.error ? reply.result : null
  const first = result?.content?.[0]
  if (result && !result.isError && first?.type === 'text' && typeof first.text === 'string') {
    return projectStandings(JSON.parse(first.text))
  }
  // Once the restricted MCP release replaces that tool, read the anonymous
  // public route directly. Never proxy a visitor's URL, headers or cookies.
  const current = await fetch(SITE + '/api/track?op=leaderboard', opts)
  if (!current.ok) return null
  const scores = readStandings(await current.json())
  return scores?.weekStart === weekStart(Date.now()) ? { ...scores, source: 'live-public' } : null
}

let pending: Promise<PublicStandings | null> | undefined
export async function getStandings(): Promise<PublicStandings | null> {
  if (process.env.VERCEL_ENV === 'preview') {
    if (!pending) pending = published().finally(() => { pending = undefined })
    return pending
  }
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return readStandings(await publicScores(createClient(url, key, { auth: { persistSession: false } })))
}
