import { CTRL } from './metroRoute.ts'
import * as THREE from 'three'
import type { Graphics } from './logic.ts'
import { createOuterDistrict } from './outerDistrict.ts'

/**
 * Skyline beyond the walkable city: towers with real-scale façades. Every tower is an instanced box, but its
 * windows are laid out in world units (a floor every 3.6 m, a window bay every 3.2 m), so a short tower has a few
 * floors and a tall one has many, the way real buildings read from a distance. Three façade types (glass offices,
 * stone residential towers with balconies, and bronze glass), a darker lobby at street level, setback upper
 * floors, spires and aviation lights on the tallest, rooftop plant, and lit windows that come on at night.
 * About eight draw calls in all, whatever the count.
 */
const FLOOR = 3.6, BAY = 3.2
const TILE_FLOORS = 8, TILE_BAYS = 4

/** One façade tile: TILE_BAYS bays by TILE_FLOORS floors. Albedo plus a glow map of lit panes. */
function facade(kind: 'glass' | 'stone' | 'bronze', seed: number): { map: THREE.CanvasTexture; glow: THREE.CanvasTexture } {
  const W = 256, H = 256
  const bw = W / TILE_BAYS, fh = H / TILE_FLOORS
  const a = document.createElement('canvas'); a.width = W; a.height = H
  const e = document.createElement('canvas'); e.width = W; e.height = H
  const g = a.getContext('2d')!, ge = e.getContext('2d')!
  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H)
  // Studio windows show soft interior ambient light falling from the ceiling.
  // The gradient retains shadow at the lower part of each room, not a white rectangle.
  const interiorGlow = (x:number,y:number,w:number,h:number,warm:boolean) => {
    const glow=ge.createLinearGradient(0,y,0,y+h)
    glow.addColorStop(0,warm?'#efe7d6':'#e4e9e5')
    glow.addColorStop(.35,warm?'#c8bda6':'#b9c5c2')
    glow.addColorStop(1,warm?'#736b5a':'#697875')
    ge.fillStyle=glow;ge.fillRect(x,y,w,h)
  }
  if (kind === 'stone') {
    // Warm stone with punched windows and a balcony slab on every floor.
    g.fillStyle = __STUDIO_TITLE__?'#f2ece1':'#d9d0c2'; g.fillRect(0, 0, W, H)
    for (let f = 0; f < TILE_FLOORS; f++) {
      const y = f * fh
      g.fillStyle = __STUDIO_TITLE__?'#e3d9ca':'#c4b9a8'; g.fillRect(0, y + fh - 5, W, 5)
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, y + fh - 1, W, 1)
      for (let b = 0; b < TILE_BAYS; b++) {
        const x = b * bw
        const wx = x + 10, wy = y + 7, ww = bw - 20, wh = fh - 17
        const grad = g.createLinearGradient(0, wy, 0, wy + wh); grad.addColorStop(0, '#6f8494'); grad.addColorStop(1, '#4d5d6a')
        g.fillStyle = grad; g.fillRect(wx, wy, ww, wh)
        g.fillStyle = '#efe8dc'; g.fillRect(wx + ww / 2 - 1, wy, 2, wh)
        if (rnd() < 0.35) { g.fillStyle = 'rgba(240,232,214,0.75)'; g.fillRect(wx, wy, ww, wh * (0.3 + rnd() * 0.5)) }
        // Balcony rail on alternate bays.
        if ((b + f) % 2 === 0) { g.fillStyle = 'rgba(60,64,70,0.55)'; g.fillRect(x + 4, y + fh - 12, bw - 8, 7) }
        if (rnd() < 0.42) { const warm=rnd()<.5;if(__STUDIO_TITLE__)interiorGlow(wx,wy,ww,wh,warm);else{ge.fillStyle=warm?'#ffd9a0':'#ffe9c8';ge.fillRect(wx,wy,ww,wh)} }
      }
    }
  } else {
    // Curtain wall: spandrel band per floor, glass with a sky sheen, thin mullions.
    const frame = __STUDIO_TITLE__ ? (kind==='bronze'?'#e8dfd0':'#f2ece1') : kind === 'bronze' ? '#6b5a44' : '#8d979f'
    g.fillStyle = frame; g.fillRect(0, 0, W, H)
    for (let f = 0; f < TILE_FLOORS; f++) {
      const y = f * fh
      g.fillStyle = __STUDIO_TITLE__ ? '#ddd3c3' : kind === 'bronze' ? '#5a4a36' : '#6f7a84'; const band=__STUDIO_TITLE__?10:7; g.fillRect(0, y + fh - band, W, band)
      for (let b = 0; b < TILE_BAYS; b++) {
        for (let p = 0; p < 2; p++) {
          const inset=__STUDIO_TITLE__?4:1.5
          const x = b * bw + p * (bw / 2) + inset
          const pw = bw / 2 - inset*2, ph = fh - (__STUDIO_TITLE__?13:9)
          const grad = g.createLinearGradient(x, y, x + pw * 0.6, y + ph)
          if (kind === 'bronze') { grad.addColorStop(0, '#a08868'); grad.addColorStop(1, '#5e4c38') }
          else { grad.addColorStop(0, '#c7d6e2'); grad.addColorStop(0.55, '#8ea3b4'); grad.addColorStop(1, '#6a7f90') }
          g.fillStyle = grad; g.fillRect(x, y + 1, pw, ph)
          if (rnd() < 0.18) { g.fillStyle = 'rgba(235,238,240,0.55)'; g.fillRect(x, y + 1, pw, ph * (0.25 + rnd() * 0.5)) }
          if (rnd() < 0.36) { const warm=rnd()<.6;if(__STUDIO_TITLE__)interiorGlow(x,y+1,pw,ph,warm);else{ge.fillStyle=warm?'#fff1d6':'#d8ecff';ge.fillRect(x,y+1,pw,ph)} }
        }
      }
      // Whole office floors lit together now and then.
      if (rnd() < 0.12) { if(__STUDIO_TITLE__)interiorGlow(0,y+1,W,fh-13,true);else{ge.fillStyle='rgba(255,240,214,0.9)';ge.fillRect(0,y+1,W,fh-9)} }
    }
  }
  if(__STUDIO_TITLE__){
    for(let f=0;f<TILE_FLOORS;f++)for(let b=0;b<TILE_BAYS;b++){
      const y=f*fh,x=b*bw
      if(kind==='stone'){
        const wx=x+10,wy=y+7,ww=bw-20,wh=fh-17
        g.clearRect(wx+1,wy+1,ww/2-2,wh-2)
        g.clearRect(wx+ww/2+1,wy+1,ww/2-2,wh-2)
      }else for(let p=0;p<2;p++)g.clearRect(x+p*bw/2+5,y+2,bw/2-10,fh-15)
    }
  }
  const out = [a, e].map((c, i) => {
    const t = new THREE.CanvasTexture(c)
    if (i === 0 || __STUDIO_TITLE__) t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = 4
    return t
  })
  return { map: out[0]!, glow: out[1]! }
}

/** Lay the façade in world units: floors by height, bays along each wall; roofs plain; a lobby at street level. */
function worldFacade(mat: THREE.MeshStandardMaterial, lobby: string, glass=false, windowNight={value:0}): void {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.gdWindowNight = windowNight
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGdW;\nvarying vec3 vGdN;')
      .replace('#include <project_vertex>', `#include <project_vertex>
  vec4 gdW = vec4(transformed, 1.0);
  vec3 gdN = objectNormal;
  #ifdef USE_INSTANCING
    gdW = instanceMatrix * gdW;
    gdN = mat3(instanceMatrix) * gdN;
  #endif
  vGdW = (modelMatrix * gdW).xyz;
  vGdN = normalize(mat3(modelMatrix) * gdN);`)
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vGdW;
varying vec3 vGdN;
uniform float gdWindowNight;
vec2 gdUv() {
  if (abs(vGdN.y) > 0.6) return vec2(0.003, 0.003);
  vec3 tng = normalize(vec3(-vGdN.z, 0.0, vGdN.x));
  return vec2(dot(vGdW, tng) / ${(BAY * TILE_BAYS).toFixed(2)}, vGdW.y / ${(FLOOR * TILE_FLOORS).toFixed(2)});
}`)
      .replace('#include <map_fragment>', `#ifdef USE_MAP
  vec4 gdTex = texture2D(map, gdUv());
  if (abs(vGdN.y) < 0.6 && vGdW.y < 4.2) gdTex.rgb = mix(gdTex.rgb, ${lobby}, 0.75);
  diffuseColor *= ${glass ? 'vec4(0.76,0.83,0.79,1.0-gdTex.a)' : 'gdTex'};
  ${glass ? `#ifdef USE_EMISSIVEMAP
  vec3 paneGlow=texture2D(emissiveMap,gdUv()).rgb;
  float lit=max(paneGlow.r,max(paneGlow.g,paneGlow.b));
  if(abs(vGdN.y)>0.6) diffuseColor.a=0.0;
  else diffuseColor.a=mix(diffuseColor.a, (1.0-gdTex.a)*0.64, gdWindowNight*lit);
  #endif` : ''}
#endif`)
      .replace('#include <emissivemap_fragment>', `#ifdef USE_EMISSIVEMAP
  vec3 gdGlow = texture2D(emissiveMap, gdUv()).rgb;
  if (abs(vGdN.y) > 0.6) gdGlow = vec3(0.0);
  if (vGdW.y < 4.2 && abs(vGdN.y) < 0.6) gdGlow = ${glass?'gdGlow * 0.92':'vec3(1.0, 0.86, 0.62) * 0.8'};
  totalEmissiveRadiance *= gdGlow;
#endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  ${!glass && __STUDIO_TITLE__ ? 'reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(0.89,0.87,0.80) * (0.12*gdWindowNight);' : ''}`)
  }
  mat.customProgramCacheKey = () => `gd-facade-${lobby}-${glass}`
}

export function createSkyline(scene: THREE.Scene, graphics: Graphics) {
  // The downtown beyond the playable limits is real ground, not naked sky.
  // Stop at the existing promenade so the sand and open sea remain untouched.
  if (__STUDIO_TITLE__) {
    // A single baked tile gives the far districts streets, sidewalks, courtyards and trees' planted beds.
    // No meshes for individual detail, no per-frame work or extra shadows.
    const tile=document.createElement('canvas');tile.width=512;tile.height=512
    const g=tile.getContext('2d')!
    g.fillStyle='#d4c6ad';g.fillRect(0,0,512,512)
    const road=32, walk=9
    for(const z of [0,256,512]) {
      g.fillStyle='#f0e2c6';g.fillRect(0,z-road/2-walk,512,road+2*walk)
      g.fillStyle='#777c79';g.fillRect(0,z-road/2,512,road)
      g.fillStyle='#f3e3a7';for(let x=0;x<512;x+=42)g.fillRect(x,z-1,21,2)
    }
    for(const x of [0,256,512]) {
      g.fillStyle='#f0e2c6';g.fillRect(x-road/2-walk,0,road+2*walk,512)
      g.fillStyle='#777c79';g.fillRect(x-road/2,0,road,512)
      g.fillStyle='#f3e3a7';for(let z=0;z<512;z+=42)g.fillRect(x-1,z,2,21)
    }
    // Mark pedestrian crossings at the real grid intersections, without extra geometry.
    g.fillStyle='#efe8d7';for(const x of [0,256,512])for(const z of [0,256,512])for(let k=-12;k<=12;k+=6){g.fillRect(x+k,z-24,3,8);g.fillRect(x+k,z+16,3,8);g.fillRect(x-24,z+k,8,3);g.fillRect(x+16,z+k,8,3)}
    for(const [x,z] of [[83,81],[340,83],[84,340],[340,340]]) {
      g.fillStyle='#b4bca0';g.fillRect(x,z,83,83);g.fillStyle='#e6d6bb';g.fillRect(x+8,z+8,67,67)
      g.fillStyle='#869e75';g.fillRect(x+15,z+15,53,53)
      g.strokeStyle='#ddd3b7';g.lineWidth=4;g.beginPath();g.moveTo(x+15,z+41);g.lineTo(x+68,z+41);g.moveTo(x+41,z+15);g.lineTo(x+41,z+68);g.stroke()
      g.fillStyle='#597151';for(const [dx,dz] of [[22,22],[60,22],[22,60],[60,60]]){g.beginPath();g.arc(x+dx,z+dz,6,0,Math.PI*2);g.fill()}
    }
    const map=new THREE.CanvasTexture(tile);map.colorSpace=THREE.SRGBColorSpace;map.wrapS=map.wrapT=THREE.RepeatWrapping;map.repeat.set(10,6.5);map.anisotropy=4
    const terrain = new THREE.Mesh(new THREE.PlaneGeometry(1000,650),new THREE.MeshStandardMaterial({map,color:0xece4d9,roughness:1}))
    terrain.rotation.x=-Math.PI/2;terrain.position.set(0,-.09,263);terrain.name='outer-city-land';terrain.userData.ghost=true;terrain.raycast=()=>undefined
    scene.add(terrain)
  }
  const count = graphics === 'high' ? 56 : graphics === 'medium' ? 42 : 26
  const kinds = ['glass', 'stone', 'bronze'] as const
  const windowNight={value:0}
  const mats = kinds.map((k, i) => {
    const t = facade(k, 11 + i * 97)
    const m = new THREE.MeshStandardMaterial({
      color: 0xffffff, map: t.map, emissive: 0xffffff, emissiveMap: t.glow, emissiveIntensity: 0.02,
      alphaTest:__STUDIO_TITLE__?.5:0, side:__STUDIO_TITLE__?THREE.DoubleSide:THREE.FrontSide, roughness: __STUDIO_TITLE__?.83:k === 'stone' ? 0.85 : 0.35, metalness: __STUDIO_TITLE__?0:k === 'stone' ? 0 : 0.35, envMapIntensity: __STUDIO_TITLE__?.35:k === 'stone' ? 0.3 : 0.9, fog: true,
    })
    worldFacade(m, __STUDIO_TITLE__?'vec3(0.70, 0.65, 0.56)':k === 'stone' ? 'vec3(0.32, 0.30, 0.28)' : 'vec3(0.16, 0.19, 0.22)',false,windowNight)
    return m
  })
  const roofMat = new THREE.MeshStandardMaterial({ color: __STUDIO_TITLE__?0xe5dbcc:0x8f969c, roughness: 0.9 })
  const plantMat = new THREE.MeshStandardMaterial({ color: __STUDIO_TITLE__?0xd0c7ba:0x9aa1a7, roughness: 0.8, metalness: 0.2 })
  const spireMat = new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: 0.25, metalness: 0.9 })
  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2030, toneMapped: false })
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)
  // Per kind: tower bodies (base + setbacks share one mesh).
  const bodies = mats.map((m) => new THREE.InstancedMesh(box, m, count * 3))
  const glazing=__STUDIO_TITLE__?mats.map(m=>{
    const gl=new THREE.MeshStandardMaterial({map:m.map,color:0xc9e5dc,emissive:0xffffff,emissiveMap:m.emissiveMap,emissiveIntensity:0,roughness:.15,metalness:.03,transparent:true,opacity:.14,alphaTest:.005,depthWrite:false,side:THREE.DoubleSide})
    worldFacade(gl,'vec3(0.70,0.65,0.56)',true,windowNight)
    const mesh=new THREE.InstancedMesh(box,gl,count*3)
    mesh.renderOrder=2
    return mesh
  }):[]
  const floorPlates=new THREE.InstancedMesh(box,new THREE.MeshStandardMaterial({color:0xd6cbb7,roughness:.94}),count*65)
  const cores=new THREE.InstancedMesh(box,new THREE.MeshStandardMaterial({color:0x8d9c95,roughness:.95}),count*3)
  let nFloors=0,nCores=0
  const used = [0, 0, 0]
  const parapets = new THREE.InstancedMesh(box, roofMat, count * 2)
  const plant = new THREE.InstancedMesh(box, plantMat, count * 3)
  const spires = new THREE.InstancedMesh(new THREE.ConeGeometry(0.5, 1, 8).translate(0, 0.5, 0), spireMat, count)
  const beacons = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 6, 4), beaconMat, count)
  let nPar = 0, nPlant = 0, nSpire = 0
  const tints: Record<(typeof kinds)[number], number[]> = {
    glass: __STUDIO_TITLE__?[0xfffcf4,0xf7f0e4,0xfff7e8,0xf3eadb,0xf9f3e8]:[0xe9f0f6, 0xd9ece9, 0xdfe5ee, 0xc9d9ea, 0xeef1f3],
    stone: [0xffffff, 0xf3ebe0, 0xe8e2da, 0xf6efe6],
    bronze: [0xffffff, 0xf0e2cf, 0xe6d6c0],
  }
  const m = new THREE.Object3D()
  const c = new THREE.Color()
  let rnd = 7
  const rand = () => ((rnd = (rnd * 16807) % 2147483647) / 2147483647)
  // Keep towers off the metro viaduct and out of the airport and Grind Park grounds.
  const line = new THREE.CatmullRomCurve3(CTRL.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal')
  const linePts = line.getSpacedPoints(Math.round(line.getLength() / 4))
  const grounds: Array<[number, number, number, number]> = [[130, -70, 482, 70], [-308, 94, -104, 214], [-116, -64, -84, -32], [80, -50, 128, -2]]
  const blocked = (x: number, z: number, rad: number) =>
    z - rad < -62 || linePts.some((p) => Math.hypot(p.x - x, p.z - z) < rad + 5) || grounds.some(([x0, z0, x1, z1]) => x > x0 - rad && x < x1 + rad && z > z0 - rad && z < z1 + rad)
  let skip = false
  const towerFootprints:{x:number;z:number;r:number}[]=[]
  const put = (kind: number, x: number, y: number, z: number, w: number, h: number, d: number, a: number, tint: number) => {
    if (skip) return
    const k = used[kind]!++
    m.position.set(x, y, z); m.rotation.set(0, -a, 0); m.scale.set(w, h, d); m.updateMatrix()
    bodies[kind]!.setMatrixAt(k, m.matrix)
    bodies[kind]!.setColorAt(k, c.setHex(tint))
    if(__STUDIO_TITLE__){
      glazing[kind]!.setMatrixAt(k,m.matrix)
      m.scale.set(w*.24,h,d*.24);m.updateMatrix();cores.setMatrixAt(nCores++,m.matrix)
      for(let f=0;f<Math.round(h/FLOOR);f++){
        m.position.set(x,y+f*FLOOR,z);m.scale.set(w-.1,.16,d-.1);m.updateMatrix()
        floorPlates.setMatrixAt(nFloors++,m.matrix)
      }
    }
  }
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + rand() * 0.05
    // Consume the same seeded draws even when the footprint falls on the beach or at sea.
    const rr = rand(), north = Math.sin(a) < -0.5
    const r = north ? 330 + rr * 120 : 104 + rr * 36
    const x = Math.cos(a) * r, z = Math.sin(a) * r
    const roll = rand()
    const kind = roll < 0.55 ? 0 : roll < 0.82 ? 1 : 2
    const tint = tints[kinds[kind]!][Math.floor(rand() * tints[kinds[kind]!].length)]!
    // Whole numbers of bays and floors, so windows meet the corners and the roof cleanly.
    const w = BAY * (3 + Math.floor(rand() * 4)), d = BAY * (3 + Math.floor(rand() * 4))
    skip = blocked(x, z, Math.hypot(w, d) / 2)
    if(!skip)towerFootprints.push({x,z,r:Math.hypot(w,d)/2})
    const tall = rand()
    const floors = kind === 1 ? 6 + Math.floor(tall * 14) : 6 + Math.floor(tall * tall * 24)
    const h = floors * FLOOR
    put(kind, x, 0, z, w, h, d, a, tint)
    let top = h, tw = w, td = d
    // One or two setbacks on the taller towers.
    if (floors > 14) {
      const f2 = 3 + Math.floor(rand() * Math.min(10, floors * 0.4))
      tw = Math.max(BAY * 2, w - BAY * (1 + Math.floor(rand() * 2))); td = Math.max(BAY * 2, d - BAY * (1 + Math.floor(rand() * 2)))
      put(kind, x, top, z, tw, f2 * FLOOR, td, a, tint)
      top += f2 * FLOOR
      if (floors > 22 && rand() < 0.6) {
        const f3 = 2 + Math.floor(rand() * 5)
        tw = Math.max(BAY * 2, tw - BAY * 2); td = Math.max(BAY * 2, td - BAY * 2)
        put(kind, x, top, z, tw, f3 * FLOOR, td, a, tint)
        top += f3 * FLOOR
      }
    }
    // Parapet and roof, plant boxes, a spire and an aviation light on the tallest.
    if (!skip) { m.position.set(x, top, z); m.rotation.set(0, -a, 0); m.scale.set(tw + 0.3, 0.9, td + 0.3); m.updateMatrix(); parapets.setMatrixAt(nPar++, m.matrix) }
    for (let k = 0; k < 2; k++) {
      m.position.set(x + (rand() - 0.5) * tw * 0.4, top + 0.9, z + (rand() - 0.5) * td * 0.4); m.scale.set(2 + rand() * 3, 1.2 + rand() * 2, 2 + rand() * 3); m.updateMatrix()
      if (!skip) plant.setMatrixAt(nPlant++, m.matrix)
    }
    if (top > 60 && kind !== 1) {
      const sh = 8 + rand() * 18
      if (skip) continue
      m.position.set(x, top + 0.9, z); m.rotation.set(0, 0, 0); m.scale.set(1.4, sh, 1.4); m.updateMatrix(); spires.setMatrixAt(nSpire, m.matrix)
      m.position.set(x, top + 0.9 + sh, z); m.scale.setScalar(0.9); m.updateMatrix(); beacons.setMatrixAt(nSpire, m.matrix)
      nSpire++
    }
  }
  bodies.forEach((b, i) => { b.count = used[i]!; if (b.instanceColor) b.instanceColor.needsUpdate = true })
  glazing.forEach((b,i)=>{b.count=used[i]!;b.instanceMatrix.needsUpdate=true})
  floorPlates.count=nFloors;cores.count=nCores
  parapets.count = nPar; plant.count = nPlant; spires.count = nSpire; beacons.count = nSpire
  for (const mesh of [...bodies, ...glazing, ...(__STUDIO_TITLE__?[floorPlates,cores]:[]), parapets, plant, spires, beacons]) {
    mesh.computeBoundingSphere()
    mesh.castShadow = false
    mesh.receiveShadow = false
    mesh.userData.ghost = true
    mesh.raycast = () => undefined
    scene.add(mesh)
  }
  const outer=__STUDIO_TITLE__?createOuterDistrict(scene,graphics,(x,z,w,d)=>{const rad=Math.hypot(w,d)/2;return blocked(x,z,rad)||towerFootprints.some(b=>Math.hypot(x-b.x,z-b.z)<rad+b.r+2)}):null
  const all = [...bodies, ...glazing, ...(__STUDIO_TITLE__?[floorPlates,cores]:[]), parapets, plant, spires, beacons]
  return {
    tick(t: number, night: number) {
      windowNight.value = THREE.MathUtils.clamp(night,0,1)
      outer?.setNight(windowNight.value)
      for (const mt of mats) mt.emissiveIntensity = __STUDIO_TITLE__ ? 0 : 0.01 + night * 0.32
      for (const mesh of glazing) mesh.material.emissiveIntensity = windowNight.value * 1.10
      beacons.visible = Math.sin(t * 2.4) > 0.2 && night > 0.2
    },
    /** Show or hide the whole skyline (used for poster stills taken from the air). */
    show(on: boolean) { for (const m of all) m.visible = on; if(outer)outer.group.visible=on },
  }
}
