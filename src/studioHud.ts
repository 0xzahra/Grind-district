import { t } from './i18n.ts'
import './studioHud.css'

const POSITION = 'gd.studio.joystick'
const KEY = 44
const HALF_KEY = KEY / 2
type Point = { x: number; y: number }
type Routes = {
  campus: () => void
  playground: () => void
  profile: () => void
  map: () => void
  alerts: () => void
  balance: () => void
}
const icon = (path: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`
const icons = {
  campus: icon('M3 9l9-5 9 5v1H3V9ZM5 20h14M7 10v7m5-7v7m5-7v7M4 18h16'),
  playground: icon('M4 20V9l5-5h6l5 5v11M4 9h16M9 9v10m6-10v10M5 19l4-4m6-1 5 6'),
  profile: icon('M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 20c1.5-7 14.5-7 16 0'),
  map: icon('M9 4 3 7v13l6-3 6 3 6-3V4l-6 3-6-3ZM9 4v13m6-10v13'),
  alerts: icon('M5 17h14l-2-3v-4a5 5 0 0 0-10 0v4l-2 3Zm5 3h4'),
  move: icon('M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3m12-6 3 3-3 3'),
}

export function mountStudioHud(stick: HTMLElement, routes: Routes) {
  const hud = document.getElementById('hud')!
  const top = document.createElement('div')
  top.id = 'studio-hud-top'
  top.innerHTML = `
    <span class="studio-hud-brand"><img src="/brand/logo-new.webp" width="733" height="453" alt="Grind District"></span>
    <button class="studio-hud-wallet" type="button" aria-label="In-game balance and wallet">
      <span><b></b><small></small></span>
    </button>
    <button class="studio-hud-map" type="button" aria-label="Map">${icons.map}</button>
    <button class="studio-hud-alerts" type="button" aria-label="Notifications">${icons.alerts}<span hidden></span></button>`
  const wallet = top.querySelector<HTMLButtonElement>('.studio-hud-wallet')!
  const amount = wallet.querySelector('b')!, rank = wallet.querySelector('small')!
  const alerts = top.querySelector<HTMLButtonElement>('.studio-hud-alerts')!
  const count = alerts.querySelector('span')!
  wallet.onclick = routes.balance
  top.querySelector<HTMLButtonElement>('.studio-hud-map')!.onclick = routes.map
  alerts.onclick = routes.alerts
  const dock = document.createElement('nav')
  dock.id = 'studio-hud-dock'
  dock.setAttribute('aria-label', 'City shortcuts')
  for (const [key, label] of [['campus','Campus'], ['playground','Playground'], ['profile','Profile']] as const) {
    const btn = document.createElement('button')
    btn.type = 'button'
    btn.innerHTML = icons[key] + `<span>${label}</span>`
    btn.onclick = routes[key]
    dock.append(btn)
  }
  hud.append(top, dock)
  const handle = document.createElement('button')
  handle.id = 'studio-stick-handle'
  handle.type = 'button'
  handle.setAttribute('aria-label', 'Drag to move joystick; tap to reset')
  handle.title = 'Drag to move joystick; tap to reset'
  handle.innerHTML = icons.move
  stick.append(handle)
  document.body.classList.add('studio-hud-mounted')

  const clamp = (n: number, lo: number, hi: number) => Math.min(Math.max(n, lo), hi)
  let point: Point | null = null
  try {
    const saved = JSON.parse(localStorage.getItem(POSITION) ?? 'null') as Point | null
    if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) point = saved
  } catch { /* local storage unavailable */ }
  const bounds = () => {
    const w = stick.offsetWidth, h = stick.offsetHeight
    const topEdge = top.getBoundingClientRect().bottom
    const deck = dock.getBoundingClientRect()
    const minTop = Math.min(topEdge + 100, deck.top - h - 20)
    return {
      l: deck.left, r: Math.max(deck.left, deck.right - w), w, h,
      t: Math.max(topEdge + 8, minTop), b: Math.max(topEdge + 8, deck.top - h - 20),
    }
  }
  // Layout B: Menu and Gallery above Move, then Camera and Mentor down its left.
  // These are the original buttons, not copies, so focus and all existing routes stay put.
  const shortcuts = ['#rail-toggle', '#shot', '#cam-toggle', '#ask-zahra', '#city-metas']
    .map(selector => document.querySelector<HTMLElement>(selector))
  for (const [index, label] of ['Menu', 'Gallery', 'Camera'].entries()) {
    const caption = document.createElement('span')
    caption.className = 'studio-shortcut-caption'
    caption.setAttribute('aria-hidden', 'true')
    caption.textContent = t(label)
    shortcuts[index]?.append(caption)
  }
  const camPanel = document.getElementById('cam-panel')
  const layoutShortcuts = (x: number, y: number, w: number, h: number, blockers: DOMRect[]) => {
    const cx = x + w / 2, cy = y + h / 2
    const deck = dock.getBoundingClientRect()
    const left = deck.left, right = deck.right
    const topEdge = top.getBoundingClientRect().bottom + 8
    const bottomEdge = deck.top - 4
    const fits = (slots: Point[]) => slots.every(({ x, y }) =>
      x - HALF_KEY >= left && x + HALF_KEY <= right &&
      y - HALF_KEY >= topEdge && y + HALF_KEY <= bottomEdge)
    const isClear = (slots: Point[]) => slots.every(({ x, y }) => blockers.every(b =>
      x + HALF_KEY + 4 <= b.left || x - HALF_KEY - 4 >= b.right ||
      y + HALF_KEY + 4 <= b.top || y - HALF_KEY - 4 >= b.bottom))
    // Layout B is a real top/side cluster, never a five-button row. If the
    // current stick position cannot fit it, move the stick the smallest
    // distance necessary within the playable area. Preserve left-handed use.
    const step = KEY + 8
    const { l, r, t, b } = bounds()
    const clampX = (v: number) => clamp(v, l, r)
    const clampY = (v: number) => clamp(v, t, b)
    const xs = [...new Set([x, clampX(r - 4), clampX(l + 4), clampX((l + r) / 2)])]
    const ys = [...new Set([y, clampY(b - 4), clampY(b - 76), clampY(t + 80)])]
    const positions = xs.flatMap(sx => ys.map(sy => ({ sx, sy })))
      .sort((a, b) => Math.hypot(a.sx-x, a.sy-y) - Math.hypot(b.sx-x, b.sy-y))
    let found: { slots: Point[]; sx: number; sy: number } | undefined
    search: for (const { sx, sy } of positions) {
      const centerX = sx + w / 2, centerY = sy + h / 2
      const sides: (-1 | 1)[] = centerX >= (left + right) / 2 ? [-1, 1] : [1, -1]
      for (const side of sides) for (const gap of [20, 16, 24, 12])
        for (const shift of [0, -step / 2, step / 2]) {
          const sideX = side < 0 ? sx - gap - HALF_KEY : sx + w + gap + HALF_KEY
          const sideY = clamp(centerY + shift, topEdge + HALF_KEY + step, bottomEdge - HALF_KEY - step)
          const topX = clamp(centerX, left + HALF_KEY + step / 2, right - HALF_KEY - step / 2)
          const topY = sy - gap - HALF_KEY
          const slots = [
            { x: topX - side * step / 2, y: topY }, // Menu
            { x: topX + side * step / 2, y: topY }, // Gallery
            { x: sideX, y: sideY - step },          // Camera
            { x: sideX, y: sideY },                 // Mentor
            { x: sideX, y: sideY + step },          // Metas
          ]
          const separated = slots.every((p, i) => slots.every((q, j) =>
            i === j || Math.abs(p.x-q.x) >= KEY+6 || Math.abs(p.y-q.y) >= KEY+6))
          const clear = slots.every(p => p.x+HALF_KEY+6 <= sx || p.x-HALF_KEY-6 >= sx+w ||
            p.y+HALF_KEY+6 <= sy || p.y-HALF_KEY-6 >= sy+h+20)
          if (fits(slots) && separated && clear && isClear(slots)) {
            found = { slots, sx, sy }
            break search
          }
        }
      if (found) break
    }
    if (found && (Math.abs(found.sx-x) > 1 || Math.abs(found.sy-y) > 1)) {
      stick.style.setProperty('--studio-stick-x', `${found.sx}px`)
      stick.style.setProperty('--studio-stick-y', `${found.sy}px`)
      stick.classList.add('studio-stick-custom')
    }
    const layout = found?.slots
    document.body.classList.toggle('studio-shortcuts-attached', !!layout)
    if (!layout) return
    for (const [index, button] of shortcuts.entries()) {
      const { x, y } = layout[index]!
      button?.style.setProperty('--studio-shortcut-x', `${Math.round(x - HALF_KEY)}px`)
      button?.style.setProperty('--studio-shortcut-y', `${Math.round(y - HALF_KEY)}px`)
    }
    // Camera options open above the Camera key even after Move has been dragged.
    const camera = layout[2]!
    const panelWidth = Math.min(265, right - left)
    const panelBottom = camera.y - HALF_KEY - 8
    camPanel?.style.setProperty('--studio-cam-x', `${Math.round(clamp(camera.x - panelWidth / 2, left, right - panelWidth))}px`)
    camPanel?.style.setProperty('--studio-cam-bottom', `${Math.round(innerHeight - panelBottom)}px`)
    camPanel?.style.setProperty('--studio-cam-width', `${panelWidth}px`)
    camPanel?.style.setProperty('--studio-cam-max', `${Math.max(KEY, Math.round(panelBottom - topEdge))}px`)
  }
  const apply = () => {
    if (!stick.offsetWidth || !dock.offsetHeight) return
    const { l, r, t, b, w, h } = bounds()
    const original = stick.getBoundingClientRect()
    let x = point ? l + clamp(point.x, 0, 1) * (r - l) : original.left
    let y = point ? t + clamp(point.y, 0, 1) * (b - t) : original.top
    const blockers = [...document.querySelectorAll('#online-chip,#act,.studio-first-step,#dock,#studio-proximity')]
      .map(node => node.getBoundingClientRect())
      .filter(box => box.width && box.height)
    if (point) {
      // A nearby action may appear after the player has dragged Move to
      // the left. Try both sides of the obstacle, including the handle's
      // extra height, rather than clamping above into the obstacle itself.
      const clear = (px: number, py: number) => blockers.every(box =>
        px + w + 7 <= box.left || px >= box.right + 7 ||
        py + h + 20 <= box.top - 7 || py >= box.bottom + 7)
      const ys = [y, t, b, ...blockers.flatMap(box => [box.top - h - 27, box.bottom + 7])]
        .map(py => clamp(py, t, b)).sort((a, b) => Math.abs(a - y) - Math.abs(b - y))
      const sameSide = ys.find(py => clear(x, py))
      if (sameSide !== undefined) y = sameSide
      else {
        const xs = [l, r, ...blockers.flatMap(box => [box.left - w - 7, box.right + 7])]
          .map(px => clamp(px, l, r)).sort((a, b) => Math.abs(a - x) - Math.abs(b - x))
        const fallback = xs.flatMap(px => ys.map(py => ({ px, py }))).find(p => clear(p.px, p.py))
        if (fallback) { x = fallback.px; y = fallback.py }
      }
      stick.style.setProperty('--studio-stick-x', `${x}px`)
      stick.style.setProperty('--studio-stick-y', `${y}px`)
      stick.classList.add('studio-stick-custom')
    }
    layoutShortcuts(x, y, w, h, blockers)
  }
  let drag: { id: number; x: number; y: number; left: number; top: number; moved: boolean } | null = null
  let swallowClick = false
  // Reset only for a tap that actually began on the handle, not a joystick
  // move that finishes over it or a delayed click synthesized after a drag.
  let resetArmed = false
  handle.addEventListener('pointerdown', e => {
    e.stopPropagation()
    if (!e.isPrimary || e.button !== 0) return
    const r = stick.getBoundingClientRect()
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: r.left, top: r.top, moved: false }
    swallowClick = false
    resetArmed = true
    try { handle.setPointerCapture(e.pointerId) } catch { drag = null }
  })
  handle.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return
    e.stopPropagation()
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    drag.moved = true
    resetArmed = false
    const { l, r, t, b } = bounds()
    point = {
      x: clamp((drag.left + dx - l) / Math.max(1, r - l), 0, 1),
      y: clamp((drag.top + dy - t) / Math.max(1, b - t), 0, 1),
    }
    apply()
  })
  const finish = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return
    if (e.type !== 'pointerup') resetArmed = false
    if (drag.moved && point) {
      swallowClick = true
      try { localStorage.setItem(POSITION, JSON.stringify(point)) } catch { /* only in this view */ }
      window.setTimeout(() => { swallowClick = false }, 350)
    }
    drag = null
  }
  handle.addEventListener('pointerup', finish)
  handle.addEventListener('pointercancel', finish)
  handle.addEventListener('lostpointercapture', finish)
  handle.addEventListener('click', e => {
    e.stopPropagation()
    if (swallowClick || (e.detail !== 0 && !resetArmed)) return
    resetArmed = false
    point = null
    stick.classList.remove('studio-stick-custom')
    apply()
    try { localStorage.removeItem(POSITION) } catch { /* only in this view */ }
  })
  window.addEventListener('resize', apply, { passive: true })
  window.visualViewport?.addEventListener('resize', apply, { passive: true })
  const resize = new ResizeObserver(apply)
  resize.observe(dock)
  resize.observe(top)
  const proximity = document.getElementById('studio-proximity')
  if (proximity) resize.observe(proximity)
  requestAnimationFrame(apply)
  return {
    readout: (balance: string, tier: string) => {
      if (amount.textContent !== balance) amount.textContent = balance
      if (rank.textContent !== tier) rank.textContent = tier
    },
    badge: (unread: number) => {
      const next = unread > 9 ? '9+' : String(unread)
      count.hidden = unread === 0
      if (count.textContent !== next) count.textContent = next
    },
  }
}
