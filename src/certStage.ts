// A 3D certificate stage: a CSS-3D card that tilts with the pointer or finger, a gold foil sheen that follows it,
// a soft depth shadow, and a short confetti burst. Cheap: transforms and one small canvas, nothing re-renders.
import './certStage.css'
import '@fontsource/cormorant-garamond/latin-600-italic.css'

export const SAMPLE_NAME = 'Grind District Graduate'
export const SAMPLE_COURSE = 'Web3 Foundations'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** The sample certificate as layered DOM: face, embossed seal and ribbon sit at different depths for parallax. */
export function buildSampleCert(name = SAMPLE_NAME, course = SAMPLE_COURSE): HTMLElement {
  const card = document.createElement('div')
  card.className = 'cs-card'
  card.innerHTML = `
    <div class="cs-face">
      <span class="cs-kicker">Certificate of Completion</span>
      <span class="cs-name"></span>
      <span class="cs-course"></span>
      <span class="cs-issuer">Grind District</span>
    </div>
    <div class="cs-seal" aria-hidden="true"><img src="/brand/shrimp.png" alt="" width="60" height="60" /></div>
    <div class="cs-ribbon" aria-hidden="true"></div>
    <div class="cs-sheen" aria-hidden="true"></div>`
  const nm = card.querySelector('.cs-name')!; nm.textContent = name; if (name.length > 15) nm.classList.add('long')
  card.querySelector('.cs-course')!.textContent = course
  return card
}

/** Wraps any element (the sample card or a painted canvas) in the tilting, shadowed 3D stage. */
export function stage(inner: HTMLElement): HTMLElement {
  const st = document.createElement('div')
  st.className = 'cs-stage'
  const idle = document.createElement('div'); idle.className = 'cs-idle'
  const tilt = document.createElement('div'); tilt.className = 'cs-tilt'
  const shadow = document.createElement('div'); shadow.className = 'cs-shadow'; shadow.setAttribute('aria-hidden', 'true')
  const sheen = document.createElement('div'); sheen.className = 'cs-foil'; sheen.setAttribute('aria-hidden', 'true')
  tilt.append(inner, sheen)
  idle.append(tilt)
  st.append(shadow, idle)
  if (!reduced()) {
    const move = (e: PointerEvent) => {
      const r = st.getBoundingClientRect()
      if (!r.width || !r.height || reduced()) { rest(); return }
      const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
      const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
      st.style.setProperty('--ry', `${((x - 0.5) * 20).toFixed(1)}deg`)
      st.style.setProperty('--rx', `${((0.5 - y) * 14).toFixed(1)}deg`)
      st.style.setProperty('--mx', `${(x * 100).toFixed(0)}%`)
      st.style.setProperty('--my', `${(y * 100).toFixed(0)}%`)
      st.classList.add('live')
    }
    const rest = () => { st.classList.remove('live'); st.style.setProperty('--rx', '0deg'); st.style.setProperty('--ry', '0deg') }
    st.addEventListener('pointermove', move)
    st.addEventListener('pointerdown', move)
    st.addEventListener('pointerleave', rest)
    // A phone scroll cancels a touch before pointerup. Never strand the certificate at a tilt.
    st.addEventListener('pointercancel', rest)
    st.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') rest() })
  }
  return st
}

/** One short burst of gold, green and cream paper, under 1.5 s. Does nothing when reduced motion is on. */
export function confetti(host: HTMLElement): void {
  if (reduced()) return
  const cv = document.createElement('canvas')
  cv.className = 'cs-confetti'
  cv.setAttribute('aria-hidden', 'true')
  host.append(cv)
  const dpr = Math.min(2, devicePixelRatio || 1)
  const W = cv.width = Math.max(1, host.clientWidth * dpr)
  const H = cv.height = Math.max(1, host.clientHeight * dpr)
  const g = cv.getContext('2d')
  if (!g) { cv.remove(); return }
  const colours = ['#f2c55c', '#fff3cf', '#06ee74', '#d9b26a', '#f6f1e4']
  const n = 70
  const ps = Array.from({ length: n }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5
    const v = (6 + Math.random() * 9) * dpr
    return { x: W / 2, y: H * 0.42, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (3 + Math.random() * 4) * dpr, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: colours[(Math.random() * colours.length) | 0]! }
  })
  const t0 = performance.now()
  const DUR = 1400
  const tick = (now: number) => {
    const t = now - t0
    if (t > DUR) { cv.remove(); return }
    g.clearRect(0, 0, W, H)
    g.globalAlpha = Math.min(1, (DUR - t) / 450)
    for (const p of ps) {
      p.vy += 0.38 * dpr; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr
      g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c; g.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); g.restore()
    }
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}
