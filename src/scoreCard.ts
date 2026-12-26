// Shareable Score Card for Scam Inbox. 100% client-side: the 1200x630 PNG is drawn on an offscreen
// HTML5 canvas from the player's real result, then downloaded or shared as text. No server calls.

export type ScoreCardData = {
  challenge: string
  /** Cases closed so far, and how many cases the challenge has. */
  cleared: number
  total: number
  /** Cases answered safely on the very first pick. null when it was not recorded (finished before tracking existed). */
  firstTry: number | null
  complete: boolean
}

const W = 1200, H = 630
const FONT = '"Inter Variable", Inter, system-ui, -apple-system, "Segoe UI", sans-serif'
const DISPLAY = '"Archivo Black", "Inter Variable", Inter, system-ui, sans-serif'
const SITE = 'https://www.grinddistrict.app/'

export function scoreVerdict(d: ScoreCardData): string {
  if (!d.complete) return d.cleared === 1 ? 'First case closed' : 'On the case'
  if (d.firstTry === null) return 'Inbox cleared'
  if (d.firstTry === d.total) return 'Sharp eye'
  if (d.firstTry >= Math.ceil(d.total * 2 / 3)) return 'Careful checker'
  return 'Learned by checking'
}

export function scoreLine(d: ScoreCardData): string {
  if (d.firstTry !== null) return d.firstTry + ' of ' + d.total + ' right on the first try'
  return d.cleared + ' of ' + d.total + ' cases closed'
}

export function shareText(d: ScoreCardData): string {
  if (!d.complete) {
    return 'I closed ' + d.cleared + ' of ' + d.total + ' scam cases in the Grind District Scam Inbox, and the next ones unlock tomorrow. Think you would spot the fake invite? Try the free 3D learning city: ' + SITE
  }
  if (d.firstTry !== null) {
    return 'I cleared the Grind District Scam Inbox and got ' + d.firstTry + ' of ' + d.total + ' scam cases right on the first try. Think you can beat my score? Try the free 3D learning city: ' + SITE
  }
  return 'I cleared all ' + d.total + ' scam cases in the Grind District Scam Inbox. Think you can spot every fake message? Try the free 3D learning city: ' + SITE
}

let logoPromise: Promise<HTMLImageElement | null> | null = null
function loadLogo() {
  if (!logoPromise) logoPromise = new Promise(resolve => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = '/brand/logo-new.png'
  })
  return logoPromise
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath()
  g.moveTo(x + r, y)
  g.arcTo(x + w, y, x + w, y + h, r)
  g.arcTo(x + w, y + h, x, y + h, r)
  g.arcTo(x, y + h, x, y, r)
  g.arcTo(x, y, x + w, y, r)
  g.closePath()
}

export async function drawScoreCard(d: ScoreCardData): Promise<HTMLCanvasElement> {
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const g = c.getContext('2d')!
  try { await (document as Document & { fonts?: FontFaceSet }).fonts?.ready } catch { /* system fonts */ }
  const logo = await loadLogo()

  // Background: deep green with a soft glow, high contrast white type.
  const bg = g.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#07140f'); bg.addColorStop(1, '#0f3a28')
  g.fillStyle = bg; g.fillRect(0, 0, W, H)
  const glow = g.createRadialGradient(930, 300, 20, 930, 300, 520)
  glow.addColorStop(0, 'rgba(47,224,143,0.30)'); glow.addColorStop(1, 'rgba(47,224,143,0)')
  g.fillStyle = glow; g.fillRect(0, 0, W, H)
  g.fillStyle = '#2fe08f'; g.fillRect(0, 0, 18, H)

  // Header: green shrimp logo and wordmark.
  let textX = 80
  if (logo) {
    const lh = 104, lw = Math.round(lh * logo.naturalWidth / logo.naturalHeight)
    g.drawImage(logo, 76, 50, lw, lh)
    textX = 76 + lw + 22
  }
  g.textBaseline = 'alphabetic'
  g.fillStyle = '#ffffff'; g.font = '400 46px ' + DISPLAY
  g.fillText('GRIND DISTRICT', textX, 118)
  g.fillStyle = '#9ff0c8'; g.font = '600 24px ' + FONT
  g.fillText('A playable 3D learning city', textX, 150)

  // Challenge label pill.
  const label = d.challenge.toUpperCase() + (d.complete ? '  ·  CHALLENGE COMPLETE' : '  ·  IN PROGRESS')
  g.font = '700 24px ' + FONT
  const lw2 = g.measureText(label).width
  g.fillStyle = 'rgba(47,224,143,0.16)'
  roundRect(g, 80, 206, lw2 + 44, 50, 25); g.fill()
  g.strokeStyle = 'rgba(47,224,143,0.7)'; g.lineWidth = 2; g.stroke()
  g.fillStyle = '#b8f5d6'; g.fillText(label, 102, 240)

  // Big score.
  const big = d.firstTry !== null ? d.firstTry + '/' + d.total : d.cleared + '/' + d.total
  g.fillStyle = '#ffffff'; g.font = '400 168px ' + DISPLAY
  g.fillText(big, 76, 440)
  const bigW = g.measureText(big).width
  g.fillStyle = '#d7fbe8'; g.font = '600 34px ' + FONT
  g.fillText(d.firstTry !== null ? 'right on the' : 'cases', 76 + bigW + 28, 392)
  g.fillText(d.firstTry !== null ? 'first try' : 'closed', 76 + bigW + 28, 434)

  // Verdict.
  g.fillStyle = '#2fe08f'; g.font = '400 54px ' + DISPLAY
  g.fillText(scoreVerdict(d), 80, 522)
  if (d.firstTry !== null) {
    g.fillStyle = '#cfeede'; g.font = '500 26px ' + FONT
    g.fillText(d.cleared + ' of ' + d.total + ' cases closed', 80, 562)
  }

  // Right side: case ticks.
  const cx = 880, cy = 318, gap = 118
  for (let i = 0; i < d.total; i++) {
    const x = cx + (i - (d.total - 1) / 2) * gap
    const done = i < d.cleared
    g.beginPath(); g.arc(x, cy, 44, 0, Math.PI * 2)
    g.fillStyle = done ? '#2fe08f' : 'rgba(255,255,255,0.08)'; g.fill()
    g.lineWidth = 3; g.strokeStyle = done ? '#2fe08f' : 'rgba(255,255,255,0.35)'; g.stroke()
    g.lineWidth = 8; g.lineCap = 'round'; g.lineJoin = 'round'
    g.strokeStyle = done ? '#062015' : 'rgba(255,255,255,0.45)'
    g.beginPath()
    if (done) { g.moveTo(x - 19, cy + 1); g.lineTo(x - 5, cy + 15); g.lineTo(x + 21, cy - 14) }
    else { g.moveTo(x - 12, cy); g.lineTo(x + 12, cy) }
    g.stroke()
    g.fillStyle = '#e6fff2'; g.font = '600 22px ' + FONT; g.textAlign = 'center'
    g.fillText('Case ' + (i + 1), x, cy + 82)
    g.textAlign = 'left'
  }

  // Footer.
  g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(80, 580, W - 160, 2)
  g.fillStyle = '#ffffff'; g.font = '700 28px ' + FONT
  g.fillText('grinddistrict.app', 80, 614)
  g.fillStyle = '#b8f5d6'; g.font = '500 22px ' + FONT; g.textAlign = 'right'
  g.fillText('ZU LABS LTD, RC 10060779', W - 80, 613)
  g.textAlign = 'left'
  return c
}

const toBlob = (c: HTMLCanvasElement) => new Promise<Blob | null>(res => c.toBlob(res, 'image/png'))

/** Builds the score card UI: preview image plus Download (PNG) and Copy Share Text buttons. */
export function scoreCardPanel(d: ScoreCardData): HTMLElement {
  const panel = document.createElement('section')
  panel.className = 'gd-scorecard'
  panel.setAttribute('aria-label', 'Shareable score card')
  const head = document.createElement('p')
  head.className = 'gd-scorecard-title'
  head.textContent = 'Your shareable score card'
  const img = document.createElement('img')
  img.className = 'gd-scorecard-preview'
  img.width = W; img.height = H
  img.alt = 'Grind District ' + d.challenge + ' score card: ' + scoreLine(d) + ', ' + scoreVerdict(d)
  const actions = document.createElement('div')
  actions.className = 'gd-scorecard-actions'
  const dl = document.createElement('button')
  dl.type = 'button'; dl.className = 'gd-pg-action gd-pg-primary gd-scorecard-download'
  dl.textContent = 'Download Score Card (PNG)'
  const copy = document.createElement('button')
  copy.type = 'button'; copy.className = 'gd-pg-action gd-scorecard-copy'
  copy.textContent = 'Copy Share Text'
  const status = document.createElement('p')
  status.className = 'gd-scorecard-status'
  status.setAttribute('role', 'status')
  actions.append(dl, copy)
  panel.append(head, img, actions, status)

  let canvasPromise: Promise<HTMLCanvasElement> | null = null
  const canvas = () => (canvasPromise ??= drawScoreCard(d))
  void canvas().then(c => { img.src = c.toDataURL('image/png') }).catch(() => { img.hidden = true })

  dl.onclick = async () => {
    try {
      const blob = await toBlob(await canvas())
      if (!blob) throw new Error('no blob')
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'grind-district-scam-inbox-score-card.png'
      document.body.append(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(url), 4000)
      status.textContent = 'Score card saved as a PNG image.'
    } catch { status.textContent = 'Could not save the image. Press and hold the card to save it instead.' }
  }

  const text = shareText(d)
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(text)
      status.textContent = 'Share text copied. Paste it anywhere to dare a friend.'
      return
    } catch { /* fall through */ }
    try {
      const nav = navigator as Navigator & { share?: (data: ShareData) => Promise<void> }
      if (nav.share) { await nav.share({ text }); status.textContent = 'Share text ready.'; return }
    } catch { /* fall through */ }
    try {
      const ta = document.createElement('textarea')
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0'
      document.body.append(ta); ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      status.textContent = ok ? 'Share text copied. Paste it anywhere to dare a friend.' : text
    } catch { status.textContent = text }
  }
  return panel
}
