// Original captions and game-owned imagery. Only the format ideas reference Imgflip.
export type MemeCategory = 'Campus' | 'Chart Lab' | 'Wallet Safety' | 'City Life'
type Frame = readonly [keyof typeof art, string]
export type CityMeme = { id: string; title: string; joke: string; caption: string; category: MemeCategory; frames?: readonly Frame[]; format?: string }

const art = {
  class: '/og-city-v9.jpg',
  plaza: '/og-city-v7.jpg',
  zahra: '/demo/mentor-preview.webp',
  chart: '/demo/replay-wide-practice.webp',
  desk: '/slides/trading.jpg',
  wallet: '/slides/wallet.jpg',
  walk: '/demo/replay-wide-walk.webp',
  lesson: '/demo/replay-wide-lesson.webp',
  certificate: '/slides/certificate.jpg',
  cv: '/demo/replay-wide-cv.webp',
  campus: '/slides/campus.jpg',
  city: '/slides/city.jpg',
  creator: '/demo/replay-wide-creator.webp',
}
function meme(id: string, category: MemeCategory, title: string, format: string, frames: readonly Frame[], caption: string): CityMeme {
  return { id, category, title, format, frames, caption, joke: frames.map(([, line]) => line).join(' / ') }
}

export const cityMemes = [
  meme('browser-tab', 'Campus', 'Just one tab', 'THEN / NOW', [['campus', 'Me: it’s just one browser tab.'], ['class', 'Also me: save me a seat in class.']], 'Enrolled by accident. Stayed on purpose.'),
  meme('mobile-syllabus', 'Campus', 'The syllabus in my pocket', 'TWO BUTTONS', [['zahra', 'Open the notes app'], ['lesson', 'Walk to class on my phone']], 'My phone used to just show me deadlines.'),
  meme('lesson-receipt', 'Campus', 'Keep the receipt', 'THE GROUP CHAT', [['class', 'Group chat: what did you learn?'], ['cv', 'Me: got receipts.']], 'My in-game CV has entered the chat.'),
  meme('wifi-friend', 'Campus', 'The Wi-Fi friend', 'BEFORE / AFTER', [['campus', 'Before: why is my internet slow?'], ['zahra', 'After: where exactly is the request getting stuck?']], 'One lesson and I’m investigating the router.'),
  meme('study-break', 'Campus', 'Study break', 'EXPECTATION / REALITY', [['city', 'I came here to take a study break.'], ['class', 'The study break had a quiz.']], 'At least this one lets me walk around.'),
  meme('chart-plot-twist', 'Chart Lab', 'Plot twist', 'BAR BY BAR', [['chart', 'Me: I know exactly what this chart does next.'], ['desk', 'The next candle: please hold.']], 'The humble +1 Bar button.'),
  meme('pattern-detector', 'Chart Lab', 'Pattern detective', 'CASE NOTES', [['desk', 'One green candle: nice.'], ['chart', 'Three candles: I have a theory.']], 'Pattern detected. Certainty not detected.'),
  meme('paper-panic', 'Chart Lab', 'The paper panic', 'EXPECTATION / REALITY', [['desk', 'It’s play money. I’m relaxed.'], ['chart', 'Why am I holding my breath?']], 'The pretend position. The very real feelings.'),
  meme('chart-pause', 'Chart Lab', 'Let me think', 'A VERY FAIR TRADE', [['chart', 'Chart Lab gives me a pause button.'], ['walk', 'I give the next candle another minute.']], 'The first market that lets me say “wait, go back.”'),
  meme('candle-name', 'Chart Lab', 'First-name basis', 'THEN / NOW', [['desk', 'Yesterday: tall green thing.'], ['chart', 'Today: I know what its wick is called.']], 'Look at us, on first-name terms with a chart.'),
  meme('fake-support', 'Wallet Safety', 'Help desk who?', 'THE GROUP CHAT', [['wallet', '“Hi, it’s wallet support. Need your recovery phrase.”'], ['zahra', 'Zahra: that’s not support.']], 'Helpful tip: support doesn’t need the thing that unlocks your wallet.'),
  meme('button-decisions', 'Wallet Safety', 'The only button', 'TWO BUTTONS', [['wallet', 'Approve the thing I didn’t read'], ['zahra', 'Reject. Read. Try again.']], 'A calm decline looks good on me.'),
  meme('wrong-network', 'Wallet Safety', 'Wrong room', 'EXPECTATION / REALITY', [['walk', 'I picked the right address.'], ['wallet', 'The network: you didn’t pick me.']], 'Same-looking address. Different destination.'),
  meme('wallet-diary', 'Wallet Safety', 'Dear diary', 'AFTER-ACTION REPORT', [['zahra', 'Today I did not sign an urgent popup.'], ['campus', 'Nothing happened. That was the win.']], 'A quiet day is an underrated wallet outcome.'),
  meme('practice-first', 'Wallet Safety', 'Practice first', 'HOT TAKE', [['zahra', 'I’d rather learn the hard lesson with play money.']], 'The sandbox can have my mistakes.'),
  meme('scenic-route', 'City Life', 'The scenic route', 'THEN / NOW', [['campus', 'Plan: go straight to Campus.'], ['plaza', 'Reality: I live at the plaza now.']], 'My shortest route has several detours.'),
  meme('coffee-budget', 'City Life', 'Coffee math', 'A VERY FAIR TRADE', [['plaza', 'I receive: one more lap before class.'], ['walk', 'You receive: the last of my fake coffee budget.']], 'I keep a separate budget for pretending.'),
  meme('city-tour-guide', 'City Life', 'The newest tour guide', 'THE GROUP CHAT', [['class', 'Friend: where do I click?'], ['city', 'Me: follow me, I know a shortcut.']], 'I found the shortcut ten minutes ago.'),
  meme('creator-brain', 'City Life', 'Creator brain', 'CASE NOTES', [['walk', 'Everyone else: taking a walk.'], ['creator', 'Me: that’s a post, that’s a post, that’s a post.']], 'Opened the city. Left with three drafts.'),
  meme('browser-friend', 'City Life', 'No download', 'HOT TAKE', [['city', 'When the whole city shows up in the browser tab.']], 'The browser tab has a neighbourhood now.'),
] as const

const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const im = new Image(); im.onload = () => resolve(im); im.onerror = reject; im.src = src
})
const colors: Record<MemeCategory, string> = { Campus: '#b5a0ff', 'Chart Lab': '#63ebbb', 'Wallet Safety': '#f9cf76', 'City Life': '#a7d5ff' }
const FONT = 'Outfit, Inter, system-ui, sans-serif'
function wrap(g: CanvasRenderingContext2D, value: string, width: number): string[] {
  return value.split(' ').reduce<string[]>((lines, word) => {
    const last = lines.at(-1)
    if (last && g.measureText(last + ' ' + word).width <= width) lines[lines.length - 1] = last + ' ' + word
    else lines.push(word)
    return lines
  }, [])
}
function cover(g: CanvasRenderingContext2D, im: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / im.naturalWidth, h / im.naturalHeight)
  const iw = w / scale, ih = h / scale
  g.drawImage(im, (im.naturalWidth - iw) / 2, (im.naturalHeight - ih) / 2, iw, ih, x, y, w, h)
}
export async function makeCityMeme(meme: CityMeme, size = 1080): Promise<Blob> {
  if (!meme.frames?.length) throw new Error('No meme artwork')
  const [logo, ...pics] = await Promise.all([load('/brand/logo-new.png'), ...meme.frames.map(([key]) => load(art[key]))])
  const c = document.createElement('canvas'); c.width = size; c.height = size * 1.25
  const g = c.getContext('2d'); if (!g) throw new Error('Image maker unavailable')
  g.scale(size / 1080, size / 1080)
  const accent = colors[meme.category], bg = g.createLinearGradient(0, 0, 1080, 1350)
  bg.addColorStop(0, '#08291f'); bg.addColorStop(1, '#05221c'); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350)
  g.drawImage(logo, 55, 55, 170, 170 * logo.naturalHeight / logo.naturalWidth)
  g.fillStyle = accent; g.font = '800 27px ' + FONT; g.textAlign = 'right'; g.fillText(meme.category.toUpperCase(), 1025, 90); g.textAlign = 'left'
  g.font = '800 26px ' + FONT; g.fillText(meme.format || '', 55, 207)
  g.fillStyle = '#fff9e9'; g.font = '900 77px ' + FONT; g.fillText(meme.title, 55, 297, 970)
  const count = meme.frames.length, gap = 22, boxH = (851 - (count - 1) * gap) / count
  meme.frames.forEach(([, line], i) => {
    const y = 331 + i * (boxH + gap), im = pics[i]!
    g.save(); g.beginPath(); g.roundRect(55, y, 970, boxH, 22); g.clip(); cover(g, im, 55, y, 970, boxH)
    const shade = g.createLinearGradient(0, y + boxH * .25, 0, y + boxH)
    shade.addColorStop(0, '#03140e00'); shade.addColorStop(.49, '#03140e72'); shade.addColorStop(1, '#03140ef9')
    g.fillStyle = shade; g.fillRect(55, y, 970, boxH)
    const px = count === 1 ? 76 : 48; g.font = '880 ' + px + 'px ' + FONT; g.fillStyle = '#fff9e9'
    const lines = wrap(g, line, 875), spacing = px * 1.1
    lines.forEach((txt, j) => g.fillText(txt, 95, y + boxH - 39 - (lines.length - j - 1) * spacing, 875))
    if (count > 1) { g.fillStyle = accent; g.fillRect(55, y, 8, boxH) }
    g.restore()
  })
  g.fillStyle = accent; g.fillRect(55, 1230, 970, 2)
  g.font = '800 31px ' + FONT; g.fillText('grinddistrict.app', 55, 1292)
  g.textAlign = 'right'; g.fillStyle = '#eaeee4'; g.font = '700 22px ' + FONT; g.fillText('MADE IN THE CITY', 1025, 1290)
  return new Promise((resolve, reject) => c.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image unavailable')), 'image/jpeg', .92))
}
