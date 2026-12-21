import * as THREE from 'three'

const seasons = {
  default: 'City default', spring: 'Spring', summer: 'Summer', autumn: 'Autumn', winter: 'Winter',
} as const
const phases = { neutral: 'Neutral', 'el-nino': 'El Niño', 'la-nina': 'La Niña' } as const
type Season = keyof typeof seasons
type Phase = keyof typeof phases
type Choice = { season: Season; phase: Phase }
const storageKey = 'gd.studio.climateView'
let choice: Choice = { season: 'default', phase: 'neutral' }
try {
  const saved: Partial<Choice> = JSON.parse(localStorage.getItem(storageKey) ?? '{}') ?? {}
  if (saved.season && Object.hasOwn(seasons, saved.season)) choice.season = saved.season
  if (saved.phase && Object.hasOwn(phases, saved.phase)) choice.phase = saved.phase
} catch { /* optional local appearance preference */ }

const phaseNote: Record<Phase, string> = {
  neutral: 'Neutral: use the regular city weather. The tropical Pacific has neither the warm El Niño pattern nor the cool La Niña pattern.',
  'el-nino': 'El Niño: the tropical Pacific is warmer than usual. This city preview adds warmer light and haze; real effects vary by place and season.',
  'la-nina': 'La Niña: the tropical Pacific is cooler than usual. This city preview adds cooler light and spells of rain; it is not a forecast for your area.',
}
type UI = {
  para: (text: string, cls?: string) => HTMLElement
  button: (label: string, cls: string, run: () => void) => HTMLElement
}
export function climateNodes(h: UI, leave: () => void, back: () => void): HTMLElement[] {
  const rows = () => {
    const seasonRow = document.createElement('div')
    const phaseRow = document.createElement('div')
    seasonRow.className = phaseRow.className = 'chip-row'
    seasonRow.setAttribute('role', 'group'); seasonRow.setAttribute('aria-label', 'Visual season')
    phaseRow.setAttribute('role', 'group'); phaseRow.setAttribute('aria-label', 'Pacific climate pattern')
    const sync = (key: keyof Choice, row: HTMLElement) => row.querySelectorAll<HTMLElement>('button').forEach(el => {
      const active = choice[key] === el.dataset.value
      el.classList.toggle('primary', active); el.classList.toggle('ghost', !active)
      el.setAttribute('aria-pressed', String(active))
    })
    const selected = h.para('', 'muted'); selected.setAttribute('role', 'status')
    const save = () => {
      try { localStorage.setItem(storageKey, JSON.stringify(choice)) } catch { /* optional */ }
      sync('season', seasonRow); sync('phase', phaseRow)
      selected.textContent = 'Selected: ' + seasons[choice.season] + '. ' + phaseNote[choice.phase]
    }
    for (const [value, label] of Object.entries(seasons)) {
      const b = h.button(label, 'ghost', () => { choice.season = value as Season; save() })
      b.dataset.value = value; seasonRow.append(b)
    }
    for (const [value, label] of Object.entries(phases)) {
      const b = h.button(label, 'ghost', () => { choice.phase = value as Phase; save() })
      b.dataset.value = value; phaseRow.append(b)
    }
    sync('season', seasonRow); sync('phase', phaseRow)
    selected.textContent = 'Selected: ' + seasons[choice.season] + '. ' + phaseNote[choice.phase]
    return [h.para('Visual season', 'kicker'), seasonRow, h.para('El Niño and La Niña', 'kicker'), phaseRow, selected]
  }
  const source = document.createElement('a')
  source.href = 'https://www.noaa.gov/understanding-el-nino'
  source.target = '_blank'; source.rel = 'noopener noreferrer'; source.textContent = 'Learn about El Niño and La Niña at NOAA'
  return [
    h.para('Try four seasons and two Pacific climate patterns. These are visual examples in the 3D city, not a forecast or changes to the market or your game balance.'),
    ...rows(),
    h.button('See the city', 'primary', leave),
    h.para('Climate and daily life', 'kicker'),
    h.para('Seasons recur each year. El Niño and La Niña shift weather patterns for months. Climate change is a longer-term shift that can increase risks such as extreme heat and coastal flooding.'),
    h.para('Protect shade trees and wetlands, keep storm drains free of waste, and use less energy where you can. Trees help cool streets; wetlands can soften coastal flooding.'),
    source, h.button('Back', 'ghost', back),
  ]
}

const looks = {
  spring: { foliage: 0xe3ffc5, glow: 0x90b053, sheen: .08, light: 0xffbc9a, shade: .1, sun: 1 },
  summer: { foliage: 0xffffff, glow: 0, sheen: 0, light: 0xffb965, shade: .23, sun: 1.1 },
  autumn: { foliage: 0xfbaa58, glow: 0x9b380b, sheen: .24, light: 0xffaf64, shade: .27, sun: .96 },
  winter: { foliage: 0xd9edee, glow: 0xdcecf8, sheen: .12, light: 0x9ab9ef, shade: .42, sun: .94 },
} as const

export function createCarbonClimate(scene: THREE.Scene, foliage: THREE.MeshLambertMaterial,
  ground: THREE.MeshStandardMaterial, weather: { force: (on: boolean | null) => void }, mobile: boolean) {
  const count = mobile ? 80 : 210
  const particles = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 5),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, opacity: .8, depthWrite: false }), count)
  particles.visible = false; particles.frustumCulled = false; particles.raycast = () => undefined; scene.add(particles)
  const drops = Array.from({ length: count }, () => new THREE.Vector3(Math.random() * 20 - 10, Math.random() * 10, Math.random() * 20 - 10))
  const pose = new THREE.Object3D(), tint = new THREE.Color()
  const groundGlow = ground.emissive.clone(), groundGlowStrength = ground.emissiveIntensity
  const leafGlow = foliage.emissive.clone(), leafGlowStrength = foliage.emissiveIntensity
  let storms = 0, lastPhase: Phase = 'neutral'
  return {
    light(fog: THREE.FogExp2 | null, sun: THREE.DirectionalLight, night: number) {
      const look = choice.season === 'default' ? undefined : looks[choice.season]
      if (foliage.map) foliage.color.setHex(look?.foliage ?? 0xffffff)
      if (look) {
        foliage.emissive.setHex(look.glow); foliage.emissiveIntensity = look.sheen * (1 - night * .75)
        sun.color.lerp(tint.setHex(look.light), look.shade * (1 - night))
        sun.intensity *= look.sun
      } else {
        foliage.emissive.copy(leafGlow); foliage.emissiveIntensity = leafGlowStrength
      }
      if (choice.season === 'winter') {
        ground.emissive.setHex(0xcadff1); ground.emissiveIntensity = .075 * (1 - night * .75)
      } else {
        ground.emissive.copy(groundGlow); ground.emissiveIntensity = groundGlowStrength
      }
      if (choice.phase === 'el-nino') {
        sun.color.lerp(tint.setHex(0xffae69), .28 * (1 - night))
        if (fog) { fog.color.lerp(tint.setHex(0xd7b08a), .34 * (1 - night)); fog.density *= 1.25 }
      } else if (choice.phase === 'la-nina') {
        sun.color.lerp(tint.setHex(0xa9c8f4), .35 * (1 - night))
        if (fog) { fog.color.lerp(tint.setHex(0xb6cada), .22 * (1 - night)); fog.density *= 1.12 }
      }
    },
    tick(dt: number, camera: THREE.Camera, outside: boolean, calm: boolean) {
      if (choice.phase !== lastPhase) { storms = 0; lastPhase = choice.phase }
      if (choice.phase === 'la-nina') { storms = (storms + dt) % 55; weather.force(storms < 21) }
      else weather.force(null)
      const leaf = choice.season === 'autumn', snow = choice.season === 'winter'
      particles.visible = outside && !calm && (leaf || snow || choice.season === 'spring')
      if (!particles.visible) return
      particles.material.color.setHex(snow ? 0xf1faff : leaf ? 0xdf904d : 0xffc5d9)
      for (let i = 0; i < drops.length; i++) {
        const xyz = drops[i]!
        xyz.y -= dt * (leaf ? 1.1 : .75)
        if (xyz.y < 0) { xyz.y += 10; xyz.x = Math.random() * 20 - 10; xyz.z = Math.random() * 20 - 10 }
        pose.position.set(camera.position.x + xyz.x + .6 * Math.sin(xyz.y + i), camera.position.y - 2 + xyz.y, camera.position.z + xyz.z)
        pose.quaternion.copy(camera.quaternion)
        pose.scale.setScalar(snow ? .035 : leaf ? .08 : .052)
        pose.updateMatrix(); particles.setMatrixAt(i, pose.matrix)
      }
      particles.instanceMatrix.needsUpdate = true
    },
  }
}

/** Small walk-up exhibit under the Carbon Desk canopy; it doesn't narrow the door approach. */
export function carbonDeskExhibit(x: number, z: number): THREE.Group {
  const booth = new THREE.Group()
  booth.name = 'carbon-desk-exhibit'
  const at = (mesh: THREE.Mesh, dx: number, y: number, dz: number) => {
    mesh.position.set(x + dx, y, z + dz)
    mesh.userData.ghost = true
    booth.add(mesh)
    return mesh
  }
  const brass = new THREE.MeshStandardMaterial({color: 0xd3ac60, roughness: .36, metalness: .45})
  const green = new THREE.MeshStandardMaterial({color: 0x174335, roughness: .68})
  const cream = new THREE.MeshStandardMaterial({color: 0xf2e3c8, roughness: .58})
  const canvas = document.createElement('canvas')
  canvas.width = 256; canvas.height = 512
  const g = canvas.getContext('2d')!
  g.fillStyle = '#153d30'; g.fillRect(0,0,256,512)
  g.fillStyle = '#f5e6bd'; g.textAlign = 'center'; g.font = 'bold 30px sans-serif'
  g.fillText('CLIMATE DESK',128,65)
  for (const [i, label, color] of [
    [0, 'SPRING','#9fd5aa'], [1, 'SUMMER','#ffda88'], [2, 'AUTUMN','#d98c46'], [3, 'WINTER','#e0f3f5'],
  ] as const) {
    const y = 116 + i*76
    g.fillStyle = color; g.beginPath(); g.arc(51,y-8,14,0,Math.PI*2); g.fill()
    g.fillStyle = '#f5e6bd'; g.textAlign = 'left'; g.font = 'bold 27px sans-serif'; g.fillText(label,76,y)
  }
  g.fillStyle = '#f5e6bd'; g.textAlign = 'center'; g.font = 'bold 23px sans-serif'
  g.fillText('EL NIÑO · LA NIÑA',128,445)
  g.font = '19px sans-serif'; g.fillText('Explore at the door',128,480)
  const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace
  at(new THREE.Mesh(new THREE.BoxGeometry(.09,1.55,.69),brass), .13,1.37,-.99)
  at(new THREE.Mesh(new THREE.PlaneGeometry(.64,1.48),new THREE.MeshBasicMaterial({map,toneMapped:false})), .18,1.37,-.99).rotation.y = Math.PI/2
  at(new THREE.Mesh(new THREE.BoxGeometry(.40,.63,.68),green), .30,.315,.99)
  at(new THREE.Mesh(new THREE.BoxGeometry(.44,.055,.72),cream), .30,.66,.99)
  for(const [i,h] of [.18,.27,.22].entries()) {
    at(new THREE.Mesh(new THREE.CylinderGeometry(.09,.07,.12,10),brass), .32,.747,.78+i*.20)
    at(new THREE.Mesh(new THREE.SphereGeometry(.095,8,6),green), .32,.79+h/3,.78+i*.20).scale.y = 1.4
  }
  return booth
}
