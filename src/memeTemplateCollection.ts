// Original captions and game-owned imagery. Only the format ideas reference Imgflip.
export type MemeCategory = 'Campus' | 'Chart Lab' | 'Wallet Safety' | 'City Life'
type Frame = readonly [keyof typeof art, string]
export type CityMeme = { id: string; title: string; joke: string; caption: string; category: MemeCategory; frames?: readonly Frame[]; format?: string }

const art = {
  class: '/og-city-v9.jpg',
  plaza: '/og-city-v7.jpg',
  zahra: __STUDIO_TITLE__ ? '/campus/mentor/rocketbox-mentor-icon.webp' : '/demo/mentor-preview.webp',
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
  meme("browser-tab", 'Campus', "One tab", 'THEN / NOW', [["campus", "Me opening one tab to check the link:"], ["class", "Also me: ‘Wait, are we taking a class photo?’"]], "The browser tab had a syllabus."),
  meme("mobile-syllabus", 'Campus', "My phone has office hours", 'TWO BUTTONS', [["zahra", "Phone at 11:59: watching someone clean a rug."], ["lesson", "Phone at midnight: first day of Campus."]], "Same screen. Wildly different evening."),
  meme("lesson-receipt", 'Campus', "Receipts", 'THE GROUP CHAT', [["class", "Group chat: ‘Did you actually finish it?’"], ["cv", "Me dropping the certificate with no context:"]], "Not typing a paragraph when I have a receipt."),
  meme("wifi-friend", 'Campus', "It’s the Wi-Fi, right?", 'BEFORE / AFTER', [["campus", "Before the Internet lesson: ‘Restart the router.’"], ["zahra", "After: ‘Hold on. What loaded and what didn’t?’"]], "I have become my family’s unpaid help desk."),
  meme("study-break", 'Campus', "Extremely productive procrastination", 'EXPECTATION / REALITY', [["city", "Me: ‘I can’t study right now.’"], ["class", "Me opening a game and voluntarily taking a quiz:"]], "The syllabus outsmarted me."),
  meme("chart-plot-twist", 'Chart Lab', "Just one more bar", 'BAR BY BAR', [["chart", "Me: ‘One more candle, then bed.’"], ["desk", "The sun: ‘Should I come back later?’"]], "Bar Replay needs a bedtime alarm."),
  meme("pattern-detector", 'Chart Lab', "The investigation", 'CASE NOTES', [["desk", "Me spotting two peaks: ‘Could be anything.’"], ["chart", "Me spotting a third: ‘Get me a whiteboard.’"]], "I’m one candle away from starting a podcast."),
  meme("paper-panic", 'Chart Lab', "It’s only play money", 'EXPECTATION / REALITY', [["desk", "Me, calm: ‘It’s literally pretend money.’"], ["chart", "Me watching it dip by $2 and sitting up straight:"]], "The position was fake. The posture was real."),
  meme("chart-pause", 'Chart Lab', "The most honest trade", 'A VERY FAIR TRADE', [["chart", "Chart Lab: ‘Want to see the next candle?’"], ["walk", "Me: ‘No. I’m enjoying being right.’"]], "Paused at the only point my theory still worked."),
  meme("candle-name", 'Chart Lab', "On a first-name basis", 'THEN / NOW', [["desk", "Yesterday: ‘That long line thingy.’"], ["chart", "Today: ‘That’s a wick. Keep up.’"]], "One lesson and I’m unbearable."),
  meme("fake-support", 'Wallet Safety', "Plot twist: it’s not support", 'THE GROUP CHAT', [["wallet", "‘Support’: ‘We need you to act right now.’"], ["zahra", "Me blocking them before they finish typing:"]], "Turns out I am fast when it matters."),
  meme("button-decisions", 'Wallet Safety', "My favourite wallet button", 'TWO BUTTONS', [["wallet", "Popup: ‘Sign this to see what you’re signing.’"], ["zahra", "Me: ‘You first.’"]], "Reject is a complete sentence."),
  meme("wrong-network", 'Wallet Safety', "Right address. Wrong chain.", 'EXPECTATION / REALITY', [["walk", "Me: ‘I’m here. Look outside.’"], ["wallet", "The network: ‘You’re in the other city.’"]], "An address can be right and still not be the destination."),
  meme("wallet-diary", 'Wallet Safety', "The quietest win", 'AFTER-ACTION REPORT', [["zahra", "Them: ‘What happened after you didn’t sign?’"], ["campus", "Me: ‘Nothing. Beautiful, isn’t it?’"]], "My favourite notification is the one I never get."),
  meme("practice-first", 'Wallet Safety', "Tuition fees", 'HOT TAKE', [["zahra", "If I’m going to learn the hard way, let it be with fake money."]], "An expensive mistake does not teach in HD."),
  meme("scenic-route", 'City Life', "I know a shortcut", 'THEN / NOW', [["campus", "Me: ‘I’ll go straight to Campus.’"], ["plaza", "Me, three detours later: ‘This is basically on the way.’"]], "I’m not lost. I’m giving myself a tour."),
  meme("coffee-budget", 'City Life', "Coffee math", 'A VERY FAIR TRADE', [["plaza", "McGrind: ‘Do you want a receipt?’"], ["walk", "Me: ‘No, I’m hiding it from myself.’"]], "Even my pretend budget has one recurring problem."),
  meme("city-tour-guide", 'City Life', "Local expert", 'THE GROUP CHAT', [["class", "Friend: ‘How long have you played?’"], ["city", "Me: ‘Ten minutes. Do you want the tour or not?’"]], "Ask me anything about the street I’m currently on."),
  meme("creator-brain", 'City Life', "Creator brain", 'CASE NOTES', [["walk", "Friend: ‘Can we just take a normal walk?’"], ["creator", "Me: ‘You’re going to hate the footage I just got.’"]], "Three drafts and technically zero steps."),
  meme("browser-friend", 'City Life', "Nothing to install", 'HOT TAKE', [["city", "My laptop when I said ‘one more tab’ and opened an entire city:"]], "It trusted me. That was its first mistake."),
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
  const light = meme.category === 'Campus' || meme.category === 'Wallet Safety'
  const paper = light ? '#f5f2e6' : '#08271e'
  const ink = light ? '#102e22' : '#fff9e9'
  const accent = light ? '#137950' : colors[meme.category]
  g.fillStyle = paper; g.fillRect(0, 0, 1080, 1350)
  const count = meme.frames.length, gap = 24, y0 = 156
  const frameHeight = (1060 - (count - 1) * gap) / count
  g.fillStyle = accent; g.font = '800 27px ' + FONT
  g.fillText(meme.category.toUpperCase(), 58, 63)
  g.fillStyle = ink; g.font = '900 65px ' + FONT; g.fillText(meme.title, 57, 127, 966)
  meme.frames.forEach(([, line], i) => {
    const y = y0 + i * (frameHeight + gap), im = pics[i]!
    const panel = light ? '#ffffff' : '#143b2e'
    g.save(); g.beginPath(); g.roundRect(56, y, 968, frameHeight, 23); g.clip()
    const maxLines = count === 1 ? 4 : 3
    let px = count === 1 ? 76 : 60
    g.font = '880 ' + px + 'px ' + FONT
    let lines = wrap(g, line, 870)
    while (lines.length > maxLines && px > 36) {
      px -= 2; g.font = '880 ' + px + 'px ' + FONT; lines = wrap(g, line, 870)
    }
    const spacing = Math.ceil(px * 1.12)
    const captionH = lines.length * spacing + 56
    const imageH = frameHeight - captionH
    cover(g, im, 56, y, 968, imageH)
    g.fillStyle = panel; g.fillRect(56, y + imageH, 968, captionH)
    g.fillStyle = accent; g.fillRect(56, y + imageH, 7, captionH)
    g.fillStyle = ink
    lines.forEach((txt, j) => g.fillText(txt, 97, y + imageH + 20 + px + j * spacing, 870))
    g.restore()
  })
  g.fillStyle = accent; g.fillRect(57, 1250, 966, 2)
  g.font = '800 28px ' + FONT; g.fillText('grinddistrict.app', 57, 1308)
  const logoW = 90, logoH = logoW * logo.naturalHeight / logo.naturalWidth
  g.drawImage(logo, 1023 - logoW, 1297 - logoH / 2, logoW, logoH)
  return new Promise((resolve, reject) => c.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image unavailable')), 'image/jpeg', .92))
}
