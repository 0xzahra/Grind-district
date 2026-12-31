// Notifications for new messages: phone / browser push and email (Gmail). Underscore = not a Vercel function.
// - Push: standard Web Push. The VAPID key pair is derived on the server from the service role key (no extra
//   secret to manage); the public half is served at /api/messages?op=push-key. Subscriptions are kept per
//   username in the private Storage bucket "notify" (push/<username>.json, up to 5 devices).
// - Email: sent through Gmail SMTP when GMAIL_USER and GMAIL_APP_PASSWORD (a Google app password) are set in the
//   project's environment; until then emails are simply skipped. The address comes from the player's Google or
//   email sign-in (Privy). Every email has a one-click "turn off" link; the choice is kept in the same bucket.
// - At most one alert per sender per 30 minutes while earlier messages from them are still unread.
import { createECDH, createHmac } from 'crypto'
import type { SupabaseClient } from '@supabase/supabase-js'
import { PrivyClient } from '@privy-io/server-auth'

const BUCKET = 'notify'
const ORIGIN = 'https://www.grinddistrict.app'
// Explicit public PNG for clients using an older worker; the current worker resolves it on its own origin.
const PUSH_ICON = ORIGIN + '/icons/notification-shrimp-v3.png'
const secret = () => process.env.SUPABASE_SERVICE_ROLE_KEY || ''
const b64u = (b: Buffer) => b.toString('base64url')

let vapid: { pub: string; priv: string } | null = null
export function vapidKeys(): { pub: string; priv: string } {
  if (vapid) return vapid
  const priv = createHmac('sha256', secret()).update('grind-district vapid v1').digest()
  const ecdh = createECDH('prime256v1'); ecdh.setPrivateKey(priv)
  vapid = { pub: b64u(ecdh.getPublicKey()), priv: b64u(priv) }
  return vapid
}

type Sub = { endpoint: string; keys: { p256dh: string; auth: string } }
async function readJson<T>(db: SupabaseClient, path: string): Promise<T | null> {
  const r = await db.storage.from(BUCKET).download(path).catch(() => null)
  if (!r || r.error || !r.data) return null
  try { return JSON.parse(await r.data.text()) as T } catch { return null }
}
async function writeJson(db: SupabaseClient, path: string, value: unknown): Promise<boolean> {
  const body = new Blob([JSON.stringify(value)], { type: 'application/json' })
  let up = await db.storage.from(BUCKET).upload(path, body, { upsert: true, contentType: 'application/json' })
  if (up.error) {
    await db.storage.createBucket(BUCKET, { public: false }).catch(() => undefined)
    up = await db.storage.from(BUCKET).upload(path, body, { upsert: true, contentType: 'application/json' })
  }
  return !up.error
}

export function cleanSub(raw: unknown): Sub | null {
  const s = raw as Partial<Sub> | null
  if (!s || typeof s.endpoint !== 'string' || !/^https:\/\//.test(s.endpoint) || s.endpoint.length > 800) return null
  if (!s.keys || typeof s.keys.p256dh !== 'string' || typeof s.keys.auth !== 'string' || s.keys.p256dh.length > 200 || s.keys.auth.length > 100) return null
  return { endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }
}
export async function savePushSub(db: SupabaseClient, user: string, sub: Sub, on = true): Promise<boolean> {
  const list = ((await readJson<Sub[]>(db, `push/${user}.json`)) ?? []).filter((s) => s.endpoint !== sub.endpoint)
  if (on) list.unshift(sub)
  return writeJson(db, `push/${user}.json`, list.slice(0, 5))
}

export const emailToken = (user: string) => createHmac('sha256', secret()).update(`email-off:${user}`).digest('base64url').slice(0, 22)
// Message alerts alone are not consent for update emails or twice-daily reminders.
type Preferences = { off?: boolean; updates?: boolean }
export async function alertPreferences(db: SupabaseClient, user: string) {
  return readJson<Preferences>(db, `email/${user}.json`)
}
export async function setAlertChoice(db: SupabaseClient, user: string, key: 'updates' | 'twice', on: boolean) {
  // A separate file for frequency keeps a phone-only change independent of email consent.
  if (key === 'twice') return writeJson(db, `frequency/${user}.json`, { twice: on })
  if (!on) {
    const prefs = await alertPreferences(db, user)
    if (!prefs) return false
    return setEmailOff(db, user, prefs.off === true)
  }
  if ((await alertPreferences(db, user))?.off) return false
  const ok = await writeJson(db, `email/${user}.json`, { off: false, updates: true, at: new Date().toISOString() })
  if (ok && process.env.VERCEL_ENV === 'production') {
    const latest = await latestUpdate()
    if (latest && latest.push !== false) await sendUpdateMail(db, user, latest).catch(() => false)
  }
  return ok
}
export async function alertFrequency(db: SupabaseClient, user: string) {
  return (await readJson<{ twice: boolean }>(db, `frequency/${user}.json`))?.twice
}
export async function setEmailOff(db: SupabaseClient, user: string, off: boolean): Promise<boolean> {
  return writeJson(db, `email/${user}.json`, { off, at: new Date().toISOString() })
}
export async function emailOff(db: SupabaseClient, user: string): Promise<boolean> {
  return (await readJson<{ off?: boolean }>(db, `email/${user}.json`))?.off === true
}

async function emailOf(db: SupabaseClient, user: string): Promise<string | null> {
  const appId = process.env.PRIVY_APP_ID ?? process.env.VITE_PRIVY_APP_ID, sec = process.env.PRIVY_APP_SECRET
  if (!appId || !sec) return null
  const row = await db.from('players').select('privy_user_id').eq('username', user).maybeSingle()
  const id = row.data?.privy_user_id as string | undefined
  if (!id || id.startsWith('near:')) return null
  try {
    const u = await new PrivyClient(appId, sec).getUser(id) as unknown as { email?: { address?: string }; google?: { email?: string } }
    return u.email?.address ?? u.google?.email ?? null
  } catch { return null }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
async function sendEmail(to: string, subject: string, text: string, html: string): Promise<boolean> {
  const user = process.env.GMAIL_USER, pass = process.env.GMAIL_APP_PASSWORD
  if (!user || !pass) return false
  const nodemailer = (await import('nodemailer')).default
  const tx = nodemailer.createTransport({ service: 'gmail', auth: { user, pass } })
  await tx.sendMail({ from: `Grind District <${user}>`, to, subject, text, html })
  return true
}

/** Alert the recipient of a new direct message (push to their devices, and an email when set up). */
export async function notifyMessage(db: SupabaseClient, from: string, to: string, preview: string, messageId: number): Promise<void> {
  // Quiet while earlier messages from the same sender are still unread (30 minutes).
  const since = new Date(Date.now() - 30 * 60_000).toISOString()
  const earlier = await db.from('messages').select('id', { count: 'exact', head: true }).eq('sender', from).eq('recipient', to).is('read_at', null).gte('created_at', since).neq('id', messageId)
  if ((earlier.count ?? 0) > 0) return
  const title = `New message from @${from}`
  const body = preview.slice(0, 140) || 'Sent you a photo or voice note.'
  const url = `${ORIGIN}/?dm=${encodeURIComponent(from)}`
  const jobs: Array<Promise<unknown>> = []
  // Push
  const subs = (await readJson<Sub[]>(db, `push/${to}.json`)) ?? []
  if (subs.length) {
    const webpush = (await import('web-push')).default
    const k = vapidKeys()
    webpush.setVapidDetails('mailto:noreply@grinddistrict.app', k.pub, k.priv)
    const payload = JSON.stringify({ title, body, url, tag: `dm:${from}`, icon: PUSH_ICON, cta: 'Reply' })
    const dead: string[] = []
    jobs.push(Promise.all(subs.map((s) => webpush.sendNotification(s, payload, { TTL: 3600 }).catch((e: { statusCode?: number }) => { if (e?.statusCode === 404 || e?.statusCode === 410) dead.push(s.endpoint) })))
      .then(() => dead.length ? writeJson(db, `push/${to}.json`, subs.filter((s) => !dead.includes(s.endpoint))) : null))
  }
  // Email
  if (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD && !(await emailOff(db, to))) {
    jobs.push((async () => {
      const addr = await emailOf(db, to)
      if (!addr) return
      const off = `${ORIGIN}/api/messages?op=email-off&u=${encodeURIComponent(to)}&t=${emailToken(to)}`
      const text = `${title}\n\n"${body}"\n\nReply in Grind District: ${url}\n\nTurn off these emails: ${off}`
      const html = `<div style="font-family:-apple-system,Segoe UI,Inter,Arial,sans-serif;max-width:520px;margin:auto;padding:24px;color:#1d1b17">
<img src="${ORIGIN}/icons/icon-96.png" width="48" height="48" alt="Grind District" style="border-radius:12px">
<h2 style="margin:16px 0 8px;font-size:20px">${esc(title)}</h2>
<p style="margin:0 0 20px;padding:14px 16px;background:#f4f0e7;border-radius:12px;font-size:16px;line-height:1.45">${esc(body)}</p>
<a href="${url}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#1af38f;color:#04160e;font-weight:700;text-decoration:none">Reply in Grind District</a>
<p style="margin:28px 0 0;font-size:12px;color:#6b655a">You get this because someone messaged you in Grind District. <a href="${off}" style="color:#6b655a">Turn off these emails</a>.</p></div>`
      await sendEmail(addr, title, text, html)
    })())
  }
  await Promise.race([Promise.allSettled(jobs), new Promise((r) => setTimeout(r, 4000))])
}

// Only committed, server-owned in-game events call this helper. No transaction details,
 // message text, wallet address or money amount appear on a phone lock screen.
export type GameActivityAlert = 'cash-received' | 'cash-request' | 'party-invite'
export const gameActivityPayload = (kind:GameActivityAlert) => {
  const party=kind==='party-invite'
  return {
    title:party?'Grind District · Party invitation':'Grind District · Game balance',
    body:party?'Open Friends & party to view your invitation.':kind==='cash-request'?'You have a new in-game balance request.':'You have new in-game balance activity.',
    url:ORIGIN+'/?alert='+(party?'party':'balance'),tag:'game:'+kind,
    icon:PUSH_ICON,cta:party?'View invitation':'Open balance',
  }
}
export type GameActivityTransport = { send:(sub:Sub,payload:string)=>Promise<unknown> }
export async function notifyGameActivity(db:SupabaseClient,to:string,kind:GameActivityAlert,transport?:GameActivityTransport):Promise<void>{
  // Preview/local testing cannot send alerts to real players, even if a device is enrolled.
  if(process.env.VERCEL_ENV!=='production'||!/^[a-z0-9_]{3,20}$/.test(to))return
  const path=`push/${to}.json`
  const subs=((await readJson<Sub[]>(db,path))??[]).map(cleanSub).filter((s):s is Sub=>s!==null)
  if(!subs.length)return
  // One committed alert per recipient/type per two-minute bucket. Never expose transaction data.
  const bucket=Math.floor(Date.now()/120_000)
  const lock=await db.storage.from(BUCKET).upload(`game-alert/${to}/${kind}/${bucket}.json`,new Blob(['{}'],{type:'application/json'}),{upsert:false,contentType:'application/json'})
  if(lock.error)return
  const sender=transport ?? await (async()=>{
    const webpush=(await import('web-push')).default,k=vapidKeys()
    webpush.setVapidDetails('mailto:noreply@grinddistrict.app',k.pub,k.priv)
    return {send:(sub:Sub,payload:string)=>webpush.sendNotification(sub,payload,{TTL:3600})}
  })()
  const payload=JSON.stringify(gameActivityPayload(kind)),dead:string[]=[]
  const deliver=Promise.allSettled(subs.slice(0,5).map(s=>sender.send(s,payload).catch((e:{statusCode?:number})=>{if(e?.statusCode===404||e?.statusCode===410)dead.push(s.endpoint)})))
  let timer: ReturnType<typeof setTimeout>|undefined
  await Promise.race([deliver,new Promise(r=>{timer=setTimeout(r,3000)})])
  if(timer)clearTimeout(timer)
  if(dead.length){
    const latest=(await readJson<Sub[]>(db,path))??[]
    await writeJson(db,path,latest.filter(s=>!dead.includes(s.endpoint)))
  }
}

// ---- Game updates: one phone alert per release to every player who turned phone alerts on ----
// The release notes live in public/updates.json (served at /updates.json). Each game session pings
// ?op=news-ping&id=<newest id>; the server reads the live list, and if that id is the newest entry (and it does not
// say "push": false) sends it once. Only explicit update subscribers receive email.
type Update = { id: string; title: string; body?: string; push?: boolean; email?: boolean }
const DAY_GAP_MS = 20 * 3600_000
async function latestUpdate() {
  const list = await fetch(`${ORIGIN}/updates.json`, { cache: 'no-store', signal: AbortSignal.timeout(5000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null) as { updates?: Update[] } | null
  return list?.updates?.[list.updates.length - 1]
}
export async function broadcastUpdate(db: SupabaseClient, id: string): Promise<{ sent: number; devices: number; emailed: number } | { skipped: string }> {
  if (process.env.VERCEL_ENV === 'preview') return { skipped: 'preview does not broadcast' }
  if (!/^[\w.-]{1,64}$/.test(id)) return { skipped: 'bad id' }
  const latest = await latestUpdate()
  if (!latest || latest.id !== id) return { skipped: 'not the newest update' }
  if (latest.push === false) return { skipped: 'no alert for this one' }
  const last = await readJson<{ at?: string }>(db, 'broadcast/last.json')
  if (last?.at && Date.now() - Date.parse(last.at) < DAY_GAP_MS) return { skipped: 'one alert a day' }
  const lock = await db.storage.from(BUCKET).upload(`broadcast/${id}.json`, new Blob([JSON.stringify({ at: new Date().toISOString() })], { type: 'application/json' }), { upsert: false, contentType: 'application/json' })
  if (lock.error) return { skipped: 'already sent' }
  await writeJson(db, 'broadcast/last.json', { at: new Date().toISOString(), id })
  const names = new Set<string>()
  for (const dir of latest.email === false ? ['push'] : ['push', 'email']) {
    for (let offset = 0; offset < 5000; offset += 100) {
      const r = await db.storage.from(BUCKET).list(dir, { limit: 100, offset })
      if (r.error || !r.data?.length) break
      for (const f of r.data) if (f.name.endsWith('.json')) names.add(f.name)
      if (r.data.length < 100) break
    }
  }
  const files = [...names]
  const webpush = (await import('web-push')).default
  const k = vapidKeys()
  webpush.setVapidDetails('mailto:noreply@grinddistrict.app', k.pub, k.priv)
  const payload = JSON.stringify({ title: latest.title.slice(0, 80), body: String(latest.body ?? '').slice(0, 200), url: `${ORIGIN}/?src=push-update`, tag: `update:${id}`, icon: PUSH_ICON, image: notePicture(latest.title, String(latest.body ?? ''), 'See what is new'), cta: 'See what is new' })
  let sent = 0, devices = 0, emailed = 0
  // A few players at a time, so the function stays well inside its time limit.
  for (let i = 0; i < files.length; i += 8) {
    await Promise.all(files.slice(i, i + 8).map(async (name) => {
      const user = name.slice(0, -5)
      if (latest.email !== false && await sendUpdateMail(db, user, latest).catch(() => false)) emailed++
      const path = `push/${name}`
      const subs = (await readJson<Sub[]>(db, path)) ?? []
      if (!subs.length) return
      const dead: string[] = []
      await Promise.all(subs.map((s) => {
        devices++
        return webpush.sendNotification(s, payload, { TTL: 24 * 3600 }).then(() => { sent++ }, (e: { statusCode?: number }) => { if (e?.statusCode === 404 || e?.statusCode === 410) dead.push(s.endpoint) })
      }))
      if (dead.length) await writeJson(db, path, subs.filter((s) => !dead.includes(s.endpoint)))
    }))
  }
  await writeJson(db, `broadcast/${id}.json`, { at: new Date().toISOString(), players: files.length, devices, sent, emailed })
  return { sent, devices, emailed }
}

async function sendUpdateMail(db: SupabaseClient, user: string, note: Update) {
  const prefs = await alertPreferences(db, user)
  if (!prefs?.updates || prefs.off || !/^[\w.-]{1,64}$/.test(note.id)) return false
  const addr = await emailOf(db, user)
  if (!addr) return false
  const off = `${ORIGIN}/api/messages?op=email-off&u=${encodeURIComponent(user)}&t=${emailToken(user)}`
  // An opt-in and a release ping can race. Deliver at most one copy per player.
  const lock = await db.storage.from(BUCKET).upload(`release-email/${note.id}/${user}.json`, new Blob(['{}'], { type: 'application/json' }), { upsert: false })
  if (lock.error) return false
  const body = note.body ?? ''
  return sendEmail(addr, note.title, `${body}\n\n${ORIGIN}\n\nTurn off emails: ${off}`,
    `<h2>${esc(note.title)}</h2><p>${esc(body)}</p><p><a href="${ORIGIN}">Open Grind District</a></p><a href="${esc(off)}">Turn off emails</a>`)
}

/** The big picture for a notification: Zahra beside the words (api/og.ts, kind=note). */
export const notePicture = (title: string, body: string, cta: string) =>
  `${ORIGIN}/api/og?kind=note&v=mentor3&t=${encodeURIComponent(title.slice(0, 70))}&b=${encodeURIComponent(body.slice(0, 120))}&c=${encodeURIComponent(cta.slice(0, 24))}`

// ---- Come-back reminders: once a day the server looks for players who have been away ----
// A player away two days or more gets one reminder from Zahra: their first lesson if they have not passed one,
// otherwise the next course. By phone alert (only devices where they turned alerts on) and by email (Google or
// email sign-ins, when email is set up on the server, and never after they turn emails off). At most one every
// three days, and after four unanswered reminders it stops until they come back. Runs from the daily cron
// Explicit twice-daily subscribers get the morning and evening slots instead.
// Turning that choice off suppresses both slots and the legacy reminders.
type Nudge = { at: string; n: number; seen: string }
const DAY = 86_400_000
type StudyNudge = { title: string; body: string; cta: string; path: string; course: string; mode: 'learn' | 'practice' }
type NudgeIdea = readonly [course: string, title: string, body: string]
const LEARN_IDEAS:readonly NudgeIdea[] = [
  ['internet','Where does a tap go?','Follow a phone request to a server and see what happens before a page appears.'],
  ['money','Your money has three jobs','Could you explain the difference between a price, a payment and savings?'],
  ['wallets','Who really controls the wallet?','Compare a public address, private keys and the different ways a wallet can hold keys.'],
  ['scams','Would you trust that message?','A familiar contact sends an urgent request. Find a safer way to verify it.'],
  ['tradeFoundations','The missing fee','See why an order can fill at a different price in a simulated market.'],
  ['tradeCandles','Read the candle, not the hype','Learn what the open, high, low and close actually tell you.'],
  ['marketing','Sell the result, not the tool','Learn how to describe what your work helps a customer do.'],
  ['ethics','A promise worth keeping','Try a short life-skills lesson about trust, credit and keeping commitments.'],
  ['building','From idea to working preview','Study how builders test an app before deciding to publish it.'],
  ['agents','What can an AI agent do?','Explore goals, tool permissions and when an agent should stop and ask.'],
  ['aiReview','Which answer deserves the higher score?','Learn to compare AI responses using a consistent practice rubric.'],
  ['aiEvidence','Evidence or just confidence?','Learn how to tell a supported claim from an unsupported one.'],
  ['tradeLabRisk','When winning too often still loses','Work through why the size of losses matters in a simulated trading example.'],
  ['nfts','What do you own after a mint?','Separate a file, its token record, and the rights a creator actually grants.'],
]
const PRACTICE_IDEAS:readonly NudgeIdea[] = [
  ['wallets','Try a wallet with no real money','Open the training wallet and explore how keys, addresses and transfers fit together.'],
  ['w2Boss','A familiar sender. A suspicious request.','Investigate a fictional message in Scam Inbox before deciding your next step.'],
  ['tradeCandles','Can you name the next candle?','Replay a chart and practise recognising a pattern without risking real money.'],
  ['tradeFoundations','One order, two possible prices','Use a simulated order book to compare market and limit orders.'],
  ['aiReview','Two replies. One stronger answer.','Compare sample AI responses in a practice ranking exercise.'],
  ['aiEvidence','Find the unsupported claim','Try a source-checking challenge in the AI judgment lab.'],
  ['building','Your app preview just failed','Try a small building challenge: inspect the failure before adding features.'],
  ['marketing','Make a one-sentence offer','Try positioning a fictional service so a customer understands the outcome.'],
  ['nfts','Create a practice collectible','Explore the NFT Playground using demo assets instead of real funds.'],
  ['p2pSharks','Would you release the demo asset?','Check a fictional P2P transaction and look for verified payment first.'],
  ['agents','Give your practice agent a boundary','Try an AI task with permitted tools, a clear goal and a stopping rule.'],
  ['tradeLabRisk','Which trade should you skip?','Try a risk decision in Chart Lab. Not trading can be a valid answer.'],
  ['aiAgentReview','Review the action, not just the answer','Inspect a practice agent’s tool results and whether it respected permissions.'],
  ['daos','Could you explain your vote?','Explore an example proposal in the DAO Playground and practise your decision.'],
]
const rotate = (n:number,size:number)=>((Math.floor(n)%size)+size)%size
function nudgeOffset(user:string) {
  let h=2166136261
  for(const c of user){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}
  return h>>>0
}
/** Pure, deterministic notification selection. Same slot is stable for retry,
 * each day's two opted-in slots use different kinds of activities. No new sends. */
export function studyReminder(user:string,passed:readonly string[],day:number,n:number,twice:boolean,slot:'am'|'pm'):StudyNudge {
  const practice=twice?slot==='am':n>0&&n%2===1
  const base=practice?PRACTICE_IDEAS:LEARN_IDEAS
  const noviceCourses=practice?new Set(['wallets','w2Boss','marketing','aiReview','aiEvidence','building','nfts']):new Set(['internet','money','wallets','scams','marketing','ethics','building'])
  const pool=passed.length?base:base.filter(([course])=>noviceCourses.has(course))
  const remaining=practice?pool:pool.filter(([course])=>!passed.includes(course))
  const choices=remaining.length?remaining:pool
  const idea=choices[rotate((twice?day:n)+nudgeOffset(user),choices.length)]!
  const [course,title,body]=idea
  const mode=practice?'practice':'learn'
  // A reminder never sends a transaction or signs anything. The destination
  // just opens the actual city lesson or its matching Playground space.
  const path='/?'+(practice?'practice':'lesson')+'='+encodeURIComponent(course)+'&src=reminder'
  return {title,body,cta:practice?'Try Playground':'Open lesson',path,course,mode}
}
export async function nudgeLapsed(db: SupabaseClient, dry = false, slot: 'am' | 'pm' = 'pm'): Promise<Record<string, number | string>> {
  const today = new Date().toISOString().slice(0, 10)
  if (!dry) {
    const lock = await db.storage.from(BUCKET).upload(`nudge-runs/${today}${slot === 'am' ? '-am' : ''}.json`, new Blob(['{}'], { type: 'application/json' }), { upsert: false, contentType: 'application/json' })
    if (lock.error) return { skipped: 'already ran this slot' }
  }
  const [players, saves] = await Promise.all([
    db.from('players').select('username, privy_user_id, created_at').not('username', 'is', null).limit(10000),
    db.from('player_progress').select('privy_user_id, updated_at, skills:save->skills').limit(10000),
  ])
  if (players.error) return { error: 'players unavailable' }
  const progress = new Map<string, { seen: string; passed: string[] }>()
  for (const r of (saves.data ?? []) as Array<{ privy_user_id?: string; updated_at?: string; skills?: Record<string, { passed?: boolean } | null> | null }>) {
    if (!r.privy_user_id) continue
    progress.set(r.privy_user_id, { seen: String(r.updated_at ?? ''), passed: Object.entries(r.skills ?? {}).filter(([,x]) => x?.passed === true).map(([id])=>id) })
  }
  const mail = !!(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD)
  const webpush = (await import('web-push')).default
  const k = vapidKeys()
  webpush.setVapidDetails('mailto:noreply@grinddistrict.app', k.pub, k.priv)
  let lapsed = 0, reminded = 0, pushed = 0, emailed = 0
  const rows = (players.data ?? []) as Array<{ username: string; privy_user_id?: string; created_at?: string }>
  for (let i = 0; i < rows.length; i += 5) {
    await Promise.all(rows.slice(i, i + 5).map(async (p) => {
      const pr = progress.get(String(p.privy_user_id ?? ''))
      const seen = pr?.seen || String(p.created_at ?? '')
      const seenAt = Date.parse(seen)
      const twice = await alertFrequency(db, p.username)
      if (twice === false || (!twice && slot === 'am')) return
      let n = 0
      if (!twice) {
        if (!Number.isFinite(seenAt) || Date.now() - seenAt < 2 * DAY) return
        lapsed++
        const past = await readJson<Nudge>(db, `nudge/${p.username}.json`)
        n = past && past.seen === seen ? past.n : 0
        if (n >= 4 || (past?.seen === seen && Date.now() - Date.parse(past.at) < 3 * DAY)) return
      }
      const msg = studyReminder(p.username,pr?.passed ?? [],Math.floor(Date.now()/DAY),n,!!twice,slot)
      const url = ORIGIN+msg.path
      const image = notePicture(msg.title, msg.body, msg.cta)
      if (dry) { reminded++; return }
      let reached = false
      const subs = (await readJson<Sub[]>(db, `push/${p.username}.json`)) ?? []
      if (subs.length) {
        const payload = JSON.stringify({ title: msg.title, body: msg.body, url, tag: 'reminder', image, icon: PUSH_ICON, cta: msg.cta })
        const dead: string[] = []
        await Promise.all(subs.map((s) => webpush.sendNotification(s, payload, { TTL: 12 * 3600 }).then(() => { pushed++; reached = true }, (e: { statusCode?: number }) => { if (e?.statusCode === 404 || e?.statusCode === 410) dead.push(s.endpoint) })))
        if (dead.length) await writeJson(db, `push/${p.username}.json`, subs.filter((s) => !dead.includes(s.endpoint)))
      }
      const prefs = mail ? await alertPreferences(db, p.username) : null
      if (mail && prefs?.updates === true && !prefs.off) {
        const addr = await emailOf(db, p.username)
        if (addr) {
          const off = `${ORIGIN}/api/messages?op=email-off&u=${encodeURIComponent(p.username)}&t=${emailToken(p.username)}`
          const text = `${msg.title}\n\n${msg.body}\n\nOpen Grind District: ${url}\n\nTurn off these emails: ${off}`
          const html = `<div style="font-family:-apple-system,Segoe UI,Inter,Arial,sans-serif;max-width:560px;margin:auto;padding:20px;color:#1d1b17">
<a href="${url}"><img src="${image}" width="520" alt="${esc(msg.title)}" style="width:100%;max-width:520px;border-radius:16px;display:block"></a>
<h2 style="margin:20px 0 8px;font-size:22px">${esc(msg.title)}</h2>
<p style="margin:0 0 20px;font-size:16px;line-height:1.5;color:#3a352c">${esc(msg.body)}</p>
<a href="${url}" style="display:inline-block;padding:13px 26px;border-radius:999px;background:#1af38f;color:#04160e;font-weight:800;text-decoration:none">${esc(msg.cta)}</a>
<p style="margin:28px 0 0;font-size:12px;color:#6b655a">You get this because you play Grind District. <a href="${off}" style="color:#6b655a">Turn off these emails</a>.</p></div>`
          if (await sendEmail(addr, msg.title, text, html).catch(() => false)) { emailed++; reached = true }
        }
      }
      if (reached) reminded++
      if (!twice) await writeJson(db, `nudge/${p.username}.json`, { at: new Date().toISOString(), n: n + 1, seen })
    }))
  }
  return { players: rows.length, lapsed, reminded, pushed, emailed, email: mail ? 'on' : 'not set up' }
}
