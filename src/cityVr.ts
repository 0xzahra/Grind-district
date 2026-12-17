// Preview-only, opt-in guest observer. No player, lesson, wallet or network actions.
// The ordinary game remains on Settings and resumes in exactly the same place.
import * as THREE from 'three'
import { streetHeight } from './galleryPlan.ts'
import { blocked, PLAYER_R, type Obstacle } from './physics.ts'
import type { World } from './world.ts'

type Options = {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  world: Pick<World, 'hotspots' | 'obstacles'>
  available: () => boolean
  pause: () => void
  resume: () => void
}

function stops(world: Options['world']) {
  // Existing outdoor door markers, never the interiors or player spawn points.
  return ([['learn', 0], ['mcgrind', 0], ['trade', Math.PI / 2], ['bounty', -Math.PI / 2]] as const).flatMap(([id, yaw]) => {
    const door = world.hotspots.find(h => h.id === id)
    if (!door) return []
    for (const d of [5, 4, 3, 2, 1, 0]) {
      const x = door.x + d * Math.sin(yaw), z = door.z + d * Math.cos(yaw)
      if (!blocked(world.obstacles, x, z, PLAYER_R)) return [{ x, z, yaw, title: door.title }]
    }
    return []
  })
}

// Check along the entire step, including thin walls, using the city's existing collision shapes.
export function stepClear(obstacles: readonly Obstacle[], x: number, z: number, dx: number, dz: number) {
  if (!Number.isFinite(x + z + dx + dz) || Math.hypot(dx, dz) > 1.01) return false
  for (let i = 1; i <= 6; i++) {
    if (blocked(obstacles, x + dx * i / 6, z + dz * i / 6, PLAYER_R)) return false
  }
  return true
}

function makeTour(o: Options, route: ReturnType<typeof stops>, session: XRSession) {
  const rig = new THREE.Group()
  rig.name = 'Seated city tour'
  const camera = new THREE.PerspectiveCamera(75, 1, 0.08, 160)
  // A fixed sign below the horizon. It moves with each jump, never with the player's gaze.
  const sign = document.createElement('canvas')
  sign.width = 1024; sign.height = 192
  const ctx = sign.getContext('2d')!
  const texture = new THREE.CanvasTexture(sign)
  texture.colorSpace = THREE.SRGBColorSpace
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 0.36),
    new THREE.MeshBasicMaterial({ map: texture, depthTest: false, depthWrite: false, transparent: true, toneMapped: false, fog: false }))
  board.position.set(0, -0.62, -2.2)
  board.rotation.x = 0.275
  board.renderOrder = 10000
  rig.add(camera, board)
  let index = 0, armed = false
  const show = (obstructed = false) => {
    ctx.fillStyle = '#092e24'; ctx.fillRect(0, 0, 1024, 192)
    ctx.fillStyle = '#88edb5'; ctx.font = 'bold 34px sans-serif'
    ctx.fillText('GRIND DISTRICT     /     ' + (index + 1) + ' OF ' + route.length, 36, 46)
    ctx.fillStyle = '#fff'; ctx.font = 'bold 48px sans-serif'
    ctx.fillText(obstructed ? 'Path blocked. Turn or step back.' : route[index].title, 36, 107)
    ctx.fillStyle = '#f8d886'; ctx.font = 'bold 32px sans-serif'
    ctx.fillText('Stick: step / turn    •    Trigger: ' + (index + 1 === route.length ? 'finish' : 'next stop') + '    •    Grip: exit', 36, 162)
    texture.needsUpdate = true
  }
  const visit = () => {
    const p = route[index]
    rig.position.set(p.x, streetHeight(p.x, p.z) + 1.6, p.z)
    rig.rotation.y = p.yaw
    armed = false
    show()
  }
  const forward = new THREE.Vector3()
  const move = () => {
    // Snap one step or one 30° turn, then wait for the stick to return to centre.
    let x = 0, y = 0
    for (const source of session.inputSources) {
      const axes = source.gamepad?.axes
      if (axes && axes.length >= 4 && Math.max(Math.abs(axes[2]), Math.abs(axes[3])) > Math.max(Math.abs(x), Math.abs(y))) {
        x = axes[2]; y = axes[3]
      }
    }
    const amount = Math.max(Math.abs(x), Math.abs(y))
    if (amount < 0.25) armed = true
    if (!armed || amount < 0.75) return
    armed = false
    if (Math.abs(x) > Math.abs(y)) {
      rig.rotation.y -= Math.sign(x) * Math.PI / 6
      show()
      return
    }
    camera.getWorldDirection(forward)
    forward.y = 0
    if (forward.lengthSq() < 0.1) return
    forward.normalize().multiplyScalar(-Math.sign(y))
    const p = rig.position
    if (!stepClear(o.world.obstacles, p.x, p.z, forward.x, forward.z)) { show(true); return }
    p.add(forward)
    p.y = streetHeight(p.x, p.z) + 1.6
    show()
  }
  visit()
  o.scene.add(rig)
  return {
    next() { if (index + 1 === route.length) return false; index++; visit(); return true },
    draw() { move(); o.renderer.render(o.scene, camera) },
    dispose() { rig.removeFromParent(); board.geometry.dispose(); board.material.dispose(); texture.dispose() },
  }
}

export async function offerCityVr(panel: HTMLDetailsElement, o: Options) {
  const system = navigator.xr
  if (!system || !window.isSecureContext || !await system.isSessionSupported('immersive-vr')) return
  const route = stops(o.world)
  if (!panel.isConnected || !o.available() || route.length < 2) return
  const button = document.createElement('button')
  button.type = 'button'; button.className = 'ghost'; button.textContent = 'Enter VR city tour · Experimental'
  const note = document.createElement('p')
  note.className = 'muted'; note.setAttribute('role', 'status')
  const info = 'Stay seated in a clear space. Use the stick to step or turn and the trigger to visit the next stop. Exit with the grip or your headset menu. Your avatar stays here. Lessons and menus use the normal screen.'
  note.textContent = info
  panel.querySelector('.pref-inner')!.append(button, note)
  const { renderer } = o
  const xr = renderer.xr
  button.onclick = async () => {
    if (button.disabled || !o.available() || xr.isPresenting || xr.getSession()) return
    button.disabled = true
    let session: XRSession
    try {
      // Must run synchronously from the user's press, never on load or after a chunk fetch.
      session = await system.requestSession('immersive-vr')
    } catch {
      note.textContent = 'VR did not open. You can retry or keep playing on screen.'
      button.disabled = false
      return
    }
    if (!button.isConnected || !panel.open || !o.available()) {
      await session.end().catch(() => {})
      button.disabled = false
      return
    }
    o.pause()
    let tour: ReturnType<typeof makeTour> | undefined
    let closed = false, closing = false, failed = false
    const leave = () => {
      if (closing || closed) return
      closing = true
      void session.end().catch(() => { closing = false })
    }
    const next = () => {
      if (!closing && !closed && session.visibilityState === 'visible' && tour && !tour.next()) leave()
    }
    const restore = () => {
      if (closed) return
      closed = true
      session.removeEventListener('select', next)
      session.removeEventListener('squeeze', leave)
      renderer.domElement.removeEventListener('webglcontextlost', leave)
      window.removeEventListener('pagehide', leave)
      window.removeEventListener('gd-auth-changed', leave)
      renderer.setAnimationLoop(null)
      xr.enabled = false
      xr.setReferenceSpaceType('local-floor')
      xr.setFramebufferScaleFactor(1)
      tour?.dispose()
      button.disabled = false
      note.textContent = failed ? 'VR stopped. Continue playing on screen or retry.' : info
      o.resume()
    }
    try {
      xr.enabled = true
      xr.setReferenceSpaceType('local')
      xr.setFramebufferScaleFactor(0.7)
      const start = xr.setSession(session)
      // Three restores the canvas and camera first. Then the normal render loop can resume.
      session.addEventListener('end', restore, { once: true })
      renderer.domElement.addEventListener('webglcontextlost', leave)
      window.addEventListener('pagehide', leave)
      window.addEventListener('gd-auth-changed', leave)
      await start
      if (closed || closing) return
      tour = makeTour(o, route, session)
      session.addEventListener('select', next)
      session.addEventListener('squeeze', leave)
      // Use Three's XR-only loop. Window animation frames keep their existing owner.
      xr.setAnimationLoop((_time, frame) => {
        if (closed || closing || frame.session !== session || session.visibilityState !== 'visible') return
        try {
          const space = xr.getReferenceSpace()
          if (space && frame.getViewerPose(space)) tour?.draw()
        } catch { failed = true; leave() }
      })
    } catch {
      failed = true
      await session.end().catch(() => {})
      restore()
    }
  }
}
