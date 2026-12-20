// Weekly Grind District email: one-click unsubscribe. Public route: /api/weekly-email/unsubscribe
// (vercel.json rewrites it to /api/messages?op=weekly-unsubscribe; served from api/messages.ts so the project stays
// within the Hobby plan limit of 12 Serverless Functions). Underscore = not a Vercel function.
// GET  ?e=<email>&s=<sig>  a reader clicks the link in the email: records the opt-out and shows a confirmation page.
// POST ?e=<email>&s=<sig>  RFC 8058 one-click (List-Unsubscribe-Post: List-Unsubscribe=One-Click) from the mail app.
// The signature is an HMAC of the lowercased email, keyed by a secret derived on the server from the service role
// key (same idea as the message-alert "turn off" links in _notify.ts), so nobody can unsubscribe someone else by
// guessing an address. Opt-outs are kept in the private "notify" Storage bucket under weekly-unsub/<hash>.json.
import { createHmac, createHash, timingSafeEqual } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

type Req = { method?: string; query?: Record<string, string | string[] | undefined>; url?: string; body?: unknown; headers?: Record<string, string | string[] | undefined> }
type Res = { setHeader(k: string, v: string): void; status(n: number): { send(b: string): void; json(b: unknown): void } }

const BUCKET = 'notify'
const PREFIX = 'weekly-unsub'
const ORIGIN = 'https://www.grinddistrict.app'

export function cleanEmail(raw: unknown): string | null {
  const v = Array.isArray(raw) ? raw[0] : raw
  const e = String(v ?? '').trim().toLowerCase()
  return /^[^\s@<>"']{1,64}@[^\s@<>"']+\.[a-z]{2,}$/i.test(e) && e.length <= 200 ? e : null
}

function unsubKey(): string {
  const base = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
  return base ? createHmac('sha256', base).update('grind-district weekly email unsubscribe v1').digest('hex') : ''
}

export function weeklyUnsubSig(email: string): string {
  return createHmac('sha256', unsubKey()).update('weekly-unsub:' + email).digest('base64url').slice(0, 32)
}

export function weeklyUnsubUrl(email: string): string {
  const e = email.trim().toLowerCase()
  return ORIGIN + '/api/weekly-email/unsubscribe?e=' + encodeURIComponent(e) + '&s=' + weeklyUnsubSig(e)
}

export const emailHash = (email: string) => createHash('sha256').update(email).digest('hex')

function sigOk(email: string, raw: unknown): boolean {
  const got = String((Array.isArray(raw) ? raw[0] : raw) ?? '')
  if (!unsubKey() || !got) return false
  const want = Buffer.from(weeklyUnsubSig(email))
  const have = Buffer.from(got)
  return want.length === have.length && timingSafeEqual(want, have)
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

function page(title: string, body: string, email?: string): string {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><meta name="color-scheme" content="dark"><title>${esc(title)} · Grind District</title>
<style>
body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0b0f0d;color:#f3f6f4;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:20px;box-sizing:border-box}
main{width:100%;max-width:460px;background:#121815;border:1px solid rgba(43,212,107,.35);border-radius:14px;padding:28px 24px;box-sizing:border-box}
.brand{display:flex;align-items:center;gap:10px;margin:0 0 18px}
.brand img{width:36px;height:36px;border-radius:8px}
.brand span{font-weight:700;letter-spacing:.4px}
h1{font-size:24px;line-height:1.25;margin:0 0 12px}
p{font-size:16px;line-height:1.6;margin:0 0 14px;color:#c9d3cd}
a.btn{display:inline-block;margin-top:6px;padding:12px 18px;border-radius:10px;background:#2bd46b;color:#07130b;font-weight:700;text-decoration:none}
footer{margin-top:22px;font-size:12px;color:#8a9991}
</style></head>
<body><main>
<div class="brand"><img src="/brand/logo-new.webp" alt=""><span>Grind District</span></div>
<h1>${esc(title)}</h1>
${body}
${email ? `<p style="font-size:13px;color:#8a9991">${esc(email)}</p>` : ''}
<p><a class="btn" href="${ORIGIN}/">Back to Grind District</a></p>
<footer>Zahra at Grind District, ZU LABS LTD, RC 10060779</footer>
</main></body></html>`
}

export default async function handler(req: Req, res: Res) {
  const method = (req.method ?? 'GET').toUpperCase()
  res.setHeader('cache-control', 'no-store')
  if (method !== 'GET' && method !== 'POST' && method !== 'HEAD') {
    res.setHeader('allow', 'GET, POST, HEAD')
    return res.status(405).json({ error: 'GET or POST only' })
  }
  const q = req.query ?? {}
  const email = cleanEmail(q.e ?? q.email)
  const oneClick = method === 'POST'
  const bad = () => {
    if (oneClick) return res.status(400).json({ ok: false, error: 'invalid unsubscribe link' })
    res.setHeader('content-type', 'text/html; charset=utf-8')
    return res.status(400).send(page('This unsubscribe link is not valid', '<p>The link may be incomplete or out of date. Please use the unsubscribe link at the bottom of a weekly Grind District email.</p>'))
  }
  if (!email || !sigOk(email, q.s ?? q.sig)) return bad()

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    if (oneClick) return res.status(503).json({ ok: false, error: 'not configured' })
    res.setHeader('content-type', 'text/html; charset=utf-8')
    return res.status(503).send(page('Unsubscribe is not available right now', '<p>Please try this link again in a little while.</p>'))
  }
  const db = createClient(url, key, { auth: { persistSession: false } })
  const path = PREFIX + '/' + emailHash(email) + '.json'
  const record = JSON.stringify({ email, off: true, at: new Date().toISOString(), via: oneClick ? 'one-click' : 'link' })
  const up = await db.storage.from(BUCKET).upload(path, new Blob([record], { type: 'application/json' }), { upsert: true, contentType: 'application/json' })
  if (up.error) {
    if (oneClick) return res.status(500).json({ ok: false, error: 'could not save' })
    res.setHeader('content-type', 'text/html; charset=utf-8')
    return res.status(500).send(page('Something went wrong', '<p>We could not save your choice. Please try this link again in a little while.</p>'))
  }
  if (oneClick) return res.status(200).json({ ok: true, unsubscribed: true })
  res.setHeader('content-type', 'text/html; charset=utf-8')
  if (method === 'HEAD') return res.status(200).send('')
  return res.status(200).send(page('You are unsubscribed', '<p>You will not get the weekly Grind District email at this address anymore. Other Grind District emails you turned on yourself, like message alerts, are not changed.</p>', email))
}
