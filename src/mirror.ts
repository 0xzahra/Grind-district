// A sharp mirror: a real reflection drawn at the screen's own resolution, so you can see yourself clearly and take a
// mirror selfie. It costs a second view of the room only while someone is close enough to see it (within `near`
// metres and in front of the glass); further away it keeps its last picture and draws nothing extra.
// Phones: no multisampling on the mirror's target (half-float with MSAA renders black on some Android GPUs).
import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { getSave } from './state.ts'
import { beginReflection,endReflection,inReflection,reflectionDue,reflectionSize } from './reflectionBudget.ts'

const coarse = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

/** The mirror's picture size: the screen's pixels (at most 2048 a side), a little less on Low graphics. */
function pictureSize(): [number, number] {
  const dpr = Math.min(coarse() ? 2 : 2.5, window.devicePixelRatio || 1)
  const g = getSave().graphics
  const k = g === 'low' ? 0.6 : g === 'medium' ? 0.85 : 1
  return reflectionSize(window.innerWidth*dpr*k,window.innerHeight*dpr*k,coarse(),g)
}

export function sharpMirror(w: number, h: number, opts: { near?: number; tint?: number } = {}): THREE.Mesh {
  const [tw, th] = pictureSize()
  const m = new Reflector(new THREE.PlaneGeometry(w, h), { textureWidth: tw, textureHeight: th, color: opts.tint ?? 0xeef2f4, clipBias: 0.002, multisample: coarse() ? 0 : 4 })
  m.name = 'mirror'
  m.userData.ghost = true
  m.raycast = () => undefined
  const draw = m.onBeforeRender
  const at = new THREE.Vector3(), face = new THREE.Vector3(), toEye = new THREE.Vector3()
  const near = opts.near ?? 7.5
  let last=-Infinity
  const lastPosition=new THREE.Vector3(Infinity,Infinity,Infinity),lastRotation=new THREE.Quaternion()
  m.onBeforeRender = function (renderer, scene, camera, geometry, material, group) {
    if(inReflection())return
    m.getWorldPosition(at)
    face.set(0, 0, 1).transformDirection(m.matrixWorld)
    toEye.copy(camera.position).sub(at)
    if (toEye.lengthSq() > near * near || toEye.dot(face) <= 0) return
    const now=performance.now()
    const moved=lastPosition.distanceToSquared(camera.position)>.0025||lastRotation.angleTo(camera.quaternion)>.02
    if(!reflectionDue(now,last,moved,coarse())||!beginReflection())return
    try {
      draw.call(this,renderer,scene,camera,geometry,material,group)
      last=now;lastPosition.copy(camera.position);lastRotation.copy(camera.quaternion)
    } finally {endReflection()}
  }
  // Follow the screen size; once the mirror's room is gone, let its picture go too.
  const inScene = () => { let o: THREE.Object3D | null = m; while (o) { if ((o as THREE.Scene).isScene) return true; o = o.parent } return false }
  const resize = () => {
    if (!inScene()) { window.removeEventListener('resize', resize); m.dispose(); return }
    const [a, b] = pictureSize(); m.getRenderTarget().setSize(a, b)
  }
  window.addEventListener('resize', resize)
  return m
}

/** A full-length wall mirror in a slim frame, facing +z, its foot on the floor. Returns the group to place. */
export function wallMirror(frame: THREE.Material, w = 0.9, h = 1.85): THREE.Group {
  const g = new THREE.Group(); g.name = 'wall-mirror'
  const lip = 0.045
  for (const [x, y, bw, bh] of [[0, 0.12 + h + lip / 2, w + lip * 2, lip], [0, 0.12 - lip / 2, w + lip * 2, lip], [-(w + lip) / 2, 0.12 + h / 2, lip, h], [(w + lip) / 2, 0.12 + h / 2, lip, h]] as const) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.04), frame); b.position.set(x, y, 0.02); b.castShadow = false; g.add(b)
  }
  const back = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), frame); back.position.set(0, 0.12 + h / 2, 0.005); g.add(back)
  const glass = sharpMirror(w, h); glass.position.set(0, 0.12 + h / 2, 0.022); g.add(glass)
  return g
}
