// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
// Life skills (Extra lessons) pictures: one original illustration per lesson, in the same black, cream and gold
// family as the course pictures (courseArt.ts). They replace the plain emoji that stood in for art, and cost
// nothing to download (inline SVG).
import { renderArt, floor, glass, sparkle, shield, mix, GOLD, SILVER, tick } from './courseArt.ts'
import type { ArtCard, Defs } from './courseArt.ts'

const BG: [string, string] = ['#1c150a', '#4a3513']
const polar = (cx: number, cy: number, r: number, deg: number) => `${(cx + r * Math.cos((deg * Math.PI) / 180)).toFixed(2)} ${(cy + r * Math.sin((deg * Math.PI) / 180)).toFixed(2)}`
/** A cog with `n` teeth. */
const gearPath = (cx: number, cy: number, ro: number, ri: number, n: number) => {
  const pts: string[] = []
  for (let i = 0; i < n; i++) {
    const a = (360 / n) * i
    const w = 180 / n
    pts.push(polar(cx, cy, ri, a - w * 0.9), polar(cx, cy, ro, a - w * 0.5), polar(cx, cy, ro, a + w * 0.5), polar(cx, cy, ri, a + w * 0.9))
  }
  return `M${pts.join('L')}Z`
}
const goldFill = (d: Defs) => d.lin(GOLD, 0, 0, 1, 1)
const cream = (d: Defs) => d.lin([[0, '#fffaf0'], [1, '#e2d2aa']], 0, 0, 0.3, 1)

const ART: Record<string, ArtCard> = {
  // Growth and Career: steps up to a CV with a tick.
  growth: {
    bg: BG, glow: '#ffd76b', pat: 'grid', draw: (d) => {
      const step = (i: number) => { const h = 10 + i * 9; return glass(d, 18 + i * 19, 70 - h, 19, h, 3, 0.15) }
      return floor(d, 60, 71, 44) + [0, 1, 2, 3].map(step).join('')
        + `<path d="M24 50L47 41L66 34L78 22" fill="none" stroke="${goldFill(d)}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M71 20.5l9.5 .5-3 9z" fill="#f2c75c"/>`
        + `<g transform="rotate(5 90 20)"><rect x="80" y="8" width="20" height="25" rx="2.4" fill="${cream(d)}" stroke="#a89468" stroke-width=".6"/><path d="M84 14h12M84 18h12M84 22h8" stroke="#a89468" stroke-width="1.3" stroke-linecap="round"/><circle cx="94.5" cy="28" r="3.6" fill="#2fd38a"/>${tick(94.5, 28, 0.45, '#fff', 2.4)}</g>`
        + sparkle(26, 24, 3.4) + sparkle(106, 52, 2.6, 0.7)
    },
  },
  // Discipline: a cog (systems) beside a ticked checklist.
  discipline: {
    bg: BG, glow: '#ffd76b', pat: 'lines', draw: (d) => {
      const row = (y: number, on: boolean) => `<rect x="76" y="${y}" width="7" height="7" rx="1.8" fill="${on ? '#2fd38a' : 'none'}" stroke="${on ? '#2fd38a' : '#f1e3b8'}" stroke-opacity="${on ? 1 : 0.6}" stroke-width=".9"/>${on ? tick(79.5, y + 3.6, 0.46, '#fff', 2.4) : ''}<path d="M88 ${y + 3.5}h${on ? 11 : 8}" stroke="#f1e3b8" stroke-opacity=".6" stroke-width="1.5" stroke-linecap="round"/>`
      return floor(d, 60, 72, 44) + glass(d, 70, 14, 38, 50, 6, 0.1) + row(22, true) + row(35, true) + row(48, false)
        + `<path d="${gearPath(44, 42, 23, 17, 8)}" fill="#5a3f0f" transform="translate(0 1.6)"/><path d="${gearPath(44, 42, 23, 17, 8)}" fill="${goldFill(d)}"/>`
        + `<circle cx="44" cy="42" r="10.5" fill="#1c150a"/><circle cx="44" cy="42" r="10.5" fill="none" stroke="#fff3cf" stroke-opacity=".5" stroke-width=".8"/>` + tick(44, 42, 1.05, '#ffe9a8', 2.2)
        + '<path d="M30 28a19 19 0 0 1 10-7" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" fill="none" stroke-linecap="round"/>' + sparkle(18, 20, 3) + sparkle(110, 70, 2.4, 0.6)
    },
  },
  // Consistency: a loop of two arrows round a flame, the streak.
  consistency: {
    bg: BG, glow: '#ffb35c', pat: 'dots', draw: (d) => {
      const arc = (a0: number, a1: number) => `<path d="M${polar(60, 40, 26, a0)}A26 26 0 0 1 ${polar(60, 40, 26, a1)}" fill="none" stroke="${goldFill(d)}" stroke-width="3.6" stroke-linecap="round"/>`
      const head = (a: number) => { const t = a + 90; return `<path d="M${polar(60, 40, 26 + 6, a)}L${polar(60, 40, 26 - 6, a)}L${(60 + 26 * Math.cos((a * Math.PI) / 180) + 9 * Math.cos((t * Math.PI) / 180)).toFixed(2)} ${(40 + 26 * Math.sin((a * Math.PI) / 180) + 9 * Math.sin((t * Math.PI) / 180)).toFixed(2)}Z" fill="#f2c75c"/>` }
      return floor(d, 60, 72, 30) + arc(-165, -30) + head(-30) + arc(15, 150) + head(150)
        + `<path d="M60 24C66 33 72 37 70.5 47C69.5 54 64 58 60 58C55.5 58 50 54 50 47C50 41 54 38.5 56 33C57 37 59 38.5 61 38C62.5 33 60.5 29 60 24Z" fill="${d.lin([[0, '#ffe08a'], [0.5, '#ff9d2e'], [1, '#d4501a']], 0, 0, 0, 1)}"/>`
        + `<path d="M60 40C63.5 45 65 48 63.5 52C62.5 55 61 56 60 56C58.5 56 56.5 54.5 56.5 51.5C56.5 48.5 58.5 46.5 60 40Z" fill="#fff6d0"/>` + sparkle(96, 16, 3.4) + sparkle(22, 60, 2.6, 0.7)
    },
  },
  // Psychology of the Mind: a head in profile with a lit pattern inside, the traps and shortcuts of thought.
  psychology: {
    bg: ['#17121f', '#3a2c52'], glow: '#ffd76b', pat: 'hex', draw: (d) => {
      const node = (x: number, y: number) => `<circle cx="${x}" cy="${y}" r="2" fill="${goldFill(d)}"/>`
      return floor(d, 56, 72, 28)
        + `<path d="M40 66V54C31 48 29 36 36 28C43 19 58 15 71 20C82 25 85 36 80.5 42.5L86 48.6L80.5 51V58H70V66Z" fill="${d.lin([[0, '#ffffff', 0.34], [1, '#ffffff', 0.1]], 0, 0, 1, 1)}" stroke="#f1e3b8" stroke-opacity=".7" stroke-width="1"/>`
        + `<path d="M49 36C52 29 63 29 65 35C70 36 69 45 63 45C61 50 53 50 51 45C45 44 44 38 49 36Z" fill="none" stroke="${goldFill(d)}" stroke-width="2.4" stroke-linejoin="round"/><path d="M57 33V47M52 40C55 38 58 42 62 39" fill="none" stroke="#ffe9a8" stroke-opacity=".7" stroke-width="1.1" stroke-linecap="round"/>`
        + '<path d="M66 36L78 26M64 44L76 56M50 33L40 24" stroke="#ffd76b" stroke-opacity=".5" stroke-width=".9" stroke-dasharray="1.5 2"/>' + node(78, 26) + node(76, 56) + node(40, 24)
        + sparkle(94, 20, 4) + sparkle(24, 52, 2.6, 0.7)
    },
  },
  // Beating Procrastination: a clock with a 25-minute wedge lit, and a start button.
  procrastination: {
    bg: BG, glow: '#ffd76b', pat: 'dots', draw: (d) => {
      const tickMarks = Array.from({ length: 12 }, (_, i) => `<path d="M${polar(58, 42, 18.4, i * 30)}L${polar(58, 42, i % 3 ? 17 : 15.4, i * 30)}" stroke="#7a5214" stroke-width="${i % 3 ? 0.7 : 1.3}" stroke-linecap="round"/>`).join('')
      return floor(d, 58, 72, 30)
        + `<circle cx="46" cy="18" r="5" fill="${goldFill(d)}"/><circle cx="70" cy="18" r="5" fill="${goldFill(d)}"/>`
        + `<circle cx="58" cy="42" r="25" fill="#6b4a14"/><circle cx="58" cy="42" r="23.6" fill="${goldFill(d)}"/><circle cx="58" cy="42" r="19.6" fill="${d.rad([[0, '#fffdf4'], [1, '#e6d6b4']])}"/>`
        + `<path d="M58 42L58 22.4A19.6 19.6 0 0 1 75.8 33.8Z" fill="#f2a31c" opacity=".75"/>` + tickMarks
        + '<path d="M58 42V28M58 42l8 5" stroke="#3a2a0c" stroke-width="2" stroke-linecap="round"/><circle cx="58" cy="42" r="2" fill="#3a2a0c"/>'
        + `<circle cx="88" cy="60" r="10" fill="${goldFill(d)}"/><circle cx="88" cy="60" r="8" fill="#1c150a"/><path d="M85.6 55.8L92.4 60L85.6 64.2Z" fill="#ffe9a8"/>`
        + sparkle(24, 24, 3.4) + sparkle(100, 20, 2.6, 0.7)
    },
  },
  // Listening: an ear with sound arriving.
  listening: {
    bg: BG, glow: '#ffd76b', pat: 'lines', draw: (d) => floor(d, 68, 72, 28)
      + ['M40 30Q32 40 40 50', 'M31 23Q19 40 31 57', 'M22 16Q6 40 22 64'].map((p, i) => `<path d="${p}" fill="none" stroke="#ffd76b" stroke-opacity="${0.95 - i * 0.28}" stroke-width="${3 - i * 0.5}" stroke-linecap="round"/>`).join('')
      + `<path d="M62 68C54 66 55 58 58 52C60 48 49 47 49 35C49 22 59 14 70 15C82 16 89 26 86 38C84 47 76 49 73 55C71 61 69 66 62 68Z" fill="${d.lin([[0, '#fff3d6'], [1, '#c9a46a']], 0, 0, 1, 1)}" stroke="#7a5214" stroke-opacity=".5" stroke-width=".8"/>`
      + '<path d="M62 25C70 21 78 28 75 36C73 42 67 41 66 47" fill="none" stroke="#9c7430" stroke-width="2" stroke-linecap="round"/><path d="M60 33C64 31 68 35 66 38" fill="none" stroke="#9c7430" stroke-width="1.5" stroke-linecap="round"/>'
      + '<path d="M54 22C58 17 65 15 71 16" stroke="#fff" stroke-opacity=".7" stroke-width="1.8" fill="none" stroke-linecap="round"/>' + sparkle(100, 16, 3.6) + sparkle(96, 60, 2.6, 0.7),
  },
  // Conversation: two speech bubbles trading, one cream and one gold.
  conversation: {
    bg: BG, glow: '#ffd76b', pat: 'dots', draw: (d) => floor(d, 60, 72, 40)
      + `<rect x="16" y="14" width="52" height="32" rx="10" fill="${cream(d)}"/><path d="M28 44L22 57L42 45Z" fill="#e2d2aa"/>`
      + '<circle cx="31" cy="30" r="3" fill="#7a5a1c"/><circle cx="42" cy="30" r="3" fill="#7a5a1c"/><circle cx="53" cy="30" r="3" fill="#7a5a1c"/>'
      + `<rect x="50" y="32" width="54" height="32" rx="10" fill="${goldFill(d)}"/><path d="M90 62L98 72L80 62Z" fill="#c8912e"/>`
      + '<path d="M62 48h30M62 55h18" stroke="#5a3f0f" stroke-width="2.4" stroke-linecap="round"/><path d="M58 38a5 5 0 0 1 3-3" stroke="#fff" stroke-opacity=".7" stroke-width="1.6" fill="none" stroke-linecap="round"/>'
      + sparkle(86, 16, 3.6) + sparkle(18, 66, 2.6, 0.7),
  },
  // Public Speaking: a microphone in a spotlight, voice going out both sides.
  speaking: {
    bg: BG, glow: '#ffd76b', pat: 'lines', draw: (d) => floor(d, 60, 72, 34)
      + `<path d="M60 -2L84 70H36Z" fill="${d.lin([[0, '#ffe9a8', 0.28], [1, '#ffe9a8', 0.02]])}"/>`
      + ['M31 24Q23 36 31 48', 'M23 17Q11 36 23 55', 'M89 24Q97 36 89 48', 'M97 17Q109 36 97 55'].map((p, i) => `<path d="${p}" fill="none" stroke="#ffd76b" stroke-opacity="${i % 2 ? 0.45 : 0.9}" stroke-width="${i % 2 ? 2 : 3}" stroke-linecap="round"/>`).join('')
      + `<path d="M44 34a16 16 0 0 0 32 0" fill="none" stroke="${goldFill(d)}" stroke-width="3" stroke-linecap="round"/><path d="M60 50V62M49 64H71" stroke="${goldFill(d)}" stroke-width="3" stroke-linecap="round"/>`
      + `<rect x="49" y="10" width="22" height="36" rx="11" fill="${d.lin(SILVER, 0, 0, 1, 0)}"/><path d="M50 22H70M50 28H70M50 34H70" stroke="#5d6875" stroke-opacity=".55" stroke-width="1"/><path d="M54 16C54 13 57 11.5 59 12" stroke="#fff" stroke-width="1.8" stroke-linecap="round" fill="none"/>`
      + sparkle(96, 12, 3.2) + sparkle(22, 64, 2.6, 0.7),
  },
  // Introvert, Extrovert, Ambivert: a battery, partly full, between a sun and a moon.
  temperament: {
    bg: BG, glow: '#ffd76b', pat: 'hex', draw: (d) => {
      const cell = (x: number, o: number) => `<rect x="${x}" y="31" width="14" height="18" rx="2.4" fill="${goldFill(d)}" opacity="${o}"/>`
      const rays = Array.from({ length: 8 }, (_, i) => `<path d="M${polar(20, 16, 7, i * 45)}L${polar(20, 16, 9.6, i * 45)}" stroke="#ffd76b" stroke-width="1.4" stroke-linecap="round"/>`).join('')
      return floor(d, 60, 72, 40) + glass(d, 22, 24, 68, 32, 7, 0.1)
        + '<rect x="90" y="34" width="6" height="12" rx="2" fill="#f1e3b8" fill-opacity=".6"/>' + cell(27, 1) + cell(44, 1) + cell(61, 0.28)
        + '<path d="M63 22L50 42H58L54 62L74 36H64Z" fill="#fffaf0" stroke="#c8912e" stroke-width="1.2" stroke-linejoin="round"/>'
        + `<circle cx="20" cy="16" r="5" fill="${goldFill(d)}"/>${rays}`
        + `<path d="M101 9a8 8 0 1 0 8 11a6.4 6.4 0 0 1 -8 -11z" fill="${d.lin([[0, '#fff8e6'], [1, '#d8c9a2']], 0, 0, 1, 1)}"/>` + sparkle(106, 60, 2.8, 0.7) + sparkle(12, 62, 2.4, 0.6)
    },
  },
  // High Class and Ethics: a crowned shield under laurels, integrity as the real luxury.
  ethics: {
    bg: BG, glow: '#ffd76b', pat: 'dots', draw: (d) => {
      const leaf = (side: 1 | -1, i: number) => {
        const a = 118 + i * 21
        const ang = side === 1 ? 180 - a : a
        const x = 60 + 30 * Math.cos((ang * Math.PI) / 180), y = 42 + 30 * Math.sin((ang * Math.PI) / 180)
        return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5.2" ry="2.3" transform="rotate(${(ang + 90 + (side === 1 ? 0 : 0)).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${d.lin([[0, '#ffe9a8'], [1, '#c8912e']], 0, 0, 1, 1)}"/>`
      }
      return floor(d, 60, 72, 32) + [0, 1, 2, 3, 4].map((i) => leaf(1, i) + leaf(-1, i)).join('')
        + shield(d, 60, 42, 1.0, mix('#8a6a1c', '#0a0a0c', 0.35), 'star')
        + `<path d="M50 11l5 5 5-7 5 7 5-5-2 9H52z" fill="${goldFill(d)}"/>` + sparkle(100, 14, 3.6) + sparkle(18, 62, 2.6, 0.7)
    },
  },
}

export const hasLifeArt = (id: string): boolean => id in ART
/** The picture for one Extra lesson; `cls` is `xl-art` for a tile (3:2) or `xl-hero` for the lesson banner. */
export function lifeArt(id: string, cls = 'xl-art'): HTMLElement {
  return renderArt(ART[id] ?? ART.growth!, cls)
}
