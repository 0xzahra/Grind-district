// One cropped city figure on demand. Only the clone is posed; never move a
// resident, touch the city camera, or dispose its shared mesh and materials.
import * as THREE from 'three'
import { aim, posedHuman, releaseHuman, type HumanModel } from './humans.ts'
import type { Gesture } from './peopleScenes.ts'

function poseFor(root: THREE.Group) {
  const bone = (name: string) => root.getObjectByName('Bip01_' + name)!
  const head = bone('Head'), arm = bone('L_UpperArm'), fore = bone('L_Forearm'), hand = bone('L_Hand')
  if (!head || !arm || !fore || !hand) return
  const pos = new THREE.Vector3(), parent = new THREE.Quaternion(), turn = new THREE.Quaternion()
  const side = Math.sign(arm.getWorldPosition(pos).x) || 1
  const rest = [head, arm, fore].map(part => ({ part, rotation: part.quaternion.clone() }))
  const armRest = rest.slice(1)
  const inverse = new THREE.Quaternion()
  const dir = (x: number, y: number, z: number) => pos.set(x * side, y, z).normalize()
  const up = new THREE.Vector3(0, 1, 0), across = new THREE.Vector3(1, 0, 0)
  return (gesture: Gesture, seconds: number) => {
    // Rebuild from rest on each frame, including a user replay. A glance,
    // pause and nod each have a different peak, then a gentle release.
    for (const { part, rotation } of rest) part.quaternion.copy(rotation)
    const rise = THREE.MathUtils.smoothstep(seconds, 0.1, 0.85)
    const fall = THREE.MathUtils.smoothstep(seconds, 1.35, 2.35)
    const weight = rise - 0.43 * fall
    const wave = gesture === 'wave', ask = gesture === 'ask'
    root.position.y = Math.sin(seconds * 2.5) * 0.006
    root.rotation.y = gesture === 'turn' ? -0.24 * weight : 0.07 * weight
    const nod = THREE.MathUtils.smoothstep(seconds, 0.3, 0.85) - THREE.MathUtils.smoothstep(seconds, 0.9, 1.5)
    const pitch = gesture === 'nod' ? 0.34 * nod : gesture === 'pause' ? 0.49 * weight : 0.025 * weight
    turn.setFromAxisAngle(gesture === 'turn' ? up : across, gesture === 'turn' ? -0.66 * weight : pitch)
    head.parent!.getWorldQuaternion(parent)
    head.quaternion.premultiply(inverse.copy(parent).invert().multiply(turn).multiply(parent))
    if (ask || wave || gesture === 'offer') {
      const lift = wave || ask
      aim(arm, fore, lift ? dir(0.63, -0.27, 0.47) : dir(0.32, -0.82, 0.42))
      aim(fore, hand, lift ? dir(wave ? Math.sin(seconds * 8) * 0.29 : -0.11, 0.95, 0.22) : dir(0.24, 0.45, 0.85))
      for (const { part, rotation } of armRest) part.quaternion.slerp(rotation, 1 - weight)
    }
  }
}

export function mountActor(canvas: HTMLCanvasElement, replay: HTMLButtonElement) {
  const options = { alpha: true, antialias: true, powerPreference: 'low-power' as const, preserveDrawingBuffer: true }
  const context = canvas.getContext('webgl2', options) as WebGL2RenderingContext | null
  if (!context) return
  const renderer = new THREE.WebGLRenderer({ canvas, context, ...options })
  renderer.setSize(320, 300, false)
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-0.52, 0.52, 0.4875, -0.4875, 0.1, 5)
  camera.position.set(0.05, 1.34, 3)
  const key = new THREE.DirectionalLight(0xfff7e8, 2.15)
  key.position.set(0.6, 1.7, 3)
  const rim = new THREE.DirectionalLight(0xd6ffef, 1.8)
  rim.position.set(-1.6, 1.5, -1)
  scene.add(key, rim, new THREE.HemisphereLight(0xfff5e9, 0xb4b1a8, 1.75))

  let actor: THREE.Group | undefined, current: HumanModel | undefined
  let pose: ReturnType<typeof poseFor>, gesture: Gesture
  let closed = false, frame = 0
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const clear = () => {
    cancelAnimationFrame(frame)
    replay.hidden = canvas.hidden = true
    if (!actor) return
    scene.remove(actor)
    releaseHuman(actor)
    const body = actor.getObjectByName('Person') as THREE.SkinnedMesh | undefined
    body?.skeleton.dispose()
    actor = pose = undefined
  }
  function dispose() {
    if (closed) return
    closed = true
    clear()
    replay.onclick = null
    reduce.removeEventListener('change', play)
    canvas.removeEventListener('webglcontextlost', dispose)
    renderer.dispose()
    if (!context!.isContextLost()) renderer.forceContextLoss()
  }
  function play() {
    if (!pose || closed) return
    cancelAnimationFrame(frame)
    const start = performance.now()
    let last = -100
    replay.hidden = reduce.matches
    function tick(now: number) {
      if (closed || !pose || !canvas.isConnected) return
      const still = reduce.matches || document.hidden
      const t = still ? 0.9 : Math.min(2.35, (now - start) / 1000)
      if (!still && t < 2.35) {
        frame = requestAnimationFrame(tick)
        if (now - last < 40) return
      }
      last = now
      try {
        pose(gesture, t)
        renderer.render(scene, camera)
        canvas.hidden = false
      } catch { dispose() }
    }
    tick(start)
  }
  replay.onclick = play
  reduce.addEventListener('change', play)
  canvas.addEventListener('webglcontextlost', dispose)
  return {
    dispose,
    show(model: HumanModel, next: Gesture) {
      if (closed) return
      gesture = next
      if (current === model) { play(); return }
      clear()
      current = model
      const root = posedHuman(model, { pose: 'stand', onReady: () => {
        if (closed || actor !== root) return
        pose = poseFor(root)
        play()
      } })
      actor = root
      scene.add(root)
    },
  }
}
