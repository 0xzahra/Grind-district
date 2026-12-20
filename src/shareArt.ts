// The pictures players share: the city stats card and any flyer (McGrind posters today), as 1080 x 1350 portrait
// cards (the size feeds and stories show best), plus the 1200 x 630 link-preview version of a flyer. All of them
// carry the game logo, a clear call to play and a QR code to the site. Drawn on demand, nothing kept.
import qrcode from 'qrcode-generator'
import { loadPicture, SITE, type StatsShareTheme } from './sharePicture.ts'
import type { Flyer } from './posters.ts'
import { statsShareDate, statsShareMetrics, type PublicStats } from './statsPanel.ts'

const SANS = '"Inter Variable", Inter, system-ui, sans-serif'
const DISPLAY = SANS
const GOLD = '#e9cf8e', GOLD_DEEP = '#b8923f', MINT = '#3bfaa4', INK = '#f7f3ea'

async function ready(): Promise<{ logo: HTMLImageElement | null; city: HTMLImageElement | null; cityWide: HTMLImageElement | null }> {
  const fonts = ['500 20px "Inter Variable"', '700 20px "Inter Variable"', '800 20px "Inter Variable"', '900 20px "Inter Variable"']
  await Promise.race([Promise.all(fonts.map((f) => document.fonts?.load(f).catch(() => null))), new Promise((r) => setTimeout(r, 2000))])
  const [logo, city, cityWide] = await Promise.all([loadPicture('/brand/logo-new.png'), loadPicture('/brand/title-p.jpg?v=1203'), loadPicture('/brand/title-l.jpg?v=1203')])
  return { logo, city, cityWide }
}

const canvasOf = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')!] as const }
const rr = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); if (typeof g.roundRect === "function") g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h) }

/** A QR code for `link` on a white rounded tile. */
function qr(g: CanvasRenderingContext2D, link: string, x: number, y: number, size: number): void {
  const q = qrcode(0, 'M'); q.addData(link); q.make()
  const n = q.getModuleCount(), pad = Math.round(size * 0.07), cell = (size - pad * 2) / n
  g.fillStyle = '#ffffff'; rr(g, x, y, size, size, size * 0.09); g.fill()
  g.fillStyle = '#0b100d'
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) g.fillRect(x + pad + c * cell, y + pad + r * cell, Math.ceil(cell), Math.ceil(cell))
}

function logoAt(g: CanvasRenderingContext2D, logo: HTMLImageElement | null, x: number, y: number, w: number): void {
  if (logo) { g.drawImage(logo, x, y, w, (w * logo.height) / logo.width); return }
  g.fillStyle = MINT; g.font = `900 ${Math.round(w * 0.2)}px ${DISPLAY}`; g.textBaseline = 'top'; g.fillText('GRIND DISTRICT', x, y); g.textBaseline = 'alphabetic'
}

/** The gold hairline frame round a card. */
function frame(g: CanvasRenderingContext2D, w: number, h: number, inset: number): void {
  const line = g.createLinearGradient(0, 0, w, h); line.addColorStop(0, GOLD_DEEP); line.addColorStop(0.5, GOLD); line.addColorStop(1, GOLD_DEEP)
  g.strokeStyle = line; g.lineWidth = 3; rr(g, inset, inset, w - inset * 2, h - inset * 2, 34); g.stroke()
}

/** The call to play: a glass band with the words, the address and a QR code. */
function ctaBand(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, head: string, sub: string, link: string, solid = false): void {
  g.save()
  g.fillStyle = solid ? '#102d22' : 'rgba(8, 20, 14, 0.78)'; rr(g, x, y, w, h, 30); g.fill()
  g.strokeStyle = 'rgba(233, 207, 142, 0.45)'; g.lineWidth = 2; g.stroke()
  const qs = h - 48
  qr(g, link, x + w - qs - 24, y + 24, qs)
  const tx = x + 36, maxW = w - qs - 96
  g.fillStyle = INK; g.font = `800 46px ${SANS}`; g.fillText(head, tx, y + 74, maxW)
  g.fillStyle = 'rgba(247, 243, 234, 0.78)'; g.font = `500 27px ${SANS}`; g.fillText(sub, tx, y + 116, maxW)
  // The play key.
  const bw = Math.min(maxW, 380), by = y + h - 92
  const key = g.createLinearGradient(0, by, 0, by + 64); key.addColorStop(0, '#3bfaa4'); key.addColorStop(1, '#12d77c')
  g.fillStyle = '#0a7a46'; rr(g, tx, by + 5, bw, 64, 32); g.fill()
  g.fillStyle = key; rr(g, tx, by, bw, 64, 32); g.fill()
  g.fillStyle = '#04160e'; g.font = `800 28px ${SANS}`; g.textAlign = 'center'; g.fillText('grinddistrict.app  →', tx + bw / 2, by + 42)
  g.restore()
}

/** Compact, high-contrast CTA with a four-module quiet zone for camera scanning. */
function statsCta(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, light: boolean): void {
  const link = `${SITE}/?src=stats-card`
  const q = qrcode(0, 'M'); q.addData(link); q.make()
  const n = q.getModuleCount(), qSize = 150, step = Math.floor(qSize / (n + 8))
  const qx = x + w - 32 - qSize, qy = y + Math.floor((h - qSize) / 2), pad = Math.floor((qSize - n * step) / 2)
  const deck = g.createLinearGradient(x, y, x + w, y + h)
  deck.addColorStop(0, '#103a2b'); deck.addColorStop(1, '#0a231b')
  g.fillStyle = deck; rr(g, x, y, w, h, 28); g.fill()
  g.strokeStyle = light ? '#103a2b' : '#31644f'; g.lineWidth = 2; g.stroke()
  g.fillStyle = '#ffffff'; rr(g, qx, qy, qSize, qSize, 13); g.fill()
  g.fillStyle = '#0b100d'
  for (let row = 0; row < n; row++) for (let col = 0; col < n; col++) {
    if (q.isDark(row, col)) g.fillRect(qx + pad + col * step, qy + pad + row * step, step, step)
  }
  const tx = x + 42, max = qx - tx - 20
  g.fillStyle = MINT; g.font = `800 23px ${SANS}`; g.fillText('PLAY FREE', tx, y + 50, max)
  g.fillStyle = INK; g.font = `800 41px ${SANS}`; g.fillText('Enter the city', tx, y + 104, max)
  g.fillStyle = '#b8d3c4'; g.font = `600 26px ${SANS}`; g.fillText('grinddistrict.app', tx, y + 146, max)
}

/** The public stats portrait. Use the real city as the masthead and let three public figures lead. */
export async function statsShareArt(st: PublicStats | null, theme: StatsShareTheme = 'dark'): Promise<HTMLCanvasElement> {
  const { logo, city } = await ready()
  const W = 1080, H = 1350, bodyY = 592, x = 70, width = W - x * 2
  const [c, g] = canvasOf(W, H)
  const light = theme === 'light'
  const ink = light ? '#122d24' : '#f7f3ea', muted = light ? '#52675d' : '#b5c8bd', accent = light ? '#136045' : '#90ecc0'
  const line = light ? '#c7d6cc' : '#345346'
  const body = g.createLinearGradient(0, bodyY, W, H)
  body.addColorStop(0, light ? '#f7f9f4' : '#0c2119'); body.addColorStop(1, light ? '#edf4ee' : '#081610')
  g.fillStyle = body; g.fillRect(0, 0, W, H)

  // Keep the waterfront, elevated tram and campus in the frame. A directional scrim protects type without hiding the city.
  g.save(); g.beginPath(); g.rect(0, 0, W, bodyY); g.clip()
  g.fillStyle = '#14352c'; g.fillRect(0, 0, W, bodyY)
  if (city) {
    const k = Math.max(W / city.width, bodyY / city.height)
    g.drawImage(city, (W - city.width * k) / 2, -145, city.width * k, city.height * k)
  }
  const mast = g.createLinearGradient(0, 0, 0, bodyY)
  mast.addColorStop(0, 'rgba(3,17,15,0.46)'); mast.addColorStop(0.43, 'rgba(3,17,15,0.07)'); mast.addColorStop(0.65, 'rgba(3,17,15,0.48)'); mast.addColorStop(1, 'rgba(3,17,15,0.94)')
  g.fillStyle = mast; g.fillRect(0, 0, W, bodyY)
  const wash = g.createLinearGradient(0, 0, W, 0)
  wash.addColorStop(0, 'rgba(2,17,14,0.46)'); wash.addColorStop(1, 'rgba(2,17,14,0)')
  g.fillStyle = wash; g.fillRect(0, 0, W, bodyY)
  g.restore()
  g.fillStyle = light ? '#a9c5b5' : '#417157'; g.fillRect(0, bodyY, W, 2)
  frame(g, W, H, 26)
  logoAt(g, logo, x, 65, 210)

  const pill = `CITY STATS  ·  ${statsShareDate(st?.checkedAt)}`
  g.font = `800 22px ${SANS}`
  const pw = g.measureText(pill).width + 62, px = W - x - pw
  g.fillStyle = 'rgba(5, 26, 20, 0.84)'; rr(g, px, 72, pw, 52, 26); g.fill()
  g.strokeStyle = 'rgba(227, 207, 151, 0.7)'; g.lineWidth = 1.5; g.stroke()
  g.fillStyle = GOLD; g.beginPath(); g.arc(px + 23, 98, 5, 0, Math.PI * 2); g.fill()
  g.fillStyle = INK; g.fillText(pill, px + 39, 106)

  g.fillStyle = INK; g.font = `900 88px ${SANS}`; g.fillText('Grind District', x, 427, width)
  g.fillStyle = GOLD; g.fillText('in numbers.', x, 516, width)
  g.fillStyle = '#e1ede6'; g.font = `550 27px ${SANS}`
  g.fillText('A free 3D city where people learn Web3 together.', x, 555, width)

  const { hero, context } = statsShareMetrics(st)
  const measured = hero.some((m) => m.count !== null) || context.length > 0
  g.fillStyle = accent; g.font = `800 25px ${SANS}`; g.fillText('ALL-TIME TOTALS', x, 663)
  g.strokeStyle = line; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 682); g.lineTo(x + width, 682); g.stroke()
  if (!measured) {
    g.fillStyle = light ? '#fff' : '#152d23'; rr(g, x, 719, width, 308, 28); g.fill()
    g.strokeStyle = line; g.lineWidth = 2; g.stroke()
    g.fillStyle = ink; g.font = `800 45px ${SANS}`; g.fillText('City totals are unavailable', x + 46, 844, width - 92)
    g.fillStyle = muted; g.font = `550 29px ${SANS}`; g.fillText('You can still explore and play in your browser.', x + 46, 909, width - 92)
  } else {
    const gap = 18, tw = (width - gap * 2) / 3, top = 715, missing = hero.some((m) => m.count === null)
    const th = context.length ? 225 : 297
    hero.forEach(({ label, value, count }, i) => {
      const tx = x + i * (tw + gap), middle = tx + tw / 2
      g.save(); g.textAlign = 'center'
      g.fillStyle = light ? (i === 0 ? '#e2f3e9' : '#fff') : (i === 0 ? '#13382a' : '#152b22'); rr(g, tx, top, tw, th, 27); g.fill()
      g.strokeStyle = i === 0 ? (light ? '#9abdaa' : '#438164') : line; g.lineWidth = 2; g.stroke()
      g.fillStyle = i === 0 ? accent : ink; g.font = `900 ${value.length > 6 ? 69 : 81}px ${SANS}`
      g.fillText(value, middle, top + th / 2 + 10, tw - 44)
      g.fillStyle = count === null ? muted : ink; g.font = `750 25px ${SANS}`
      g.fillText(label, middle, top + th / 2 + 59, tw - 40)
      if (count === null && !context.length) {
        g.fillStyle = muted; g.font = `550 19px ${SANS}`; g.fillText('Not available', middle, top + th / 2 + 90, tw - 40)
      }
      g.restore()
    })
    if (context.length) {
      // One or two optional figures read as a single row, not as another dashboard.
      const height = 85, y = 972, rw = width / context.length
      g.fillStyle = light ? '#e8f0e9' : '#10281e'; rr(g, x, y, width, height, 20); g.fill()
      context.forEach(({ label, value }, i) => {
        const mid = x + (i + 0.5) * rw
        g.save(); g.textAlign = 'center'; g.fillStyle = muted; g.font = `650 26px ${SANS}`
        const lw = g.measureText(label).width
        g.font = `850 36px ${SANS}`
        const vw = g.measureText(value).width, left = mid - (lw + vw + 24) / 2
        g.textAlign = 'left'; g.fillStyle = ink; g.fillText(value, left, y + 55)
        g.fillStyle = muted; g.font = `650 26px ${SANS}`; g.fillText(label, left + vw + 24, y + 53); g.restore()
      })
      if (context.length === 2) {
        g.strokeStyle = line; g.lineWidth = 2; g.beginPath(); g.moveTo(x + rw, y + 21); g.lineTo(x + rw, y + height - 21); g.stroke()
      }
      if (missing) {
        g.fillStyle = muted; g.font = `550 20px ${SANS}`; g.fillText('—  Not available in this snapshot', x, 1083)
      }
    }
  }
  statsCta(g, x, 1107, width, 177, light)
  return c
}

/** Paint a flyer into a box (fit, centred), with a soft shadow and a thin print border. */
function placeFlyer(g: CanvasRenderingContext2D, f: Flyer, bx: number, by: number, bw: number, bh: number): { x: number; y: number; w: number; h: number } {
  const k = Math.min(bw / f.w, bh / f.h), w = f.w * k, h = f.h * k, x = bx + (bw - w) / 2, y = by + (bh - h) / 2
  g.save()
  g.shadowColor = 'rgba(0, 0, 0, 0.55)'; g.shadowBlur = 50; g.shadowOffsetY = 24
  g.fillStyle = '#f7f3ea'; g.fillRect(x - 10, y - 10, w + 20, h + 20)
  g.restore()
  g.save(); g.translate(x, y); g.scale(k, k); f.paint(g); g.restore()
  return { x, y, w, h }
}

/** Background for a flyer card: the McGrind greens with a light behind the poster. */
function flyerBack(g: CanvasRenderingContext2D, W: number, H: number, cx: number, cy: number): void {
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#08281a'); bg.addColorStop(0.55, '#0b3a25'); bg.addColorStop(1, '#04140c')
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  g.fillStyle = 'rgba(23, 247, 144, 0.05)'; for (let k = -10; k < 40; k++) { g.save(); g.translate(k * 70, 0); g.rotate(0.35); g.fillRect(0, -200, 24, H + 400); g.restore() }
  const glow = g.createRadialGradient(cx, cy, 20, cx, cy, Math.max(W, H) * 0.55); glow.addColorStop(0, 'rgba(233, 207, 142, 0.28)'); glow.addColorStop(1, 'rgba(233, 207, 142, 0)')
  g.fillStyle = glow; g.fillRect(0, 0, W, H)
}

/** A flyer as a 1080 x 1350 card to share: the poster itself, then the logo and the call to play. */
export async function flyerShareArt(f: Flyer): Promise<HTMLCanvasElement> {
  const { logo } = await ready()
  const W = 1080, H = 1350
  const [c, g] = canvasOf(W, H)
  const portrait = f.h > f.w
  const box = portrait ? { x: 250, y: 90, w: 580, h: 870 } : { x: 70, y: 200, w: 940, h: 560 }
  flyerBack(g, W, H, W / 2, box.y + box.h / 2)
  frame(g, W, H, 26)
  if (!portrait) logoAt(g, logo, 70, 70, 200)
  placeFlyer(g, f, box.x, box.y, box.w, box.h)
  if (!portrait) { g.fillStyle = INK; g.font = `900 52px ${DISPLAY}`; g.fillText('Seen in Grind District', 70, 870, W - 140) }
  ctaBand(g, 70, 1000, W - 140, 290, 'Work a shift in Grind District', 'A free 3D city where you learn Web3', `${SITE}/p/${f.id}`)
  if (portrait) logoAt(g, logo, 56, 70, 160)
  return c
}

/** A flyer's 1200 x 630 link preview (what X, Farcaster and chats show for /p/<id>). */
export async function flyerPreviewArt(f: Flyer): Promise<HTMLCanvasElement> {
  const { logo } = await ready()
  const W = 1200, H = 630
  const [c, g] = canvasOf(W, H)
  const portrait = f.h > f.w
  const box = portrait ? { x: 70, y: 40, w: 370, h: 550 } : { x: 50, y: 150, w: 600, h: 330 }
  flyerBack(g, W, H, box.x + box.w / 2, H / 2)
  frame(g, W, H, 18)
  placeFlyer(g, f, box.x, box.y, box.w, box.h)
  const tx = portrait ? 500 : 700, tw = W - tx - 60
  logoAt(g, logo, tx, 64, 190)
  g.fillStyle = INK; g.font = `900 ${portrait ? 50 : 40}px ${DISPLAY}`
  const words = f.title.replace(/^McGrind:\s*/, '').split(' ')
  let line = '', y = 250
  for (const w of words) { const t = line ? `${line} ${w}` : w; if (g.measureText(t).width > tw && line) { g.fillText(line, tx, y); line = w; y += 58 } else line = t }
  if (line) g.fillText(line, tx, y)
  g.fillStyle = 'rgba(247, 243, 234, 0.82)'; g.font = `500 26px ${SANS}`; g.fillText('McGrind is hiring in Grind District,', tx, y + 56, tw); g.fillText('a free 3D city where you learn Web3.', tx, y + 90, tw)
  const by = H - 128
  const key = g.createLinearGradient(0, by, 0, by + 64); key.addColorStop(0, '#3bfaa4'); key.addColorStop(1, '#12d77c')
  g.fillStyle = '#0a7a46'; rr(g, tx, by + 5, 360, 64, 32); g.fill(); g.fillStyle = key; rr(g, tx, by, 360, 64, 32); g.fill()
  g.fillStyle = '#04160e'; g.font = `800 27px ${SANS}`; g.textAlign = 'center'; g.fillText('Play free  →', tx + 180, by + 42)
  return c
}
