// Daily journal: "A day in my Web3 life". Today's activity log (lessons, trades, visits, events, jobs) as one list,
// first thing to last (a day, not morning or evening, which differ from place to place), drawn as a 1080 x 1350
// card to share, with the invite code. Like the photo card it is drawn on the device and shows nothing private: no balance, no amounts,
// no wallet (money entries and anything about a balance or a top-up are left out). Loaded only when opened.
import { getSave, subscribe } from './state.ts'
import { isWalletActivity, rankFor } from './logic.ts'
import { drawQr, inviteLink } from './photoCard.ts'

export type JournalLine = { text: string; kind: string; at: number }
type Act = { at: number; kind: string; label: string; detail?: string }

/** A friendlier sentence for a log entry. Never adds a number of dollars. */
function sentence(a: Act): string {
  const l = a.label.trim()
  if (a.kind === 'skill' && /^Passed /.test(l)) return `${l} at Campus`
  if (a.kind === 'trade') return `${l} on the practice desk`
  if (a.kind === 'climate') return `${l} (practice)`
  return l
}

/** Today's lines, oldest first; repeats fold into "×n". Pure. */
export function journalLines(activities: Act[], now = Date.now()): JournalLine[] {
  const start = new Date(now); start.setHours(0, 0, 0, 0)
  const today = activities
    .filter((a) => a && a.at >= start.getTime() && a.at <= now + 60_000)
    .filter((a) => !isWalletActivity({ kind: a.kind, label: a.label, detail: a.detail }) && !/\$|\d+\s*(usd|usdc|near|eth)\b/i.test(a.label))
    // The pass itself is the proof; its reputation entry would only repeat it ("Reputation: course passed ×3").
    .filter((a) => !/^Reputation: course passed/i.test(a.label.trim()))
    .sort((x, y) => x.at - y.at)
  const out: JournalLine[] = []
  const seen = new Map<string, { line: JournalLine; n: number }>()
  for (const a of today) {
    const text = sentence(a)
    const had = seen.get(text)
    if (had) { had.n += 1; had.line.text = `${text} ×${had.n}`; continue }
    const line = { text, kind: a.kind, at: a.at }
    seen.set(text, { line, n: 1 }); out.push(line)
  }
  return out
}

/** One closing line in the voice of the game, from what the day held. */
export function journalCloser(lines: JournalLine[]): string {
  const has = (k: string) => lines.some((l) => l.kind === k)
  if (lines.some((l) => /^Passed /.test(l.text))) return 'Proof over vibes: another course on the CV.'
  if (has('trade') && !has('skill')) return 'Charts checked. Grass is next.'
  if (has('gig')) return 'Showed up and did the work. Reputation noticed.'
  if (has('social')) return 'Showed up for the people. That counts too.'
  if (lines.length) return 'Small steps. Same district tomorrow.'
  return 'A quiet day in the district. Tomorrow: Campus.'
}

/** The text for a post: the day's first lines, the closer and the invite link (fits one post on X). */
export function journalPost(lines: JournalLine[], link: string): string {
  const passes = lines.filter((l) => l.kind === 'skill' && /^Passed /.test(l.text)).length
  const head = passes ? `Passed ${passes} Web3 course${passes === 1 ? '' : 's'} today in Grind District ✓` : 'A day in my Web3 life in Grind District 🏙️'
  const body = [...lines.filter((l) => l.kind === 'skill'), ...lines.filter((l) => l.kind !== 'skill')].slice(0, 4).map((l) => `• ${l.text}`)
  const compose = () => [head, '', ...body, '', journalCloser(lines)].join('\n')
  // X counts a link as 23 characters; keep the whole post within 280.
  while (compose().length + 24 > 280 && body.length > 1) body.pop()
  return `${compose()}\n${link}`
}

const F = '"Inter Variable", Inter, system-ui, sans-serif'
const W = 1080, H = 1350
const image = (src: string): Promise<HTMLImageElement | null> => new Promise((done) => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src })
function wrap(g: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' '), out: string[] = []
  let cur = ''
  for (const w of words) { const next = cur ? `${cur} ${w}` : w; if (g.measureText(next).width <= maxW || !cur) cur = next; else { out.push(cur); cur = w } }
  if (cur) out.push(cur)
  return out
}

/** Draw the journal card for today. */
export async function drawJournal(now = Date.now(), avatar: string | null = null): Promise<HTMLCanvasElement> {
  const s = getSave()
  const lines = journalLines(s.activities as Act[], now)
  const passedToday = lines.filter((l) => l.kind === 'skill' && /^Passed /.test(l.text)).length
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')!
  try { await document.fonts.load(`800 40px "Inter Variable"`) } catch { /* system font */ }
  // Paper: light (owner, 3 Dec), warm cream with a soft green glow from the top and a faint grid.
  const INK = '#14201a', SOFT = '#3f4d45', MUTE = '#6b7a71', GREEN = '#12a159', GOLD = '#a77b1f'
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#fbf8f0'); bg.addColorStop(1, '#eef5ef')
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  const glow = g.createRadialGradient(W * 0.8, 0, 20, W * 0.8, 0, 760); glow.addColorStop(0, 'rgba(18,161,89,0.14)'); glow.addColorStop(1, 'rgba(18,161,89,0)')
  g.fillStyle = glow; g.fillRect(0, 0, W, H)
  g.strokeStyle = 'rgba(20,32,26,0.045)'; g.lineWidth = 1
  for (let x = 0; x < W; x += 54) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke() }
  for (let y = 0; y < H; y += 54) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke() }
  const X = 84
  const logo = await image('/brand/logo-new.png')
  if (logo) { const h = 92, w = (logo.naturalWidth / logo.naturalHeight) * h; g.drawImage(logo, X, 70, w, h) }
  // The player's own avatar as it looks in the game, standing full height in a tall frame top right
  // (owner, 3 Dec: "real avatar from the game", not a cropped circle).
  const face = avatar ? await image(avatar) : null
  const PW = 320, PH = 500, px = W - X - PW + 20, py = 56
  if (face) {
    const round = (x: number, yy: number, w: number, h: number, r: number) => { g.beginPath(); g.moveTo(x + r, yy); g.arcTo(x + w, yy, x + w, yy + h, r); g.arcTo(x + w, yy + h, x, yy + h, r); g.arcTo(x, yy + h, x, yy, r); g.arcTo(x, yy, x + w, yy, r); g.closePath() }
    g.save()
    g.shadowColor = 'rgba(20,32,26,0.16)'; g.shadowBlur = 34; g.shadowOffsetY = 14
    round(px, py, PW, PH, 40)
    const panel = g.createLinearGradient(px, py, px, py + PH); panel.addColorStop(0, '#dff3e7'); panel.addColorStop(1, '#f7eed6')
    g.fillStyle = panel; g.fill()
    g.restore()
    g.save(); round(px, py, PW, PH, 40); g.clip()
    // A soft floor under the feet, then the figure, fitted whole (never cropped).
    const fl = g.createRadialGradient(px + PW / 2, py + PH - 34, 4, px + PW / 2, py + PH - 34, PW * 0.42); fl.addColorStop(0, 'rgba(20,32,26,0.22)'); fl.addColorStop(1, 'rgba(20,32,26,0)')
    g.fillStyle = fl; g.fillRect(px, py + PH - 90, PW, 90)
    const pad = 18, r = Math.min((PW - pad * 2) / face.naturalWidth, (PH - pad * 2) / face.naturalHeight)
    const fw = face.naturalWidth * r, fh = face.naturalHeight * r
    g.drawImage(face, px + (PW - fw) / 2, py + PH - pad - fh, fw, fh)
    g.restore()
    g.strokeStyle = GREEN; g.lineWidth = 5; round(px + 2.5, py + 2.5, PW - 5, PH - 5, 38); g.stroke()
  }
  // Text beside the figure stays in the left column until it is below the frame, then runs full width.
  const colW = face ? px - X - 30 : W - X * 2
  const widthAt = (baseline: number) => (face && baseline - 40 < py + PH + 14 ? colW : W - X * 2)
  g.textBaseline = 'alphabetic'; g.textAlign = 'left'
  g.fillStyle = GREEN; g.font = `700 26px ${F}`
  const date = new Date(now).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }).toUpperCase()
  g.fillText(date, X, 236, colW)
  // Lead with what the player did: courses passed today make the headline; otherwise the day itself.
  const headline = passedToday ? `Passed ${passedToday} course${passedToday === 1 ? '' : 's'} today` : 'A day in my Web3 life'
  let y = 312
  g.fillStyle = INK; g.font = `800 66px ${F}`
  for (const t of wrap(g, headline, colW)) { g.fillText(t, X, y); y += 74 }
  const who = `${s.name || 'Player'}${s.username ? `  ·  @${s.username}` : ''}  ·  ${rankFor(s.xp).label}`
  g.fillStyle = SOFT; g.font = `600 28px ${F}`; g.fillText(who, X, y - 24, colW)
  // The day, first thing to last.
  y += 54
  const maxY = 1040
  if (!lines.length) {
    g.fillStyle = SOFT; g.font = `500 36px ${F}`
    for (const t of wrap(g, 'Nothing logged yet today. Walk to Campus: Zahra’s first lesson takes a minute and goes on your CV.', widthAt(y))) { g.fillText(t, X, y); y += 50 }
  }
  g.fillStyle = GREEN; g.font = `800 24px ${F}`
  if (lines.length) { g.fillText('TODAY', X, y); y += 52 }
  let shown = 0
  g.font = `500 36px ${F}`
  // Passes first (the proof), then the rest of the day in order.
  const ordered = [...lines.filter((l) => l.kind === 'skill'), ...lines.filter((l) => l.kind !== 'skill')]
  for (const l of ordered) {
    const parts = wrap(g, l.text, widthAt(y) - 40)
    if (y + (parts.length - 1) * 48 > maxY) break
    for (const [i, t] of parts.entries()) {
      if (!i && l.kind === 'skill') { g.fillStyle = GREEN; g.font = `800 30px ${F}`; g.fillText('✓', X - 2, y); g.font = `500 36px ${F}` }
      else if (!i) { g.fillStyle = GREEN; g.beginPath(); g.arc(X + 8, y - 12, 6, 0, Math.PI * 2); g.fill() }
      g.fillStyle = i ? SOFT : INK; g.fillText(t, X + 32, y); y += 48
    }
    y += 8; shown += 1
  }
  if (lines.length > shown) { g.fillStyle = MUTE; g.font = `500 28px ${F}`; g.fillText(`and ${lines.length - shown} more`, X + 32, y); y += 44 }
  y += 10
  // Closer.
  g.fillStyle = GOLD; g.font = `italic 600 34px ${F}`
  let cy = Math.min(Math.max(y + 6, 1000), 1080)
  for (const t of wrap(g, journalCloser(lines), W - X * 2)) { g.fillText(t, X, cy); cy += 44 }
  // Footer: reputation and courses (no money), and the invite code.
  const courses = Object.values(s.skills as Record<string, { passed?: boolean } | undefined>).filter((v) => v?.passed).length
  const fy = 1170
  g.strokeStyle = 'rgba(20,32,26,0.14)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X, fy - 40); g.lineTo(W - 300, fy - 40); g.stroke()
  g.fillStyle = INK; g.font = `700 30px ${F}`
  g.fillText(`★ ${s.reputation} reputation${courses ? `   ✓ ${courses} course${courses === 1 ? '' : 's'} passed` : ''}`, X, fy + 4)
  g.fillStyle = MUTE; g.font = `600 22px ${F}`
  g.fillText('LEARN WEB3 BY LIVING IT  ·  PLAY FREE AT GRINDDISTRICT.APP', X, fy + 52)
  drawQr(g, inviteLink(s.username), W - 84 - 196, 1086, 196)
  g.fillStyle = MUTE; g.font = `600 18px ${F}`; g.textAlign = 'center'
  g.fillText('SCAN TO JOIN', W - 84 - 98, 1310); g.textAlign = 'left'
  return c
}

type H = { para: (t: string, cls?: string) => HTMLElement; button: (label: string, cls: string, on: () => void) => HTMLElement }

/** True when a picture has nothing drawn in it (a portrait taken before the avatar finished loading). */
async function blank(url: string): Promise<boolean> {
  const im = await image(url)
  if (!im) return true
  const c = document.createElement('canvas'); c.width = 36; c.height = 60
  const g = c.getContext('2d', { willReadFrequently: true }); if (!g) return false
  g.drawImage(im, 0, 0, 36, 60)
  const d = g.getImageData(0, 0, 36, 60).data
  // A real figure has solid pixels; a faint shadow alone (the avatar still loading) does not count.
  let solid = 0
  for (let i = 3; i < d.length; i += 4) if (d[i]! > 200) solid += 1
  return solid < 8
}

/** The player's avatar from the game. Right after entering the city the avatar may still be loading and the shot
 *  comes out empty, so it tries again for a few seconds; with no figure the card is drawn without the frame. */
async function avatarShot(avatar: () => string | null): Promise<string | null> {
  for (let k = 0; k < 8; k++) {
    let u: string | null = null
    try { u = avatar() } catch { return null }
    if (!u) return null
    if (!(await blank(u))) return u
    await new Promise((r) => setTimeout(r, 500))
  }
  return null
}

const JOURNAL_GUARD = 'gd-journal-privacy-guard'
type JournalGuard = HTMLElement & { check?: () => void }
function journalGuard(): JournalGuard {
  if (!customElements.get(JOURNAL_GUARD)) {
    customElements.define(JOURNAL_GUARD, class extends HTMLElement {
      check?: () => void
      private current = () => this.check?.()
      private events = ['gd-auth-changed', 'storage', 'focus', 'pageshow']
      private stop?: () => void
      connectedCallback() {
        for (const event of this.events) window.addEventListener(event, this.current)
        this.stop = subscribe(this.current)
        this.current()
      }
      disconnectedCallback() {
        for (const event of this.events) window.removeEventListener(event, this.current)
        this.stop?.(); this.stop = undefined
      }
    })
  }
  return document.createElement(JOURNAL_GUARD) as JournalGuard
}

/** The established journal exporter, available as a secondary Profile action. */
export function journalNodes(h: H, say: (m: string) => void, avatar: () => string | null, isSameSave: () => boolean) {
  const box = document.createElement('div'); box.className = 'pcard journal'
  const intro = h.para('Your day in the district as a card: lessons, trades, visits and events.', 'muted')
  const wait = h.para('', 'muted'); wait.setAttribute('role', 'status')
  const guard = journalGuard(); guard.hidden = true
  let invalid = false
  const open = () => !invalid && box.isConnected && isSameSave()
  guard.check = () => {
    if (invalid || isSameSave()) return
    invalid = true
    wait.textContent = 'Reopen your own profile to share journal history.'
    box.replaceChildren(wait)
  }
  const preview = () => {
    if (!open()) return
    wait.textContent = 'Writing up your day…'
    void (async () => {
      const face = await avatarShot(() => open() ? avatar() : null)
      if (!open()) return
      const canvas = await drawJournal(Date.now(), face)
      if (!open()) return
      const s = getSave()
      const lines = journalLines(s.activities as Act[])
      const link = inviteLink(s.username)
      const post = journalPost(lines, link)
      const img = document.createElement('img'); img.className = 'pcard-img'; img.alt = 'Your day in Grind District'; img.src = canvas.toDataURL('image/png')
      const canExport = () => open() && img.isConnected
      const file = (): Promise<File | null> => new Promise((done) => canvas.toBlob((b) => done(b ? new File([b], 'grind-district-my-day.png', { type: 'image/png' }) : null), 'image/png'))
      const share = h.button('Share', 'primary', () => {
        if (!canExport()) return
        void file().then(async (f) => {
          if (!canExport()) return
          const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
          try {
            if (f && nav.canShare?.({ files: [f] })) { await nav.share({ files: [f], title: 'My day in Grind District', text: post }); return }
            if (nav.share) { await nav.share({ title: 'My day in Grind District', text: post }); return }
            await navigator.clipboard.writeText(post); if (canExport()) say('Post text copied. Save the picture to add it.')
          } catch { /* the player closed the share sheet */ }
        })
      })
      const download = () => { const a = document.createElement('a'); a.href = img.src; a.download = 'grind-district-my-day.png'; a.click() }
      const toX = h.button('Post on 𝕏', 'ghost', () => {
        if (!canExport()) return
        download()
        window.open(`https://x.com/intent/post?text=${encodeURIComponent(post)}`, '_blank', 'noopener')
        say('Picture saved: add it to your post.')
      })
      const save = h.button('Save picture', 'ghost', () => { if (!canExport()) return; download(); say('Journal card saved.') })
      const row = document.createElement('div'); row.className = 'pcard-row'; row.append(share, toX, save)
      wait.remove()
      box.append(img, row, h.para('Made from today’s activity log, by your phone’s clock. No balance, amounts or wallet are shown. The code is your invite link.', 'muted'))
    })().catch(() => { if (open()) wait.textContent = 'Could not draw the card just now. Try again in a moment.' })
  }
  box.append(guard, intro, wait)
  return { box, preview }
}
