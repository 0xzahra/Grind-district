// The graphics for these three keepsakes are local canvas artwork. This renderer
// takes the public occasion kind and an avatar snapshot, never a birthday date,
// age, player ID, name, wallet, profile record, or activity history.
import { drawQr } from './photoCard.ts'
import '@fontsource/cormorant-garamond/latin-600.css'

export const CELEBRATION_URL = 'https://www.grinddistrict.app/'
export type CelebrationKind = 'bitcoin-genesis' | 'ethereum-genesis' | 'birthday'
type Design = {
  title: readonly [string, string]
  label: string
  series: string
  motif: string
  plaque: string
  story: string
  caption: string
  base: string
  mid: string
  light: string
  ink: string
  accent: string
  subdued: string
}
export const CELEBRATION_DESIGNS = {
  // Bitcoin Core chainparams.cpp includes the contemporaneous bank-bailout headline.
  'bitcoin-genesis': {
    title: ['Bitcoin', 'Genesis'],
    label: 'Bitcoin Genesis Day',
    series: 'WEB3 MILESTONE  /  03 JAN 2009',
    motif: '01 / ARCHIVE',
    plaque: 'THE FIRST BLOCK',
    story: 'Bitcoin’s first block started its chain. It included a newspaper headline about a bank bailout.',
    caption: 'Bitcoin Genesis Day, from my city in Grind District.',
    base: '#100d12', mid: '#3d221e', light: '#895127', ink: '#fff2dc', accent: '#ffc383', subdued: '#e3c3a3',
  },
  // Ethereum Foundation, “Ethereum Launches,” July 30, 2015.
  'ethereum-genesis': {
    title: ['Ethereum', 'goes live'],
    label: 'Ethereum’s birthday',
    series: 'WEB3 MILESTONE  /  30 JUL 2015',
    motif: '02 / ARCHIVE',
    plaque: 'FRONTIER RELEASE',
    story: 'Ethereum’s genesis block marked the launch of Frontier, its first live release.',
    caption: 'Ethereum’s Frontier launch, celebrated in Grind District.',
    base: '#101126', mid: '#29264e', light: '#6157b6', ink: '#f3efff', accent: '#ccc4ff', subdued: '#ddd5fd',
  },
  birthday: {
    title: ['Happy', 'birthday!'],
    label: 'Your birthday',
    series: 'A CITY CELEBRATION',
    motif: 'FOR YOU',
    plaque: 'YOUR DAY IN THE CITY',
    story: 'Here’s to your next chapter.',
    caption: 'A birthday in Grind District.',
    base: '#f8edd7', mid: '#d9e8ce', light: '#a1cfaf', ink: '#183329', accent: '#28664f', subdued: '#345646',
  },
} satisfies Record<CelebrationKind, Design>

const W = 1080
const H = 1350
const serif = '"Cormorant Garamond", Georgia, serif'
const sans = '"Inter Variable", Inter, system-ui, sans-serif'
const kappa = Math.PI * 2
const portraitPattern = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/
export class CelebrationAvatarUnavailable extends Error {}

function image(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const pic = new Image()
    const timer = window.setTimeout(() => reject(Error('Could not load picture')), 6000)
    pic.onload = () => { window.clearTimeout(timer); resolve(pic) }
    pic.onerror = () => { window.clearTimeout(timer); reject(Error('Could not load picture')) }
    pic.src = src
  })
}
function avatarCutout(pic: HTMLImageElement) {
  const { naturalWidth: w, naturalHeight: h } = pic
  if (!w || !h || w * h > 2_500_000) throw new CelebrationAvatarUnavailable()
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })
  if (!g) throw new CelebrationAvatarUnavailable()
  g.drawImage(pic, 0, 0)
  const pixels = g.getImageData(0, 0, w, h)
  const { data } = pixels
  let x0 = w, y0 = h, x1 = -1, y1 = -1
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, alpha = data[i + 3]!
    if (alpha) {
      const r = data[i]!, green = data[i + 1]!, b = data[i + 2]!
      // A neutral studio fill on the avatar only. Taper the lift at highlights
      // so light fabric stays detailed; use one factor to preserve the hue
      // and leave the original alpha untouched.
      const level = Math.max(r, green, b) / 255
      const fill = 1 + .24 * (1 - level ** 3)
      data[i] = r * fill; data[i + 1] = green * fill; data[i + 2] = b * fill
    }
    if (alpha < 122) continue
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y)
  }
  // The source is the game's transparent standing portrait. If a pose was
  // cropped, scaling that shot would still clip it; ask for a fresh capture.
  if (x0 < 2 || y0 < 2 || x1 >= w - 2 || y1 >= h - 2 || x1 - x0 < 12 || y1 - y0 < 24) throw new CelebrationAvatarUnavailable()
  const pad = 4
  const x = Math.max(0, x0 - pad), y = Math.max(0, y0 - pad)
  g.putImageData(pixels, 0, 0)
  return { image: c, bounds: [x, y, Math.min(w, x1 + pad + 1) - x, Math.min(h, y1 + pad + 1) - y] as const }
}
function font(g: CanvasRenderingContext2D, size: number, weight: number, color: string, family = sans) {
  g.fillStyle = color; g.font = `${weight} ${size}px ${family}`
}
function poly(g: CanvasRenderingContext2D, points: ReadonlyArray<readonly [number, number]>, color: string) {
  const first = points[0]
  if (!first) return
  g.beginPath(); g.moveTo(first[0], first[1])
  for (const [x, y] of points.slice(1)) g.lineTo(x, y)
  g.closePath(); g.fillStyle = color; g.fill()
}
function line(g: CanvasRenderingContext2D, x: number, y: number, x2: number, y2: number) {
  g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke()
}
function tracked(g: CanvasRenderingContext2D, text: string, x: number, y: number, tracking: number) {
  for (const ch of text) { g.fillText(ch, x, y); x += g.measureText(ch).width + tracking }
}
function paragraph(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number) {
  let current = ''
  for (const word of text.split(' ')) {
    const candidate = current ? current + ' ' + word : word
    if (current && g.measureText(candidate).width > max) {
      g.fillText(current, x, y); y += 41; current = word
    } else { current = candidate }
  }
  if (current) g.fillText(current, x, y)
}
function star(g: CanvasRenderingContext2D, x: number, y: number, s: number, color: string) {
  poly(g, [[x, y - s], [x + s * .22, y - s * .22], [x + s, y], [x + s * .22, y + s * .22],
    [x, y + s], [x - s * .22, y + s * .22], [x - s, y], [x - s * .22, y - s * .22]], color)
}
function archiveMotif(g: CanvasRenderingContext2D, kind: Exclude<CelebrationKind, 'birthday'>, d: Design) {
  g.save(); g.translate(781, 716)
  g.globalAlpha = .28; g.strokeStyle = d.accent; g.lineWidth = 1
  for (const r of [207, 228, 254]) { g.beginPath(); g.arc(0, -31, r, 0, kappa); g.stroke() }
  for (let i = 0; i < 32; i++) { const theta = i * kappa / 32; line(g, 239 * Math.cos(theta), -31 + 239 * Math.sin(theta), 247 * Math.cos(theta), -31 + 247 * Math.sin(theta)) }
  g.globalAlpha = .14
  if (kind === 'bitcoin-genesis') {
    g.rotate(-.15); g.textAlign = 'center'; font(g, 350, 750, d.accent); g.fillText('₿', 0, 81)
  } else {
    poly(g, [[0, -242], [-128, -31], [0, 46]], '#d5ddff')
    poly(g, [[0, -242], [128, -31], [0, 46]], '#baaaff')
    poly(g, [[0, 67], [-128, -9], [0, 155], [128, -9]], '#c1a8ff')
  }
  g.restore()
}
function cakeArt(g: CanvasRenderingContext2D) {
  // A small, custom-drawn city bakery cake; the candles are decoration, not age.
  const cx = 304, top = 799
  g.save()
  g.fillStyle = '#274b36'; g.globalAlpha = .14
  g.beginPath(); g.ellipse(cx, 1076, 211, 41, 0, 0, kappa); g.fill(); g.globalAlpha = 1
  g.fillStyle = '#f6eddb'; g.beginPath(); g.ellipse(cx, 1044, 200, 42, 0, 0, kappa); g.fill()
  g.strokeStyle = '#ac9168'; g.lineWidth = 2; g.stroke()
  const tier = (x: number, y: number, w: number, h: number, edge: string, topColor: string) => {
    const fill = g.createLinearGradient(x, y, x + w, y)
    fill.addColorStop(0, edge); fill.addColorStop(.35, topColor); fill.addColorStop(1, edge)
    g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, 19); g.fill()
    g.fillStyle = topColor; g.beginPath(); g.ellipse(x + w / 2, y + 6, w / 2, 30, 0, 0, kappa); g.fill()
    g.fillStyle = '#fff4df'
    for (let i = 0; i < 8; i++) {
      const dx = x + w * (.13 + i * .106), dy = y + 16 + (i % 3) * 6
      g.beginPath(); g.ellipse(dx, dy, 7, 17, .13, 0, kappa); g.fill()
    }
  }
  tier(cx - 161, top + 141, 322, 90, '#be6567', '#fcc8ae')
  tier(cx - 128, top + 82, 256, 75, '#b0874c', '#f5da9d')
  tier(cx - 85, top + 29, 170, 70, '#639d83', '#c6e0ad')
  for (const [i, x] of [cx - 44, cx, cx + 44].entries()) {
    const y = top - (i === 1 ? 28 : 13)
    g.fillStyle = i === 1 ? '#995775' : '#285a47'
    g.beginPath(); g.roundRect(x - 5, y, 10, top + 35 - y, 4); g.fill()
    g.strokeStyle = '#fff3de'; g.lineWidth = 2
    for (let z = y + 7; z < top + 30; z += 9) line(g, x - 4, z + 2, x + 4, z - 2)
    poly(g, [[x, y - 34], [x + 10, y - 15], [x, y - 7], [x - 8, y - 16]], '#c98435')
    poly(g, [[x + 1, y - 23], [x + 5, y - 15], [x, y - 10], [x - 4, y - 16]], '#ffe8aa')
  }
  g.restore()
}
export async function drawCelebrationPicture(kind: CelebrationKind, portrait: string | null) {
  if (!portrait || portrait.length > 5_000_000 || !portraitPattern.test(portrait)) throw new CelebrationAvatarUnavailable()
  const d = CELEBRATION_DESIGNS[kind]
  const [body, logo] = await Promise.all([
    image(portrait).catch(() => { throw new CelebrationAvatarUnavailable() }),
    image('/brand/logo-new.webp'),
    document.fonts?.load('600 134px "Cormorant Garamond"').catch(() => undefined),
  ])
  const cutout = avatarCutout(body)
  const [sx, sy, sw, sh] = cutout.bounds
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')
  if (!g) throw Error('Canvas unavailable')
  const birthday = kind === 'birthday'
  const background = g.createLinearGradient(32, 97, 1045, 1145)
  background.addColorStop(0, d.base); background.addColorStop(.62, d.mid); background.addColorStop(1, d.base)
  g.fillStyle = background; g.fillRect(0, 0, W, H)
  g.save()
  g.globalAlpha = birthday ? .81 : .78
  const stage = g.createRadialGradient(792, 755, 35, 792, 755, 468)
  stage.addColorStop(0, d.light); stage.addColorStop(1, 'transparent')
  g.fillStyle = stage; g.fillRect(250, 230, 830, 915); g.restore()

  // Fine original paper/foil detail, deterministic on every export.
  g.save(); g.globalAlpha = birthday ? .21 : .24; g.strokeStyle = d.accent; g.lineWidth = 2
  g.beginPath(); g.roundRect(39, 39, 1002, 1272, 28); g.stroke()
  for (const [x, y, s] of [[480, 852, 13], [561, 746, 19], [968, 407, 21], [945, 917, 11], [633, 1048, 17], [102, 1030, 8], [423, 749, 10]] as const) star(g, x, y, s, d.accent)
  g.restore()
  if (birthday) {
    g.save(); g.strokeStyle = '#437257'; g.globalAlpha = .17; g.lineWidth = 1.5
    for (const r of [181, 218, 245]) { g.beginPath(); g.ellipse(789, 731, r, r * 1.22, Math.PI * .12, 0, kappa); g.stroke() }
    g.restore()
    cakeArt(g)
  } else archiveMotif(g, kind, d)

  g.strokeStyle = d.accent; g.globalAlpha = .37; g.lineWidth = 1
  line(g, 78, 159, 1000, 159); line(g, 78, 1114, 1000, 1114); g.globalAlpha = 1
  font(g, 22, 730, d.accent); tracked(g, d.series, 78, 128, 2.7)
  g.textAlign = 'right'; g.fillText(d.motif, 1000, 128); g.textAlign = 'left'
  // Set the text first and keep it in its own measured column so an unusually
  // tall or wide outfit never covers the title or explanation.
  const titleSize = 132
  font(g, titleSize, 600, d.ink, serif)
  for (const [i, text] of d.title.entries()) {
    const fit = Math.min(1, 725 / Math.max(1, g.measureText(text).width))
    g.save(); g.translate(73, 304 + i * 115); g.scale(fit, 1); g.fillText(text, 0, 0); g.restore()
  }

  g.save(); g.globalAlpha = .68; g.strokeStyle = d.accent; g.lineWidth = 2
  line(g, 80, 503, 188, 503); g.restore()
  font(g, 24, 760, d.accent); tracked(g, d.plaque, 81, 558, 2)
  font(g, birthday ? 38 : 32, 500, d.subdued)
  paragraph(g, d.story, 81, 619, birthday ? 370 : 429)

  const k = Math.min(676 / sh, 365 / sw)
  const aw = sw * k, ah = sh * k, centerX = 791, footY = 1084
  g.save()
  g.fillStyle = birthday ? '#17342b' : '#0a070b'; g.globalAlpha = .30
  g.beginPath(); g.ellipse(centerX, footY - 4, Math.max(aw * .53, 67), 24, 0, 0, kappa); g.fill()
  g.globalAlpha = 1; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'
  g.shadowColor = birthday ? '#27483965' : '#03020b99'; g.shadowBlur = 28; g.shadowOffsetY = 7
  g.drawImage(cutout.image, sx, sy, sw, sh, centerX - aw / 2, footY - ah, aw, ah)
  g.restore()

  g.fillStyle = '#12251a'; g.beginPath(); g.roundRect(60, 1147, 960, 144, 26); g.fill()
  const logoSize = Math.min(166 / logo.naturalWidth, 95 / logo.naturalHeight)
  g.drawImage(logo, 87, 1219 - logo.naturalHeight * logoSize / 2, logo.naturalWidth * logoSize, logo.naturalHeight * logoSize)
  font(g, 34, 670, '#faf5e7'); g.fillText('grinddistrict.app', 279, 1228)
  font(g, 19, 520, '#bdcfbf'); tracked(g, 'PLAY IN YOUR BROWSER', 280, 1262, 1.9)
  drawQr(g, CELEBRATION_URL, 871, 1160, 119)
  return c
}
