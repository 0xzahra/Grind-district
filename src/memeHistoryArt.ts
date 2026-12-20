import { loadPicture } from './sharePicture.ts'
import type { MemeHistory } from './memeHistoryData.ts'

const SANS = '"Inter Variable", Inter, system-ui, sans-serif'
const W = 1080, H = 1350, X = 80, BODY_W = W - X * 2
const rule = (g: CanvasRenderingContext2D, y: number, color: string) => { g.fillStyle = color; g.fillRect(X, y, BODY_W, 2) }
const write = (g: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, px: number, weight: number, color: string) => {
  g.font = `${weight} ${px}px ${SANS}`; g.fillStyle = color; g.fillText(text, x, y, width)
}
const paragraph = (g: CanvasRenderingContext2D, text: string, x: number, y: number, width: number, px: number, step: number, color: string) => {
  g.font = `530 ${px}px ${SANS}`; g.fillStyle = color
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && g.measureText(next).width > width) { g.fillText(line, x, y); line = word; y += step }
    else line = next
  }
  if (line) { g.fillText(line, x, y); y += step }
  return y
}

/** Original editorial art. The brand logo is local and the only image used; no copyrighted meme or token mark. */
export async function memeHistoryArt(story: MemeHistory): Promise<HTMLCanvasElement> {
  const logo = await loadPicture('/brand/logo-new.png')
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d'); if (!g) throw new Error('Canvas is not available')
  const paper = g.createLinearGradient(0, 0, W, H); paper.addColorStop(0, '#fffdf5'); paper.addColorStop(1, '#edf3eb')
  g.fillStyle = paper; g.fillRect(0, 0, W, H)
  const cover = g.createLinearGradient(40, 0, W, 380); cover.addColorStop(0, '#081e18'); cover.addColorStop(1, '#164234')
  g.fillStyle = cover; g.fillRect(0, 0, W, 404)
  g.strokeStyle = story.color; g.globalAlpha = .21; g.lineWidth = 2
  for (let i = 0; i < 7; i++) {
    g.beginPath(); g.ellipse(900, 173, 62 + i * 24, 40 + i * 22, .45, 0, 2 * Math.PI); g.stroke()
  }
  g.globalAlpha = 1
  if (logo) g.drawImage(logo, X, 43, 117, 117 * logo.height / logo.width)
  else write(g, 'GRIND DISTRICT', X, 94, 232, 25, 850, '#89eeb9')
  g.textAlign = 'right'; write(g, 'MEME HISTORY', W - X, 83, 268, 26, 800, '#a9d4bf'); g.textAlign = 'left'
  write(g, story.token ? story.symbol : 'CLASSIC', X, 248, BODY_W, 131, 900, story.color)
  write(g, story.name, X, 318, BODY_W, 52, 840, '#fffaf0')
  write(g, story.hook, X, 370, BODY_W, 33, 600, '#d8eae0')
  g.fillStyle = story.color; g.fillRect(0, 402, W, 4)

  const blocks: [string, string, string][] = [
    ['01  THE INTERNET MEME', story.cultureDate, story.culture],
  ]
  if (story.token) blocks.push(['02  THE ON-CHAIN ASSET', `${story.tokenDate}  /  ${story.network}`, story.token])
  if (story.collectible) blocks.push(['03  THE PHYSICAL COLLECTIBLE', 'Separate from the coin', story.collectible])
  let y = 472
  for (const [tag, context, descriptive] of blocks) {
    write(g, tag, X, y, BODY_W, 25, 850, '#236347')
    write(g, context, X, y + 39, BODY_W, 30, 790, '#152f25')
    y = paragraph(g, descriptive, X, y + 84, BODY_W, 28, 36, '#354b41') + (story.collectible ? 19 : 39)
    rule(g, y - 32, '#cad8cd')
  }

  const tip = Math.max(y, story.collectible ? 1045 : story.token ? 981 : 811)
  write(g, 'WHAT TO REMEMBER', X, tip, BODY_W, 23, 850, '#236347')
  paragraph(g, story.practical, X, tip + 37, BODY_W, 26, 32, '#152f25')

  rule(g, 1191, '#cad8cd')
  const credits = story.sources.map(({ label }) => label.split(' · ')[0]).join('  /  ')
  write(g, 'SOURCES', X, 1230, BODY_W, 19, 850, '#236347')
  write(g, credits, X, 1264, BODY_W, 23, 650, '#354b41')
  write(g, 'Education only. In-game trading uses play money.', X, 1311, 670, 22, 600, '#405b4d')
  g.textAlign = 'right'; write(g, 'grinddistrict.app', W - X, 1311, 238, 22, 850, '#163b2c')
  return c
}
