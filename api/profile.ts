import { summit } from './_summit.js'
import { PrivyClient } from '@privy-io/server-auth'
import { createClient } from '@supabase/supabase-js'
import rewardWallet from './_rewardWallet.js'
import { createHash, randomBytes } from 'node:crypto'
import { issueNearChallenge, nearUserId, verifyNearAuth, type NearAuth } from './_nearAuth.js'
import { certVoucher,certEasTest } from './_certMint.js'
import { startExam, gradeExam, renewPass, consumePaper, tooManyFailedPapers } from './_certExam.js'
import { BUCKET as DM_BUCKET } from './_dmMedia.js'
import { issueCert, ownedCertificates, recordExamPass } from './_certStore.js'
import { bustStatsCache, insertAnalyticsEvent } from './_stats.js'
import { publicFields } from './_publicFields.js'
import { buildBoard, claimBoard } from './_leaderboard.js'

// POST with a Privy Bearer token or a NEP-413 NEAR proof: upsert the caller's public share-card / progress.
// The username comes from the server's players row, never from the client.
type Req = { method?: string; query?: Record<string, string | string[] | undefined>; headers: Record<string, string | undefined>; body?: Record<string, unknown> & { near?: NearAuth } }
type Res = { setHeader(name: string, value: string): void; status(n: number): { json(b: unknown): void } }

export default async function handler(req: Req, res: Res) {
  if (typeof req.query?.op === 'string' && req.query.op.startsWith('cert-')) res.setHeader('Cache-Control', 'private, no-store')
  if (req.query?.op === 'reward-wallet') return rewardWallet(req, res)
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })
  // NEAR sign-in: a one-time challenge to sign, then the signed login is swapped for a game session token.
  if (req.query?.op === 'near-challenge') {
    const c = issueNearChallenge()
    return c ? res.status(200).json({ ...c, recipient: 'grinddistrict.vercel.app' }) : res.status(503).json({ error: 'not configured' })
  }
  if (req.query?.op === 'near-login') {
    const v = await verifyNearAuth(req.body?.near)
    if (!v.ok) return res.status(v.status ?? 401).json({ error: v.error })
    return res.status(200).json({ accountId: v.accountId, userId: nearUserId(v.accountId), session: v.session ?? null })
  }
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return res.status(503).json({ error: 'not configured' })
  let userId: string
  if (req.body?.near) {
    const v = await verifyNearAuth(req.body.near)
    if (!v.ok) return res.status(v.status ?? 401).json({ error: v.error })
    userId = nearUserId(v.accountId)
  } else {
    const appId = process.env.PRIVY_APP_ID ?? process.env.VITE_PRIVY_APP_ID
    const secret = process.env.PRIVY_APP_SECRET
    if (!appId || !secret) return res.status(503).json({ error: 'not configured' })
    try { userId = (await new PrivyClient(appId, secret).verifyAuthToken((req.headers.authorization ?? '').replace(/^Bearer\s+/i, ''))).userId } catch { return res.status(401).json({ error: 'sign in' }) }
  }
  const db = createClient(url, key, { auth: { persistSession: false } })
  const p = await db.from('players').select('username').eq('privy_user_id', userId).maybeSingle()
  if (!p.data) return res.status(404).json({ error: 'claim a username first' })
  if (req.query?.op === 'summit') {
    res.setHeader('Cache-Control', 'private, no-store')
    const result=await summit(db,userId,req.body)
    return res.status(result.status).json(result.data)
  }
  // Reuse the verified session and claimed player lookup above. No save or asset upload.
  if (req.query?.op === 'lesson-export') {
    res.setHeader('Cache-Control', 'private, no-store')
    return res.status(200).json({ allowed: true })
  }
  if (req.query?.op === 'grant') {
    // One-time grants per Privy account. Insert-if-absent: fresh=true only the first time (idempotent).
    // `starter` is the single $1,000 new-player credit. Legacy ids `signup` and `start:shrimp` alias to it
    // so accounts that already received either never get paid again.
    let id = String(req.body?.id ?? '')
    if (id === 'signup' || id === 'start:shrimp') id = 'starter'
    const START: Record<string, number> = { shrimp: 1000, crab: 500, fish: 1000, dolphin: 1500, shark: 2500, whale: 3500 }
    const amount = id === 'starter' ? 1000 : id.startsWith('start:') ? START[id.slice(6)] : undefined
    if (amount === undefined) return res.status(400).json({ error: 'unknown grant' })
    // If a legacy signup / start:shrimp row already exists, treat starter as already paid.
    if (id === 'starter') {
      const legacy = await db.from('player_grants').select('grant_id').eq('privy_user_id', userId).in('grant_id', ['starter', 'signup', 'start:shrimp'])
      if (!legacy.error && (legacy.data?.length ?? 0) > 0) {
        // Ensure canonical starter row exists for future checks.
        await db.from('player_grants').upsert({ privy_user_id: userId, grant_id: 'starter', amount: 1000 }, { onConflict: 'privy_user_id,grant_id', ignoreDuplicates: true })
        return res.status(200).json({ fresh: false, amount: 1000 })
      }
    }
    const ins = await db.from('player_grants').upsert({ privy_user_id: userId, grant_id: id, amount }, { onConflict: 'privy_user_id,grant_id', ignoreDuplicates: true }).select('grant_id')
    if (ins.error) return res.status(503).json({ error: 'grants unavailable', fresh: false })
    return res.status(200).json({ fresh: (ins.data ?? []).length === 1, amount })
  }
  if (req.query?.op === 'progress') {
    // Server copy of the save (local stays the source of truth): last write wins, 256 KB cap.
    const raw = JSON.stringify(req.body?.save ?? null)
    if (!req.body?.save || raw.length > 262_144) return res.status(400).json({ error: 'bad save' })
    const up = await db.from('player_progress').upsert({ privy_user_id: userId, save: req.body.save, updated_at: new Date().toISOString() }, { onConflict: 'privy_user_id' })
    return up.error ? res.status(503).json({ error: 'progress sync unavailable' }) : res.status(200).json({ ok: true })
  }
  if (req.query?.op === 'delete-account') {
    const username = p.data.username
    // Count the deletion first, with no identity in the event, then remove the account rows.
    try { await insertAnalyticsEvent(db, 'account_deleted') } catch { /* still delete */ }
    bustStatsCache()
    await db.from('player_progress').delete().eq('privy_user_id', userId)
    await db.from('player_grants').delete().eq('privy_user_id', userId)
    try { await db.from('certificates').delete().eq('username', username) } catch { /* */ }
    await db.from('public_profiles').delete().eq('username', username)
    await db.from('reward_wallets').delete().eq('privy_user_id', userId)
    await db.from('wallets').delete().eq('privy_user_id', userId)
    if (/^[a-z0-9_]{3,16}$/.test(String(username ?? ''))) {
      // Direct messages both ways. The columns are sender / recipient: the old filter named columns that do not
      // exist, so the delete failed quietly and a deleted player's messages stayed behind.
      await db.from('messages').delete().or(`sender.eq.${username},recipient.eq.${username}`)
      // Their block list both ways, so a new player who later takes the name starts clean.
      await db.from('message_blocks').delete().or(`blocker.eq.${username},blocked.eq.${username}`)
      // The photos and voice notes they sent (dm-media/<username>/...).
      try {
        for (let page = 0; page < 20; page++) {
          const list = await db.storage.from(DM_BUCKET).list(username, { limit: 1000 })
          const paths = (list.data ?? []).filter((f) => f.name && f.id).map((f) => `${username}/${f.name}`)
          if (!paths.length) break
          const gone = await db.storage.from(DM_BUCKET).remove(paths)
          if (gone.error) break
        }
      } catch { /* no attachments bucket yet */ }
    }
    try { await db.from('referrals').delete().or(`invitee_username.eq.${username},inviter_username.eq.${username}`) } catch { /* */ }
    const del = await db.from('players').delete().eq('privy_user_id', userId)
    if (del.error) return res.status(503).json({ error: 'could not delete player row' })
    if (!userId.startsWith('near:')) {
      try {
        const appId = process.env.PRIVY_APP_ID ?? process.env.VITE_PRIVY_APP_ID
        const secret = process.env.PRIVY_APP_SECRET
        if (appId && secret) await new PrivyClient(appId, secret).deleteUser(userId)
      } catch (e) {
        return res.status(502).json({ error: 'server data removed; Privy delete failed', detail: String((e as Error)?.message ?? e) })
      }
    }
    return res.status(200).json({ ok: true })
  }
  if (req.query?.op === 'cert-owned') {
    const result = await ownedCertificates(db,userId)
    if (!result.ok) return res.status(503).json({error:'certificates unavailable'})
    return res.status(200).json({certificates:result.certificates})
  }
  if (req.query?.op === 'cert-issue') {
    // The player's certificate for a passed course: the server record (issued from the synced save on first ask).
    const r = await issueCert(db, userId, p.data.username, String(req.body?.course ?? ''), String(req.body?.certId ?? ''), false)
    if (!r.ok) return res.status(r.status).json({ error: r.error, ...(r.exam ? { exam: true } : {}), ...(r.missing ? { missing: r.missing } : {}) })
    return res.status(200).json({ certId: r.row.cert_id, serial: r.row.serial, name: r.row.player_name, at: r.row.issued_ms })
  }
  if (req.query?.op === 'lb') {
    // Lessons leaderboard (signed-in players only). Built from server-graded exam passes; names are public in-game names.
    const board = await buildBoard(db, userId)
    return board ? res.status(200).json(board) : res.status(503).json({ error: 'leaderboard unavailable' })
  }
  if (req.query?.op === 'ask-zahra') {
    // Ask Zahra about the lesson you are on: NEAR AI private inference (api/_nearAI.ts), signed-in players only.
    const { askZahra } = await import('./_nearAI.js')
    const r = await askZahra(userId, String(req.body?.lesson ?? ''), String(req.body?.q ?? ''), String(req.body?.lens ?? ''), req.body?.history)
    return r.ok ? res.status(200).json(r) : res.status(r.status).json({ error: r.error })
  }
  if (req.query?.op === 'lb-claim') {
    // Last week's top 3 claim their in-game prize. One grant row per player and week: a second claim pays nothing.
    const r = await claimBoard(db, userId)
    return r.ok ? res.status(200).json(r) : res.status(r.status).json({ error: r.error })
  }
  if (req.query?.op === 'cert-renew') {
    try {
      const ticket = await renewPass(db, userId, p.data.username, String(req.body?.course ?? ''))
      return res.status(200).json({ ticket })
    } catch { return res.status(503).json({ error: 'Could not verify course completion' }) }
  }
  if (req.query?.op === 'cert-exam') {
    // A fresh certificate exam paper: the course's checks, shuffled, no answers, with a time limit.
    const course = String(req.body?.course ?? '')
    const limited = await tooManyFailedPapers(db, p.data.username, course).catch(() => null)
    if (limited === null) return res.status(503).json({ error: 'Certificate exam temporarily unavailable. Try again later.' })
    if (limited) return res.status(429).json({ error: 'Take a break and read the lesson again: new papers for this course open again within the hour.' })
    const r = startExam(p.data.username, course)
    if (!r.ok) return res.status(r.status).json({ error: r.error })
    return res.status(200).json(r.paper)
  }
  if (req.query?.op === 'cert-grade') {
    // Graded here against the server's answer key; a pass returns the ticket the mint voucher needs.
    const course = String(req.body?.course ?? '')
    const r = gradeExam(p.data.username, course, req.body?.token, req.body?.answers)
    if (!r.ok) return res.status(r.status).json({ error: r.error })
    // Each paper is handed in once: a second hand-in of the same paper is refused.
    const used = await consumePaper(db, r.paperId, p.data.username, course, r.result.passed)
    if (used === 'used') return res.status(409).json({ error: 'This paper was already handed in. Take a new paper.' })
    if (used === 'error') return res.status(503).json({ error: 'Could not grade right now. Try again.' })
    // A pass is recorded on the server: it is what lets the certificate record be issued.
    if (r.result.passed && !(await recordExamPass(db, userId, p.data.username, course, r.result.score, r.result.of))) return res.status(503).json({ error: 'Could not save your pass. Try again.' })
    return res.status(200).json(r.result)
  }
  if (req.query?.op === 'cert-voucher' || req.query?.op === 'cert-eas-test') {
    // Certificate NFT voucher (Base only). Linked wallets come from Privy, never from the client.
    const linkedEvm = async () => {
      const appId = process.env.PRIVY_APP_ID ?? process.env.VITE_PRIVY_APP_ID, secret = process.env.PRIVY_APP_SECRET
      if (!appId || !secret || userId.startsWith('near:')) return []
      const u = await new PrivyClient(appId, secret).getUser(userId)
      return u.linkedAccounts.flatMap((a) => (a.type === 'wallet' && (a as { chainType?: string }).chainType === 'ethereum' ? [(a as { address: string }).address] : []))
    }
    return req.query?.op==='cert-eas-test' ? certEasTest(req.body??{},res,db,userId,p.data.username,linkedEvm) : certVoucher(req.body ?? {}, res, db, userId, p.data.username, linkedEvm)
  }
  if (req.query?.op === 'agent-code') {
    // One-time code (30 min) the player's AI agent sends to /api/agent-register to link itself to this profile.
    const code = `gdc_${randomBytes(9).toString('base64url')}`
    const prev = await db.from('public_profiles').select('look').eq('username', p.data.username).maybeSingle()
    const look = { ...((prev.data?.look ?? {}) as Record<string, unknown>), agentClaim: { h: createHash('sha256').update(code).digest('hex'), exp: Date.now() + 30 * 60_000 } }
    const up = prev.data
      ? await db.from('public_profiles').update({ look }).eq('username', p.data.username)
      : await db.from('public_profiles').insert({ username: p.data.username, privy_user_id: userId, look })
    if (up.error) return res.status(500).json({ error: 'could not create code' })
    return res.status(200).json({ code, username: p.data.username, agent: (prev.data?.look as { agent?: unknown } | undefined)?.agent ?? null })
  }
  const b = req.body ?? {}
  const n = (v: unknown, max: number) => Math.max(0, Math.min(max, Number(v) || 0))
  const prev = await db.from('public_profiles').select('look,reputation,updated_at').eq('username', p.data.username).maybeSingle()
  // Rank, skills, balance and reputation shown publicly come from server records (see _publicFields.ts).
  const pub = await publicFields(db, userId, b, prev.data as { reputation?: number; updated_at?: string } | null)
  if (!pub) return res.status(503).json({ error: 'profile unavailable' })
  const row = {
    username: p.data.username, privy_user_id: userId,
    name: String(b.name ?? '').slice(0, 40), ...pub,
    pinned: Array.isArray(b.pinned) ? b.pinned.slice(0, 3).map((s) => String(s).slice(0, 60)) : [],
    updated_at: new Date().toISOString(),
  } as Record<string, unknown>
  // Character look (height, build, hair colour) rides along so it follows the account across devices.
  const lk = b.look as { h?: unknown; b?: unknown; hair?: unknown; skin?: unknown } | undefined
  const col = (v: unknown) => v == null ? null : Math.max(0, Math.min(0xffffff, Math.round(Number(v) || 0)))
  const old = (prev?.data?.look ?? {}) as Record<string, unknown>
  if (lk && typeof lk === 'object') row.look = { ...old, h: Math.max(0.92, Math.min(1.08, Number(lk.h) || 1)), b: Math.max(0.9, Math.min(1.15, Number(lk.b) || 1)), hair: col(lk.hair), skin: col(lk.skin), lip: col((lk as { lip?: unknown }).lip), blush: col((lk as { blush?: unknown }).blush) }
  // The character they picked (figure and colours) rides in the same jsonb, so other players see the real character
  // as their picture in chats and on their profile. Colours and a known shape only.
  const ch = b.char as { m?: unknown; h?: unknown; l?: unknown; e?: unknown } | undefined
  if (ch && typeof ch === 'object' && typeof ch.m === 'string' && /^[a-z0-9_]{2,24}$/.test(ch.m)) {
    const l = (ch.l && typeof ch.l === 'object' ? ch.l : {}) as Record<string, unknown>
    const look: Record<string, unknown> = {}
    for (const k of ['skin', 'hair', 'top', 'bottom', 'shoes']) if (l[k] != null) look[k] = col(l[k])
    for (const k of ['robe', 'kaftan', 'gown', 'studioSleeves']) if (l[k] === true) look[k] = true
    if (typeof l.couture === 'string' && /^[a-z-]{3,20}$/.test(l.couture)) look.couture = l.couture
    const base = (row.look ?? old) as Record<string, unknown>
    const rawExtras = (ch.e && typeof ch.e==='object' ? ch.e : {}) as Record<string,unknown>
    const extras:Record<string,unknown>={}
    for(const k of ['hood','officialHood','studioHood','cap','shades','lens','visor','buds'])if(rawExtras[k]===true)extras[k]=true
    for(const k of ['capColor','shadesColor'])if(typeof rawExtras[k]==='number'&&Number.isFinite(rawExtras[k]))extras[k]=col(rawExtras[k])
    row.look = { ...base, char: { m: ch.m, h: Math.max(1.4, Math.min(2.1, Number(ch.h) || 1.74)), l: look, ...(Object.keys(extras).length?{ e:extras }:{}) } }
  }
  // Daily check-in streak rides in the same jsonb (no schema change). Keep whichever record is newer.
  const lx = b.lux as { last?: unknown; streak?: unknown; best?: unknown } | undefined
  if (lx && typeof lx === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(String(lx.last ?? ''))) {
    const cur = { last: String(lx.last), streak: Math.round(n(lx.streak, 10000)), best: Math.round(n(lx.best, 10000)) }
    const was = old.lux as { last?: string } | undefined
    const base = (row.look ?? old) as Record<string, unknown>
    row.look = { ...base, lux: was?.last && was.last > cur.last ? was : cur }
  }
  // Career job title (e.g. Influencer / Community manager) rides in look jsonb — no schema change.
  if (typeof b.job === 'string') {
    const base = (row.look ?? old) as Record<string, unknown>
    const title = b.job.trim().slice(0, 48)
    row.look = title ? { ...base, job: title } : { ...base, job: null }
  }
  const { error } = await db.from('public_profiles').upsert(row, { onConflict: 'username' })
  if (error) return res.status(500).json({ error: 'save failed' })
  res.status(200).json({ ok: true, username: row.username, look: row.look ?? old ?? null })
}
