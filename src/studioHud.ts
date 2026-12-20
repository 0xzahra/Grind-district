import './studioHud.css'

const POSITION = 'gd.studio.joystick'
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
    <button class="studio-hud-wallet" type="button" aria-label="In-game balance and wallet">
      <img src="/brand/logo-new.webp" width="733" height="453" alt="Grind District">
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
    const dockEdge = dock.getBoundingClientRect().top
    return {
      l: 12, r: Math.max(12, innerWidth - w - 12), w, h,
      t: Math.max(12, topEdge + 100), b: Math.max(topEdge + 100, dockEdge - h - 20),
    }
  }
  const apply = () => {
    if (!point || !stick.offsetWidth || !dock.offsetHeight) return
    const { l, r, t, b, w, h } = bounds()
    const x = l + clamp(point.x, 0, 1) * (r - l)
    let y = t + clamp(point.y, 0, 1) * (b - t)
    // Moving the stick must not cover the nearby buttons, even if the player drags straight onto them.
    const buttons = [...document.querySelectorAll('#ask-zahra,#city-metas,#cam-toggle,#shot,#act,.studio-first-step')]
      .map(node => node.getBoundingClientRect())
      .filter(box => box.width && box.height && x < box.right + 7 && x + w > box.left - 7)
      .sort((a, b) => b.top - a.top)
    for (const box of buttons) {
      if (y < box.bottom + 7 && y + h + 20 > box.top) y = Math.max(t, box.top - h - 20)
    }
    stick.style.setProperty('--studio-stick-x', `${x}px`)
    stick.style.setProperty('--studio-stick-y', `${y}px`)
    stick.classList.add('studio-stick-custom')
  }
  let drag: { id: number; x: number; y: number; left: number; top: number; moved: boolean } | null = null
  let swallowClick = false
  handle.addEventListener('pointerdown', e => {
    e.stopPropagation()
    if (!e.isPrimary || e.button !== 0) return
    const r = stick.getBoundingClientRect()
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: r.left, top: r.top, moved: false }
    swallowClick = false
    try { handle.setPointerCapture(e.pointerId) } catch { drag = null }
  })
  handle.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return
    e.stopPropagation()
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    drag.moved = true
    const { l, r, t, b } = bounds()
    point = {
      x: clamp((drag.left + dx - l) / Math.max(1, r - l), 0, 1),
      y: clamp((drag.top + dy - t) / Math.max(1, b - t), 0, 1),
    }
    apply()
  })
  const finish = (e: PointerEvent) => {
    if (!drag || drag.id !== e.pointerId) return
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
    if (swallowClick) return
    point = null
    stick.classList.remove('studio-stick-custom')
    try { localStorage.removeItem(POSITION) } catch { /* only in this view */ }
  })
  window.addEventListener('resize', apply, { passive: true })
  new ResizeObserver(apply).observe(dock)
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
