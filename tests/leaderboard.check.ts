// Lessons leaderboard: saved progress plus server-graded passes, weekly top 3 claim once, names only. In-memory tables.
const { buildBoard, claimBoard, resetBoardCache, rank, weekStart, weekKey, LB_COURSES, LB_REWARDS, FIRST_PAID_WEEK, WEEK_MS } = await import('../api/_leaderboard.ts')
const { CERT_COURSES } = await import('../api/_certCourses.ts')
type Row = Record<string, unknown>
const mon = Date.UTC(2026, 11, 7) - 3600_000 // Mon 7 Dec 2026 00:00 WAT
const wed = mon + 2 * 86_400_000 + 12 * 3600_000
const lastMon = mon - WEEK_MS
const iso = (ms: number) => new Date(ms).toISOString()
const pass = (u: string, name: string, course: string, at: number, score = 4, of = 4): Row => ({ privy_user_id: u, username: name, course_id: course, score, of_total: of, passed_at: iso(at) })
const tables: Record<string, Row[]> = {
  cert_passes: [
    // last week (Mon 30 Nov): ann 3 passes, bob 2, cy 2 (lower score), dee 1, eve 1 later
    pass('a', 'ann', LB_COURSES[0]!, lastMon + 1000), pass('a', 'ann', LB_COURSES[1]!, lastMon + 2000), pass('a', 'ann', LB_COURSES[2]!, lastMon + 3000),
    pass('b', 'bob', LB_COURSES[0]!, lastMon + 1000), pass('b', 'bob', LB_COURSES[1]!, lastMon + 2000),
    pass('c', 'cy', LB_COURSES[0]!, lastMon + 500, 3, 4), pass('c', 'cy', LB_COURSES[1]!, lastMon + 600, 3, 4),
    pass('d', 'dee', LB_COURSES[0]!, lastMon + 100), pass('e', 'eve', LB_COURSES[0]!, lastMon + 9999),
    // a duplicate row for the same course must not count twice
    pass('d', 'dee', LB_COURSES[0]!, lastMon + 200),
    // w1Boss is not on the path
    pass('d', 'dee', 'w1Boss', lastMon + 300),
    // this week
    pass('e', 'eve', LB_COURSES[1]!, mon + 5000),
    // finished everything: zed
    ...LB_COURSES.map((c, i) => pass('z', 'zed', c, lastMon - 86_400_000 * 20 + i * 1000)),
  ],
  player_grants: [],
  // Saved progress: fay passed two lessons this week (logged with times) and one long ago (no log line left);
  // ann's save repeats a course she also passed by exam (must count once); gus has a save but no username.
  players: [
    { privy_user_id: 'f', username: 'fay' }, { privy_user_id: 'a', username: 'ann' },
    { privy_user_id: 'b', username: 'bob' }, { privy_user_id: 'c', username: 'cy' },
    { privy_user_id: 'd', username: 'dee' }, { privy_user_id: 'e', username: 'eve' }, { privy_user_id: 'z', username: 'zed' },
  ],
  player_progress: [
    { privy_user_id: 'f', updated_at: 'NOW', skills: { [LB_COURSES[3]!]: { passed: true }, [LB_COURSES[4]!]: { passed: true }, [LB_COURSES[5]!]: { passed: true }, [LB_COURSES[6]!]: { passed: false } },
      activities: [{ kind: 'skill', label: `Passed ${CERT_COURSES[LB_COURSES[3]!]}`, at: 0 }, { kind: 'skill', label: `Passed ${CERT_COURSES[LB_COURSES[4]!]}`, at: 0 }, { kind: 'money', label: 'Course bonus', at: 0 }] },
    { privy_user_id: 'a', updated_at: 'OLD', skills: { [LB_COURSES[0]!]: { passed: true } }, activities: [] },
    { privy_user_id: 'g', updated_at: 'NOW', skills: { [LB_COURSES[0]!]: { passed: true } }, activities: [] },
  ],
  public_profiles: [{ username: 'ann', name: 'Ann Star', lux: { last: '2026-12-08', streak: 5 } }, { username: 'bob', name: 'Bob', lux: { last: '2026-12-07', streak: 9 } }, { username: 'zed', name: 'Zed' }],
}
const db = { from: (t: string) => {
  const f: Array<[string, unknown]> = []; let inList: [string, unknown[]] | null = null; let lo = 0, hi = 1e9; let upsertRow: Row | null = null
  const run = () => {
    const rows = tables[t] ?? []
    if (upsertRow) {
      const dupe = rows.some((r) => r.privy_user_id === upsertRow!.privy_user_id && r.grant_id === upsertRow!.grant_id)
      if (!dupe) rows.push(upsertRow)
      return { data: dupe ? [] : [upsertRow], error: null }
    }
    const ok = (r: Row, k: string, v: unknown) => typeof v === 'string' && v.startsWith('>=') ? r[k] === 'NOW' : r[k] === v
    return { data: rows.filter((r) => f.every(([k, v]) => ok(r, k, v)) && (!inList || inList[1].includes(r[inList[0]]))).slice(lo, hi + 1), error: null }
  }
  const b: Record<string, unknown> = {
    select: () => b, eq: (k: string, v: unknown) => { f.push([k, v]); return b }, in: (k: string, v: unknown[]) => { inList = [k, v]; return b },
    order: () => b, range: (a: number, z: number) => { lo = a; hi = z; return b }, upsert: (row: Row) => { upsertRow = row; return b },
    gte: (k: string, v: unknown) => { f.push([k, `>=${String(v)}`]); return b }, limit: () => b,
    then: (ok: (v: unknown) => void) => ok(run()),
  }
  return b
} } as never
for (const a of (tables.player_progress![0]!.activities as Array<{ at: number }>)) a.at = mon + 7200_000
let fails = 0
const expect = (name: string, c: boolean) => { if (!c) { fails++; console.error('FAIL - ' + name) } }

expect('weeks start on Monday 00:00 WAT', weekStart(wed) === mon && weekStart(mon) === mon && weekStart(mon - 1) === lastMon)
expect('week key is the Monday date', weekKey(mon) === 'lb:2026-12-07')
expect('first paid week is Mon 30 Nov 2026', FIRST_PAID_WEEK === Date.UTC(2026, 10, 30) - 3600_000)
const all = rank(((tables.cert_passes as Row[]).map((r) => ({ uid: String(r.privy_user_id), username: String(r.username), course: String(r.course_id), score: r.score as number, of: r.of_total as number, at: Date.parse(String(r.passed_at)) }))))
expect('finished-everything player ranks first', all[0]!.username === 'zed' && all[0]!.passed === LB_COURSES.length)
expect('duplicates and w1Boss are not counted', all.find((r) => r.username === 'dee')!.passed === 1)
expect('more lessons beats fewer', all.findIndex((r) => r.username === 'ann') < all.findIndex((r) => r.username === 'bob'))
expect('better scores break a tie', all.findIndex((r) => r.username === 'bob') < all.findIndex((r) => r.username === 'cy'))

const board = (await buildBoard(db, 'b', wed))!
expect('board builds', !!board)
expect('last week top 3 are ann, bob, cy', board.lastWeek.map((r) => r.name).join() === 'Ann Star,Bob,cy')
expect('check-in streak shows just the active count beside a player', board.climbing.find(r => r.user === 'ann')?.streak === 5)
expect('expired streaks and private check-in dates stay out of the board', board.climbing.find(r => r.user === 'bob')?.streak === undefined && !JSON.stringify(board).includes('2026-12-08'))
expect('names fall back to the game ID, never anything else', board.lastWeek[2]!.name === 'cy')
expect('no ids, emails or wallets in the answer', !/privy|did:|@|0x/.test(JSON.stringify(board)))
expect('finished list has zed only', board.finished.length === 1 && board.finished[0]!.name === 'Zed')
expect('saved progress counts: fay is on the board with 3 lessons', board.climbing.some((r) => r.name === 'fay' && r.passed === 3 && r.verified === 0))
expect('a course in both the save and an exam counts once', board.climbing.find((r) => r.name === 'Ann Star')!.passed === 3)
expect('a save with no username stays off the board', board.players === 7)
expect('this week: fay (2 logged passes) leads, eve has 1', board.week.map((r) => `${r.name}:${r.gained}`).join() === 'fay:2,eve:1')
expect('bob (2nd last week) can claim the 2nd prize, not claimed yet', board.claim?.rank === 2 && board.claim.amount === LB_REWARDS[1] && board.claim.claimed === false && board.reward === null)
expect('opening the board pays nothing by itself', (tables.player_grants as Row[]).length === 0)
const c1 = await claimBoard(db, 'b', wed)
expect('claim pays bob once, fresh', c1.ok && c1.fresh === true && c1.amount === LB_REWARDS[1] && (tables.player_grants as Row[]).length === 1)
const c2 = await claimBoard(db, 'b', wed)
expect('a second claim pays nothing more (idempotent)', c2.ok && c2.fresh === false && (tables.player_grants as Row[]).length === 1)
const after = (await buildBoard(db, 'b', wed))!
expect('the board shows the prize as claimed', after.claim?.claimed === true)
const nope = await claimBoard(db, 'e', wed)
expect('a player outside the top 3 cannot claim', !nope.ok && nope.status === 403 && (tables.player_grants as Row[]).length === 1)
resetBoardCache()
const pre = await claimBoard(db, 'a', FIRST_PAID_WEEK + 3 * 86_400_000)
expect('nothing pays before the first paid week has ended', !pre.ok && pre.status === 409)
resetBoardCache()
const preBoard = (await buildBoard(db, 'a', FIRST_PAID_WEEK + 3 * 86_400_000))!
expect('no winners shown before the first paid week', preBoard.claim === null && preBoard.lastWeek.length === 0)
expect('me is flagged on my own rows only', board.finished.filter((r) => r.me).length === 0 && board.climbing.filter((r) => r.me).length === 1 && board.climbing.find((r) => r.me)!.name === 'Bob' && board.lastWeek.filter((r) => r.me).length === 1 && board.week.filter((r) => r.me).length === 0)
// No names, claims, profile links or identifiers in the guest response. This
// path must stay independent of both the profile lookup and the grant table.
const { publicScores } = await import('../api/_leaderboard.ts')
const { readStandings } = await import('../src/publicStandings.ts')
const { projectStandings } = await import('../api/_publicStandings.ts')
const { default: track } = await import('../api/track.ts')
resetBoardCache()
const touched: string[] = []
const readonly = { from(t: string) {
  touched.push(t)
  return (db as { from(k: string): unknown }).from(t)
} } as never
const publicBoard = (await publicScores(readonly, wed))!
expect('public view has numerical scores, never member details',
  JSON.stringify(publicBoard) === JSON.stringify({ source: 'city', weekStart: mon, weekEnd: mon + WEEK_MS, total: LB_COURSES.length, learners: 7, week: [2, 1], allTime: [LB_COURSES.length, 3, 3, 2, 2, 2, 1] }))
expect('read-only ranking does not read profiles or grants', touched.length > 0 && touched.every(t => ['cert_passes', 'players', 'player_progress'].includes(t)))
expect('missing rankings cannot appear as an empty week', readStandings({ ...publicBoard, week: null }) === null)
expect('impossible scores rejected', readStandings({ ...publicBoard, week: [LB_COURSES.length + 1] }) === null)
expect('malformed order rejected', readStandings({ ...publicBoard, week: [2, 3] }) === null)
expect('true empty week allowed', readStandings({ ...publicBoard, week: [] })?.week.length === 0)
expect('true empty board allowed', readStandings({ ...publicBoard, learners: 0, allTime: [], week: [] })?.learners === 0)
expect('empty all-time data cannot erase recorded learners', readStandings({ ...publicBoard, allTime: [] }) === null)
const activeStart = weekStart(Date.now())
const fixture = {
  lessons_on_the_path: LB_COURSES.length, learners: 3,
  this_week: { from: iso(activeStart), to: iso(activeStart + WEEK_MS),
    top3: [{ rank: 1, name: 'Private Name', user: 'private', lessons_this_week: 3, me: true }] },
  graduates: [{ rank: 1, name: 'Private Grad', lessons: LB_COURSES.length }],
  all_time: [{ rank: 1, name: 'Private Name', lessons: 4 }, { rank: 2, name: 'Another Name', lessons: 2 }],
  claim: { claimed: false }, reward: { amount: 99999 },
}
const expected = { source: 'live-public', weekStart: activeStart, weekEnd: activeStart + WEEK_MS, total: LB_COURSES.length, learners: 3, week: [3], allTime: [LB_COURSES.length, 4, 2] }
expect('preview projection strips all name and reward fields', JSON.stringify(projectStandings(fixture)) === JSON.stringify(expected))
expect('wrong reporting week rejected', projectStandings(fixture, activeStart + WEEK_MS) === null)
expect('no manufactured podium when source omits first place', !projectStandings({ ...fixture, this_week: { ...fixture.this_week, top3: [{ rank: 2, lessons_this_week: 5 }] } }))
const oldEnv = process.env.VERCEL_ENV
const oldFetch = globalThis.fetch
try {
  process.env.VERCEL_ENV = 'preview'
  let calls = 0, unavailable = false
  globalThis.fetch = async (url, init) => {
    calls++
    expect('fixed public source without credential forwarding',
      String(url) === 'https://www.grinddistrict.app/mcp' && init?.credentials === 'omit' && init?.redirect === 'error'
      && !new Headers(init?.headers).has('authorization') && !JSON.stringify(init).includes('untrusted-cookie'))
    const rpc = JSON.parse(String(init?.body))
    expect('only the read-only tool can run', rpc.method === 'tools/call' && rpc.params.name === 'lessons_leaderboard' && Object.keys(rpc.params.arguments).length === 0)
    if (unavailable) throw new Error('offline')
    return Response.json({ jsonrpc: '2.0', id: 1, result: { content: [{ type: 'text', text: JSON.stringify(fixture) }] } })
  }
  const request = async (method: string) => {
    let status = 0, value: unknown
    const req = { method, query: { op: 'leaderboard', username: 'private', target: 'untrusted-cookie' },
      headers: { authorization: 'untrusted-cookie' }, body: { events: [], amount: 99999, userId: 'private' } }
    await track(req, { status(code: number) { status = code; return { json(body: unknown) { value = body } } } })
    return { status, value }
  }
  expect('public route rejects POST even with a body', (await request('POST')).status === 405 && calls === 0)
  const scores = await request('GET')
  expect('public GET filters the source before responding', scores.status === 200 && JSON.stringify(scores.value) === JSON.stringify(expected))
  unavailable = true
  expect('offline is a 503, not a board full of zeros', (await request('GET')).status === 503)
} finally {
  globalThis.fetch = oldFetch
  if (oldEnv === undefined) delete process.env.VERCEL_ENV
  else process.env.VERCEL_ENV = oldEnv
}
resetBoardCache()
const broken = { from(t: string) {
  if (t !== 'players') return (db as { from(k: string): unknown }).from(t)
  return { select: () => ({ limit: () => Promise.resolve({ error: 'unavailable', data: null }) }) }
} } as never
expect('partial database failures never yield made-up results', await publicScores(broken, wed) === null)
resetBoardCache()
const rejected = await claimBoard(db, '', wed)
expect('an empty caller cannot claim a weekly prize', !rejected.ok && rejected.status === 403 && (tables.player_grants as Row[]).length === 1)

// The old and new titles describe one course; keep its earliest dated skill completion in weekly standings.
const { loadSavedPasses } = await import('../api/_leaderboard.ts')
tables.players.push({ privy_user_id: 'historic', username: 'historic' })
tables.player_progress.push({
  privy_user_id: 'historic', updated_at: 'NOW', skills: { trilemma: { passed: true } },
  activities: [
    { kind: 'money', label: 'Passed The trilemma tightrope', at: mon + 500 },
    { kind: 'skill', label: 'Passed The trilemma tightrope', at: mon + 1000 },
    { kind: 'skill', label: 'Passed Blockchain trilemma', at: mon + 1200 },
  ],
})
const historic = (await loadSavedPasses(db, mon, wed)).filter((r) => r.uid === 'historic')
expect('renamed trilemma counts once at the old recorded time', historic.length === 1 && historic[0]?.course === 'trilemma' && historic[0].at === mon + 1000)

// Historical exam rows must not create a clickable profile for an absent account.
tables.cert_passes.push(pass('deleted', 'abi', LB_COURSES[0]!, mon + 700))
tables.cert_passes.push(pass('renamed', 'old_handle', LB_COURSES[0]!, mon + 900))
tables.players.push({ privy_user_id: 'renamed', username: 'new_handle' })
// An old handle being reused by a different account does not transfer the former owner's pass.
tables.players.push({ privy_user_id: 'reused', username: 'old_handle' })
resetBoardCache()
const cleanBoard = (await buildBoard(db, 'renamed', wed))!
const shown = [...cleanBoard.climbing, ...cleanBoard.finished, ...cleanBoard.week, ...cleanBoard.lastWeek]
expect('deleted/absent player historical pass is excluded', !shown.some(r=>r.user==='abi'))
expect('renamed player keeps one verified completion under the current handle', cleanBoard.climbing.some(r=>r.user==='new_handle'&&r.passed===1&&r.verified===1))
expect('reused old handle does not inherit historical pass', !shown.some(r=>r.user==='old_handle'))
expect('actual pass rows remain intact', tables.cert_passes.some(r=>r.username==='abi'&&r.privy_user_id==='deleted'))
expect('guest standings count only current accounts with passed lessons', (await publicScores(db, wed))!.learners===9)

if (fails) { console.error(`${fails} leaderboard check(s) failed`); process.exit(1) }
console.log('ok - leaderboard: public score projection, no identity leaks, offline states, private weekly claim once')
process.exit(0)
