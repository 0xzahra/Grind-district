export type FrameInput = {
  x: number
  y: number
  stick: number
  run: boolean
  lookX: number
  lookY: number
  zoom: number
  tap: { nx: number; ny: number } | null
  interact: boolean
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function cityInputBlocked(target?: EventTarget | null): boolean {
  const cls = document.body.classList
  return document.hidden || (target instanceof Element && !!target.closest('input, textarea, select, [contenteditable]'))
    || cls.contains('sheet-open') || cls.contains('cc-sheet-on') || (!cls.contains('rail-shut') && !cls.contains('cc-peek'))
    || !!document.querySelector('#menu:not([hidden]), #gd-modal, #login-dlg, #cert-dlg, .mentor:not([hidden]), .gdesk, dialog[open]')
}

export function createInput(canvas: HTMLCanvasElement, stick: HTMLElement, nub: HTMLElement, blockCity?: typeof cityInputBlocked): {
  read: () => FrameInput
  clear: () => void
  requestInteract: () => void
  nudgeZoom: (amount: number) => void
  nudgeLook: (dx: number) => void
} {
  const down = new Set<string>()
  let joyX = 0
  let joyY = 0
  let stickId: number | null = null
  let originX = 0
  let originY = 0
  const maxRadius = 42

  let lookId: number | null = null
  let lastX = 0
  let lastY = 0
  let downX = 0
  let downY = 0
  let dragged = false
  let lookX = 0
  let lookY = 0
  let zoom = 0
  let pendingTap: { nx: number; ny: number } | null = null
  let interactQueued = false
  // Mouse look (computers only, opt in with C): the pointer is held by the game, so moving the mouse turns the camera with
  // no button held. Esc, C again, or any panel opening gives the pointer back. Dragging works exactly as before.
  let locked = false
  const canLock = () => typeof canvas.requestPointerLock === 'function' && matchMedia('(pointer: fine)').matches
  const setLock = (on: boolean) => {
    try { if (on) { if (document.pointerLockElement !== canvas) void Promise.resolve(canvas.requestPointerLock()).catch(() => undefined) } else if (document.pointerLockElement) document.exitPointerLock() } catch { /* not allowed here */ }
  }
  document.addEventListener('pointerlockchange', () => {
    locked = document.pointerLockElement === canvas
    window.dispatchEvent(new CustomEvent('gd:mouselook', { detail: locked }))
  })
  document.addEventListener('mousemove', (event) => {
    if (!locked) return
    lookX += event.movementX
    lookY += event.movementY
  })

  const placeNub = (dx: number, dy: number) => {
    nub.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`
  }

  const moveStick = (event: PointerEvent) => {
    let dx = event.clientX - originX
    let dy = event.clientY - originY
    const mag = Math.hypot(dx, dy)
    if (mag > maxRadius) {
      dx = (dx / mag) * maxRadius
      dy = (dy / mag) * maxRadius
    }
    placeNub(dx, dy)
    joyX = dx / maxRadius
    joyY = -dy / maxRadius
  }

  stick.addEventListener('pointerdown', (event) => {
    if (stickId !== null) return
    try {
      stick.setPointerCapture(event.pointerId)
    } catch {
      // The pointer can vanish before capture, especially on a quick tap.
    }
    stickId = event.pointerId
    const rect = stick.getBoundingClientRect()
    originX = rect.left + rect.width / 2
    originY = rect.top + rect.height / 2
    moveStick(event)
    event.preventDefault()
  })

  stick.addEventListener('pointermove', (event) => {
    if (event.pointerId !== stickId) return
    moveStick(event)
  })

  const endStick = (event: PointerEvent) => {
    if (event.pointerId !== stickId) return
    stickId = null
    joyX = 0
    joyY = 0
    placeNub(0, 0)
  }

  stick.addEventListener('pointerup', endStick)
  stick.addEventListener('pointercancel', endStick)
  stick.addEventListener('lostpointercapture', endStick)

  // Two-finger pinch on the city canvas zooms (the joystick lives on its own element).
  const touches = new Map<number, { x: number; y: number }>()
  let pinchDist = 0
  const spread = () => {
    const [a, b] = [...touches.values()]
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0
  }
  canvas.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') {
      touches.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (touches.size === 2) {
        pinchDist = spread()
        lookId = null
        dragged = true
        return
      }
    }
  })
  canvas.addEventListener('pointermove', (event) => {
    if (!touches.has(event.pointerId)) return
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY })
    if (touches.size === 2) {
      const d = spread()
      zoom += (pinchDist - d) * 4
      pinchDist = d
    }
  })
  const lift = (event: PointerEvent) => { touches.delete(event.pointerId) }
  canvas.addEventListener('pointerup', lift)
  canvas.addEventListener('pointercancel', lift)
  // iPhone Safari sends its own gesture events for a two-finger pinch and can zoom the whole page with them
  // (it ignores user-scalable=no). Cancel them on the city so only the game's own pinch zoom above runs.
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) canvas.addEventListener(type, (e) => e.preventDefault(), { passive: false })

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 && event.button !== 2) return
    if (touches.size >= 2) return
    lookId = event.pointerId
    try {
      canvas.setPointerCapture(event.pointerId)
    } catch {
      // Looking still works from move events if capture is unavailable.
    }
    lastX = downX = event.clientX
    lastY = downY = event.clientY
    dragged = false
  })

  canvas.addEventListener('pointermove', (event) => {
    if (event.pointerId !== lookId) return
    // A mouse or trackpad only turns the camera while a button is actually held. If the release was lost
    // (let go outside the window, a dialog opened, focus moved), the old code kept turning the camera on
    // every hover over the trackpad: the "camera moves by itself" bug on PC.
    if (event.pointerType !== 'touch' && event.buttons === 0) { lookId = null; return }
    const dx = event.clientX - lastX
    const dy = event.clientY - lastY
    lastX = event.clientX
    lastY = event.clientY
    if (Math.hypot(event.clientX - downX, event.clientY - downY) > 6) dragged = true
    lookX += dx
    lookY += dy
  })

  const endLook = (event: PointerEvent) => {
    if (event.pointerId !== lookId) return
    if (!dragged && event.button === 0 && !locked) {
      const rect = canvas.getBoundingClientRect()
      pendingTap = {
        nx: ((event.clientX - rect.left) / rect.width) * 2 - 1,
        ny: -((event.clientY - rect.top) / rect.height) * 2 + 1,
      }
    }
    lookId = null
  }

  canvas.addEventListener('pointerup', endLook)
  canvas.addEventListener('pointercancel', (event) => {
    if (event.pointerId === lookId) lookId = null
  })
  canvas.addEventListener('lostpointercapture', (event) => {
    if (event.pointerId === lookId) lookId = null
  })

  canvas.addEventListener('contextmenu', (event) => event.preventDefault())

  canvas.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault()
      // Trackpads send long trails of small "momentum" wheel events after the fingers lift, and a pinch arrives
      // as ctrl+wheel. Normalise line/page steps to pixels, scale pinches, drop the faint momentum tail and cap
      // each event, so one scroll is one modest zoom step and the view does not drift on afterwards.
      let dy = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 400 : 1)
      if (event.ctrlKey) dy *= 3
      if (Math.abs(dy) < 1.5) return
      zoom += clamp(dy, -80, 80)
    },
    { passive: false },
  )

  window.addEventListener('keydown', (event) => {
    if (event.defaultPrevented) return
    if (blockCity ? blockCity(event.target) : event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      if (blockCity) down.delete(event.code)
      return
    }
    if (event.code.startsWith('Arrow')) event.preventDefault()
    if (event.code === 'KeyE' && !event.repeat) interactQueued = true
    if (event.code === 'KeyC' && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey && canLock()) { setLock(!locked); return }
    down.add(event.code)
  })

  window.addEventListener('keyup', (event) => {
    down.delete(event.code)
  })

  const releaseAll = () => {
    if (!blockCity || locked || document.pointerLockElement === canvas) setLock(false)
    down.clear()
    if (!blockCity || joyX || joyY) placeNub(0, 0)
    joyX = 0
    joyY = 0
    lookId = null
    stickId = null
    touches.clear()
    lookX = 0
    lookY = 0
    zoom = 0
    if (blockCity) { pendingTap = null; interactQueued = false }
  }
  window.addEventListener('blur', releaseAll)
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll() })

  return {
    clear: releaseAll,
    nudgeZoom(amount: number) {
      zoom += amount
    },
    nudgeLook(dx: number) {
      lookX += dx
    },
    requestInteract() {
      interactQueued = true
    },
    read() {
      if (blockCity?.()) releaseAll()
      else if (locked && (document.body.classList.contains('sheet-open') || !(document.getElementById('menu')?.hidden ?? true) || document.getElementById('login-dlg') || document.querySelector('.mentor:not([hidden]), .gdesk, #cert-dlg'))) setLock(false)
      let keyX = 0
      let keyY = 0
      if (down.has('KeyW') || down.has('ArrowUp')) keyY += 1
      if (down.has('KeyS') || down.has('ArrowDown')) keyY -= 1
      if (down.has('KeyD') || down.has('ArrowRight')) keyX += 1
      if (down.has('KeyA') || down.has('ArrowLeft')) keyX -= 1

      const frame: FrameInput = {
        x: clamp(keyX + joyX, -1, 1),
        y: clamp(keyY + joyY, -1, 1),
        stick: Math.min(1, Math.hypot(joyX, joyY)),
        run: down.has('ShiftLeft') || down.has('ShiftRight'),
        lookX,
        lookY,
        zoom,
        tap: pendingTap,
        interact: interactQueued,
      }
      lookX = 0
      lookY = 0
      zoom = 0
      pendingTap = null
      interactQueued = false
      return frame
    },
  }
}
