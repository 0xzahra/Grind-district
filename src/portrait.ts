import * as THREE from 'three'

// Profile portrait: renders the player's own current avatar (full body, face to camera) into an
// offscreen target under a clean studio light, then returns a PNG data URL. One render on demand, never per frame.
/** Full-body portrait (profile), or with `head` a head-and-shoulders shot (Zahra's face on her card). */
export function createPortrait(renderer: THREE.WebGLRenderer, getObject: () => THREE.Object3D, opts: { w?: number; h?: number; head?: boolean; headY?: number; fullBody?: boolean } = {}) {
  const W = opts.w ?? 360
  const H = opts.h ?? 600
  const studio = new THREE.Scene()
  const key = new THREE.DirectionalLight(0xfff4e8, 1.6)
  key.position.set(1.6, 3, 3)
  const rim = new THREE.DirectionalLight(0xdfe8ff, 0.7)
  rim.position.set(-2, 2.5, -2.5)
  studio.add(key, rim, new THREE.HemisphereLight(0xf2f0ee, 0x3a332c, 0.9))
  const camera = new THREE.PerspectiveCamera(26, W / H, 0.05, 50)
  const box = new THREE.Box3()
  const size = new THREE.Vector3()
  const center = new THREE.Vector3()
  const extent = new THREE.Box3()
  const renderableBounds = (figure: THREE.Object3D) => {
    box.makeEmpty()
    figure.traverseVisible(object => {
      if (!(object instanceof THREE.Mesh)) return
      // A skinned model's cached bounds may belong to a different pose/location.
      if (object instanceof THREE.SkinnedMesh) {
        object.computeBoundingBox()
        if (object.boundingBox) box.union(extent.copy(object.boundingBox).applyMatrix4(object.matrixWorld))
      } else {
        if (!object.geometry.boundingBox) object.geometry.computeBoundingBox()
        if (object.geometry.boundingBox) box.union(extent.copy(object.geometry.boundingBox).applyMatrix4(object.matrixWorld))
      }
    })
    return !box.isEmpty()
  }
  /** `yaw` turns the figure (0 = facing the camera). With `into`, the shot is drawn straight into that canvas
   *  (no PNG step: fast enough to follow a drag) and the result is 'drawn'. */
  return (yaw = 0, into?: HTMLCanvasElement): string | null => {
    const obj = getObject()
    // Human outfit/model painting is asynchronous. Capturing during the gap
    // produced a seemingly valid PNG of just the contact shadow.
    const procedural = obj.userData.body as THREE.Object3D | undefined
    if (procedural && typeof obj.userData.ownFigure === 'function' &&
        !procedural.visible && !obj.children.some(c => c.userData.isPerson && c.visible)) return null
    const parent = obj.parent
    const visible = obj.visible
    const pos = obj.position.clone()
    const quat = obj.quaternion.clone()
    const target = new THREE.WebGLRenderTarget(W, H, { samples: 0 })
    const prevTarget = renderer.getRenderTarget()
    const prevExposure = renderer.toneMappingExposure
    const prevClear = renderer.getClearColor(new THREE.Color())
    const prevAlpha = renderer.getClearAlpha()
    const env = studio.environment
    // The avatar root never turns in the city: the body inside it does (it faces wherever the player last
    // walked). Zero that inner turn for the shot, or the portrait shows whichever side happens to face +z,
    // often the back.
    const inner = obj.children.map((child) => ({ child, yaw: child.rotation.y, visible: child.visible }))
    let results: string | null = null
    try {
      studio.add(obj)
      obj.visible = true // first-person/vehicle cameras hide the world avatar, not its portrait
      obj.position.set(0, 0, 0)
      obj.quaternion.identity()
      for (const { child } of inner) child.rotation.y = yaw // rig faces +z: toward the camera
      const selected = opts.fullBody
        ? inner.find(({ child }) => child.visible && child.userData.isPerson)?.child ??
          inner.find(({ child }) => child.visible && child === obj.userData.body)?.child ?? obj
        : obj
      if (opts.fullBody) {
        obj.visible = true
        for (const { child } of inner) if ((selected !== obj && child !== selected) || child instanceof THREE.Sprite) child.visible = false
      }
      const render = () => {
        obj.updateMatrixWorld(true)
        if (opts.fullBody) { if (!renderableBounds(selected)) return }
        else box.setFromObject(obj)
        box.getSize(size)
        box.getCenter(center)
        const tangent = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
        if (opts.fullBody) {
          // Front-on, with depth included and both camera axes fitted. Leave enough margin for a tall or wide outfit.
          const dist = Math.max(size.y / 2, size.x / (2 * camera.aspect), 0.2) * 1.16 / tangent + size.z / 2
          camera.position.set(center.x, center.y, center.z + dist)
        } else {
          if (opts.head) center.y = opts.headY ?? box.max.y - size.y * 0.115
          const h = opts.head ? (opts.headY ? opts.headY * 0.27 : size.y * 0.25) : Math.max(size.y, 0.5) * 1.12
          const dist = h / 2 / tangent
          camera.position.set(center.x + dist * (opts.head ? 0.22 : 0.18), center.y + h * (opts.head ? 0.08 : 0.04), center.z + dist)
        }
        camera.lookAt(center.x, center.y, center.z)
        studio.environment = parent instanceof THREE.Scene ? parent.environment : env
        studio.environmentIntensity = 0.35
        renderer.toneMappingExposure = 1.0
        renderer.setRenderTarget(target)
        renderer.setClearColor(0x000000, 0)
        renderer.clear()
        renderer.render(studio, camera)
        const px = new Uint8Array(W * H * 4)
        renderer.readRenderTargetPixels(target, 0, 0, W, H, px)
        const canvas = into ?? document.createElement('canvas')
        if (canvas.width !== W) canvas.width = W
        if (canvas.height !== H) canvas.height = H
        const ctx = canvas.getContext('2d')
        if (!ctx) return
        const img = ctx.createImageData(W, H)
        for (let y = 0; y < H; y++) img.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4)
        ctx.putImageData(img, 0, 0)
        results = into ? 'drawn' : canvas.toDataURL('image/png')
      }
      const standing = selected.userData.withStandingPortrait as ((render:()=>void)=>void) | undefined
      if (opts.fullBody && standing) standing(render)
      else render()
      return results
    } catch {
      return null
    } finally {
      studio.environment = env
      for (const item of inner) { item.child.rotation.y = item.yaw; item.child.visible = item.visible }
      obj.visible = visible
      parent?.add(obj)
      obj.position.copy(pos)
      obj.quaternion.copy(quat)
      obj.updateMatrixWorld(true)
      renderer.setRenderTarget(prevTarget)
      renderer.setClearColor(prevClear, prevAlpha)
      renderer.toneMappingExposure = prevExposure
      target.dispose()
    }
  }
}
