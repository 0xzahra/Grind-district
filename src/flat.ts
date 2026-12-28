import { SUMMIT_VENUE } from './summitPlan.ts'
import { GADGETS } from './lanes.ts'
import { assetUrl } from './assets.ts'
import { GALLERY_FOOT, SHOW_BUILDERS_HUB_BUILDING } from './galleryPlan.ts'
import { CAFE_NAME, SHOW_GRANT_CAFE } from './cafeFlag.ts'
import { bootCitizens, stepCitizens, type CitizenSim } from './citizens.ts'
import { HOUSES, type HouseId } from './houses.ts'
import { createInput } from './input.ts'
import { drawMinimap } from './minimap.ts'
import { applyPrefs } from './prefs.ts'
import { decodeShare, seasonAt, rankFor, type DroneId, type MaskId, type PanelId } from './logic.ts'
import { CITY_LIMIT, PLAYER_R, resolveCollision, type Obstacle } from './physics.ts'
import { getSave, rememberPlace, tickMarket } from './state.ts'
import { mountUi } from './ui.ts'
import { initCareer, renderCareer, getCareer } from './career.ts'
import { JOBS } from './careerData.ts'
import { publishProfile } from './share.ts'
import { districtName } from './world.ts'
import { GUIDE } from './guide.ts'
import { installLayers } from './layers.ts'
import { cityMentor } from './cityMentor.ts'
import { practiceTarget } from './lessonLinks.ts'
import { mountFirstLessonCard } from './firstLessonCard.ts'

const WALK = 2.7
const RUN = 5.5

type Spot = {
  id: string
  x: number
  z: number
  r: number
  title: string
  body: string
  action?: PanelId
  enter?: string
  house?: HouseId
  /** Opens something that is not a panel (the Chain Atlas, the Builders Hub). */
  run?: () => void
}

type Block = { x: number; z: number; w: number; d: number; label: string }

function must<T extends Element>(selector: string): T {
  const node = document.querySelector<T>(selector)
  if (!node) throw new Error(`Missing ${selector}`)
  return node
}

function door(x: number, z: number, w: number, d: number, side: 'px' | 'nx' | 'pz' | 'nz'): { x: number; z: number } {
  const step = 1.45
  if (side === 'pz') return { x, z: z + d / 2 + step }
  if (side === 'nz') return { x, z: z - d / 2 - step }
  if (side === 'px') return { x: x + w / 2 + step, z }
  return { x: x - w / 2 - step, z }
}

const blocks: Block[] = [
  { x: 0, z: -48, w: 16, d: 11, label: 'Campus' },
  { ...SUMMIT_VENUE, label: 'Conference' },
  { x: -16, z: -54, w: 8, d: 7, label: SHOW_GRANT_CAFE ? 'Café' : 'McGrind' }, // index 2: citySpots() reads blocks by index
  { x: 12, z: -36, w: 3.2, d: 2.2, label: 'Lessons desk' },
  { x: -48, z: 0, w: 12, d: 16, label: 'Trading floor' },
  { x: 48, z: 0, w: 12, d: 16, label: 'Meme Gallery' },
  { x: 0, z: 48, w: 16, d: 11, label: 'Mempool' },
  { x: -22, z: -22, w: 8, d: 8, label: 'Gym' },
  { ...GALLERY_FOOT, label: 'Chain Gallery' },
  ...HOUSES.map((home) => ({ x: home.x, z: home.z, w: home.w, d: home.d, label: home.title })),
  { x: 28, z: -16, w: 8, d: 6, label: 'Terminal café' },
  { x: -28, z: 16, w: 4.4, d: 2.6, label: 'Carbon' },
  { ...GADGETS, label: 'Gadgets' },
]

const visibleBlocks=blocks.filter(b=>b.label!=='Mempool'&&b.label!=='Notes')

function citySpots(): Spot[] {
  const at = (index: number, side: 'px' | 'nx' | 'pz' | 'nz') => door(blocks[index].x, blocks[index].z, blocks[index].w, blocks[index].d, side)
  const hall = at(0, 'pz')
  const conference = at(1, 'pz')
  const cafe = at(2, 'pz')
  const floor = at(4, 'px')
  const row = at(5, 'nx')
  const trench = {...row,z:row.z+2.8}
  const gym = at(7, 'px')
  const church = at(8, 'nz')
  const homes = HOUSES.map((home, index) => ({ home, at: at(9 + index, home.door) }))
  const net = at(9 + HOUSES.length, 'pz')
  const desk = at(10 + HOUSES.length, 'px')
  return [
    { id: 'learn', ...hall, r: 2.5, title: 'Campus', body: 'Take short courses. Each one you pass is added to your CV.', action: 'learn', enter: 'Open the hall' },
    { id: 'conference', ...conference, r: 2.3, title: 'Conference centre', body: 'Web3 events: AMAs, talks, demo days. Join for in-game cash.', action: 'conference', enter: 'Go inside' },
    { id: 'campus-cafe', ...cafe, r: 2.3, title: CAFE_NAME, body: 'Coffee, tea and today\'s market board in plain words.', action: 'cafe', enter: 'Read the room' },
    { id: 'trade', ...floor, r: 2.6, title: 'Trading floor', body: 'Buy and sell coins and tokens with in-game cash and practise sizing your trades.', action: 'trade', enter: 'Open the book' },
    { id: 'bounty', ...row, r: 2.6, title: 'Meme Gallery', body: 'The stories behind internet memes and the tokens they inspired.', enter: 'Explore the memes' },
    { id: 'trench', ...trench, r: 2.6, title: 'Meme market desk', body: 'Practice the MEME order book at the Meme Gallery. Big swings, high risk.', action: 'trench', enter: 'Open the meme book' },
    { id: 'gym', ...gym, r: 2.4, title: 'Gym', body: 'Do a quick timing workout. One set a day keeps your streak going.', action: 'gym', enter: 'Train' },
    { id: 'chains', ...church, r: 2.4, title: 'Chain Gallery', body: 'Every big blockchain in one place, with the Chain Atlas inside and its blocks arriving live.', enter: 'Open the atlas', run: () => void import('./chains.ts').then((m) => m.openChainAtlas()) },
    ...homes.filter(({home})=>home.id!=='adaeze').map(({ home, at: doorAt }) => ({
      id: home.id,
      ...doorAt,
      r: 2.2,
      title: home.spotTitle,
      body: home.body,
      action: 'house' as const,
      enter: home.enter,
      house: home.id,
    })),
    { id: 'net', ...net, r: 2.3, title: 'Internet café', body: `Read today's market headlines, same as the board at ${SHOW_GRANT_CAFE ? 'the campus café' : 'McGrind'}.`, action: 'cafe', enter: 'Read the room' },
    { id: 'climate', ...desk, r: 2.3, title: 'Carbon desk', body: 'Back a climate project with in-game cash and log your pledge.', action: 'climate', enter: 'The desk' },
    { id: 'gadgets', ...at(blocks.length - 1, 'nz'), r: 2.2, title: 'Gadgets', body: 'Phones, laptops, accessories and drones for in-game cash.', action: 'gadgets', enter: 'Open the case' },
    ...(SHOW_BUILDERS_HUB_BUILDING ? [{ id: 'builders', x: -19.8, z: 32.7, r: 2.6, title: 'Builders Hub', body: 'Who is who in Web3, the slang, and the Web2-to-Web3 quiz.', enter: 'Go in', run: () => void import('./buildersHub.ts').then((m) => m.openBuildersHub()) }] : []),
    { id: 'ring', x: 0, z: 0, r: 4.4, title: 'The Grind Ring', body: 'The central plaza where every player meets.' },
    ...(__STUDIO_TITLE__ ? [] : [{ id: 'ladder', x: -9, z: -8, r: 2.3, title: 'The ladder', body: 'The rank ladder: shrimp to whale. Climb it by learning and coming back daily.' }]),
    { id: 'water', x: -34, z: 34, r: 2.4, title: 'The basin', body: 'A park pond. The carbon desk is just to the north.' },
    { id: 'north-arch', x: 0, z: -13.4, r: 2.5, title: 'Campus road', body: 'Road north to the learning hall, where courses build your CV.' },
    { id: 'south-arch', x: 0, z: 13.4, r: 2.5, title: 'South road', body: 'Road south to the houses and city streets.' },
    { id: 'west-arch', x: -13.4, z: 0, r: 2.5, title: 'Trading road', body: 'Road west to the trading floor.' },
    { id: 'east-arch', x: 13.4, z: 0, r: 2.5, title: 'Row road', body: 'Road east to the Meme Gallery, where you can browse stories and practise the meme market.' },
  ]
}

function cityObstacles(): Obstacle[] {
  const obstacles: Obstacle[] = visibleBlocks.map((block) => ({ kind: 'box', x: block.x, z: block.z, hx: block.w / 2, hz: block.d / 2 }))
  obstacles.push({ kind: 'circle', x: 0, z: 0, r: 2.9 })
  obstacles.push({ kind: 'circle', x: -40, z: 40, r: 6 })
  for (const [x, z] of [
    [-3.7, -16.5],
    [3.7, -16.5],
    [-3.7, 16.5],
    [3.7, 16.5],
    [-16.5, -3.7],
    [-16.5, 3.7],
    [16.5, -3.7],
    [16.5, 3.7],
  ] as const) {
    obstacles.push({ kind: 'circle', x, z, r: 0.48 })
  }
  return obstacles
}

function palette(time: string): { ground: string; road: string; block: string; ink: string; label: string } {
  if (time === 'day') return { ground: '#d7efe6', road: '#7ddec0', block: '#12382c', ink: '#e9fff4', label: '#e9fff4' }
  if (time === 'dusk') return { ground: '#2c221c', road: '#4e6a52', block: '#1b3330', ink: '#e9fff4', label: '#17f790' }
  return { ground: '#12211b', road: '#1f6a52', block: '#16362c', ink: '#e9fff4', label: '#17f790' }
}

export async function startFlat(onReady: () => void): Promise<void> {
  const canvas = must<HTMLCanvasElement>('#view')
  const hint = must<HTMLParagraphElement>('#hint')
  const caption = must<HTMLElement>('#caption')
  const captionTitle = must<HTMLHeadingElement>('#cap-title')
  const captionBody = must<HTMLParagraphElement>('#cap-body')
  const stick = must<HTMLDivElement>('#stick')
  const nub = must<HTMLDivElement>('#nub')
  const act = must<HTMLButtonElement>('#act')
  const map = must<HTMLCanvasElement>('#map')
  const sheet = must<HTMLElement>('#sheet')
  const toast = must<HTMLElement>('#toast')
  const context = canvas.getContext('2d')
  if (!context) throw new Error('This browser could not open the city map.')
  document.body.classList.add('flat')
  hint.textContent = document.body.classList.contains('touch')
    ? 'Stick to walk. Tap the map to go there. The mint button enters.'
    : 'WASD to walk. Shift runs. Click the map to go there. E enters.'

  const mark = new Image()
  mark.src = await assetUrl('/brand/shrimp.png', '/brand/shrimp.b64', 'image/png', 0x89)
  await new Promise<void>((resolve) => {
    mark.onload = () => resolve()
    mark.onerror = () => resolve()
  })

  const spots = citySpots()
  const obstacles = cityObstacles()
  const citizens = bootCitizens()
  const pos = { x: getSave().posX, z: getSave().posZ }
  const vel = { x: 0, z: 0 }
  let faceX = 0
  let faceZ = -1
  let target: { x: number; z: number } | null = null
  let stuck = 0
  let prevDist = Infinity
  let traveled = 0
  let activeSpot: string | null = null
  let spot: Spot | null = null
  let revealed = false
  let failed = false
  let elapsed = 0
  let season = seasonAt()
  let saveAcc = 0
  let taxLatch = false
  const mapCtx = map.getContext('2d')

  installLayers()
  const ui = mountUi(sheet, toast, {
    rank: must('#pill-rank'),
    place: must('#pill-place'),
    ledger: must('#pill-ledger'),
    season: must('#pill-season'),
    focus: must('#pill-focus'),
  }, {
    onStyle: () => undefined,
    onBody: () => undefined,
    onLook: () => undefined,
    onGraphics: () => undefined,
    onPrefs: applyPrefs,
    onRank: () => undefined,
    travel: (title, enter) => travelFlat(title, enter),
    satMap: () => flatMap(),
  })

  cityMentor(true)

  // Map rows, pins, feed links and "Walk to Campus" all travel by place name, as in the 3D city.
  function findFlatSpot(title: string): Spot | undefined {
    const bare = (t: string) => t.replace(/^the\s+/i, '').trim().toLowerCase()
    const alias: Record<string, string> = { plaza: 'grind ring', houses: 'your house', 'carbon desk': 'carbon', mosque: 'masjid', 'grand masjid': 'masjid', 'grand mosque': 'masjid' }
    const want = alias[bare(title)] ?? bare(title)
    return spots.find((h) => bare(h.title) === want) ?? spots.find((h) => want.startsWith(bare(h.title)) || bare(h.title).startsWith(want))
  }
  function travelFlat(title: string, enter?: boolean): void {
    const spot = findFlatSpot(title)
    if (!spot) { ui.toast(`Couldn't find ${title} on the map.`); return }
    ui.close()
    pos.x = spot.x; pos.z = spot.z; vel.x = 0; vel.z = 0; target = null
    ui.toast(`Travelled to ${spot.title}.`)
    if (enter && spot.action) ui.open(spot.action)
    else if (enter && spot.run) spot.run()
  }
  // A readable top-down map for the Map panel (the 3D city bakes a satellite picture; here we draw the plan).
  const MAP_L = 62
  let flatMapUrl = ''
  function flatMap(): { url: string; limit: number; pins: Array<{ title: string; x: number; z: number }>; me?: { x: number; z: number } } {
    if (!flatMapUrl) {
      const size = 1024, k = size / (2 * MAP_L)
      const c = document.createElement('canvas'); c.width = size; c.height = size
      const g = c.getContext('2d')
      if (g) {
        const P = (x: number, z: number) => [(x + MAP_L) * k, (z + MAP_L) * k] as const
        const col = palette('day')
        g.fillStyle = col.ground; g.fillRect(0, 0, size, size)
        g.fillStyle = col.road
        const [ox, oy] = P(0, 0)
        g.fillRect(0, oy - 3.2 * k, size, 6.4 * k); g.fillRect(ox - 3.2 * k, 0, 6.4 * k, size)
        g.fillStyle = '#1a6a5c'; const [bx, by] = P(-40, 40); g.beginPath(); g.arc(bx, by, 6 * k, 0, Math.PI * 2); g.fill()
        g.textAlign = 'center'; g.textBaseline = 'middle'
        for (const b of visibleBlocks) {
          const [x, y] = P(b.x - b.w / 2, b.z - b.d / 2)
          g.fillStyle = col.block; g.strokeStyle = '#17f790'; g.lineWidth = 3
          g.fillRect(x, y, b.w * k, b.d * k); g.strokeRect(x, y, b.w * k, b.d * k)
          g.fillStyle = col.label; g.font = `600 ${Math.max(12, Math.min(22, b.w * k * 0.16))}px -apple-system, system-ui, sans-serif`
          g.fillText(b.label, x + (b.w * k) / 2, y + (b.d * k) / 2, b.w * k - 6)
        }
        g.strokeStyle = '#17f790'; g.lineWidth = 4; g.beginPath(); g.arc(ox, oy, 2.9 * k, 0, Math.PI * 2); g.stroke()
        flatMapUrl = c.toDataURL('image/png')
      }
    }
    const pins = GUIDE.flatMap((g) => { const h = findFlatSpot(g.title); return h && Math.abs(h.x) < MAP_L && Math.abs(h.z) < MAP_L ? [{ title: g.title, x: h.x, z: h.z }] : [] })
    return { url: flatMapUrl, limit: MAP_L, pins, me: { x: pos.x, z: pos.z } }
  }

  // Soft-bind: #nav-wallet was removed from HTML (wallet lives on #cc-status). Never hard-must removed nodes.
  const on = (sel: string, fn: () => void) => document.querySelector(sel)?.addEventListener('click', fn)
  on('#nav-profile', () => ui.open('profile'))
  on('#nav-boutique', () => ui.open('boutique'))
  on('#nav-trade', () => ui.open('trade'))
  on('#nav-city', () => ui.open('city'))
  on('#nav-settings', () => ui.open('settings'))
  // Career sheet (same control-centre sheet as the 3D path).
  initCareer({ toast: (m) => ui.toast(m), rankUp: () => undefined })
  const ccSheet = document.querySelector<HTMLElement>('#cc-sheet')
  const sheetTitle = document.querySelector<HTMLElement>('#cc-sheet-title')
  const sheetBody = document.querySelector<HTMLElement>('#cc-sheet-body')
  const paintStatus = () => {
    const bal = document.querySelector('#cc-balance')
    const rank = document.querySelector('#cc-rank')
    if (bal) bal.textContent = `$${getSave().ledger.toFixed(2)}`
    if (rank) {
      const jobId = getCareer().job
      const jobTitle = jobId ? (JOBS.find((j) => j.id === jobId)?.title ?? '') : ''
      rank.textContent = jobTitle
        ? `${rankFor(getSave().xp).label} · ${jobTitle} · tap for history`
        : `${rankFor(getSave().xp).label} · tap for history`
    }
  }
  paintStatus()
  const openCareer = (tab?: unknown) => {
    if (!ccSheet || !sheetTitle || !sheetBody) return
    document.body.classList.remove('rail-shut')
    sheetTitle.textContent = 'Career'
    sheetBody.replaceChildren()
    renderCareer(sheetBody, (to) => { closeCareer(); if (to.startsWith('place:')) travelFlat(to.slice(6), true) }, () => { void publishProfile() }, typeof tab === 'string' ? tab : 'courses')
    ccSheet.hidden = false
    document.body.classList.add('cc-sheet-on')
    paintStatus()
  }
  // The fallback has one working course catalogue. The 3D-only recommendation
  // is not wired here; don't offer a second, inert Learn button on Studio.
  if (__STUDIO_TITLE__) {
    const threeDLearn = document.getElementById('cc-learn')
    if (threeDLearn) threeDLearn.hidden = true
  }
  on('#cc-career', () => openCareer())
  const openMemes = (templates = false) => {
    if (!ccSheet || !sheetTitle || !sheetBody) return
    document.body.classList.remove('rail-shut')
    sheetTitle.textContent = 'Memes'
    sheetTitle.tabIndex = -1
    sheetBody.textContent = 'Opening meme history…'
    sheetBody.scrollTop = 0
    ccSheet.hidden = false
    document.body.classList.add('cc-sheet-on')
    sheetTitle.focus({preventScroll:true})
    void import('./memeHistory.ts').then(({memeCollection}) => {
      if (!ccSheet.hidden && sheetTitle.textContent === 'Memes') sheetBody.replaceChildren(memeCollection(() => { closeCareer(); travelFlat('Meme Gallery', false) }, templates, undefined, () => {closeCareer();ui.open('trench')}))
    }).catch(() => {
      if (!ccSheet.hidden && sheetTitle.textContent === 'Memes') sheetBody.textContent = 'Could not open meme history. Go back and try again.'
    })
  }
  on('#cc-memes', () => openMemes())
  function closeCareer(): void {
    if (!ccSheet || !sheetBody) return
    ccSheet.hidden = true
    document.body.classList.remove('cc-sheet-on')
    sheetBody.replaceChildren()
  }
  document.querySelector('#cc-sheet-back')?.addEventListener('click', closeCareer)
  window.addEventListener('gd:career', (e) => openCareer((e as CustomEvent).detail))
  // Practice links in lessons use the same safe, authored destinations when WebGL is unavailable.
  window.addEventListener('gd:follow', (e) => {
    const destination = practiceTarget((e as CustomEvent).detail)
    if (!destination) return
    closeCareer()
    if (destination.kind === 'desk') { ui.open('trade', { desk: destination.desk }); return }
    if (destination.kind === 'panel') { ui.open(destination.panel); return }
    if (destination.view === 'career') { openCareer(); return }
    const opened = destination.view === 'roles'
      ? import('./buildersHub.ts').then((m) => m.openBuildersHub())
      : destination.view === 'chains'
        ? import('./chains.ts').then((m) => m.openChainAtlas())
        : import('./rugRadar.ts').then((m) => m.openRugRadar((text) => ui.toast(text)))
    void opened.catch(() => ui.toast('Could not open this practice area. Try again.'))
  })

  // Career > a lesson: close Career, then open that course in the lesson panel (same as the 3D city).
  window.addEventListener('gd:course', (e) => {
    const course = (e as CustomEvent).detail
    closeCareer()
    window.setTimeout(() => ui.open('learn', { course }), 0)
  })
  on('#cc-status', () => { void import('./wallet.ts').then((m) => m.openWallet()) })
  map.addEventListener('click', () => ui.open('city'))
  applyPrefs()
  on('#pill-rank', () => ui.open('profile'))
  on('#pill-ledger', () => ui.open('profile', { tab: 'books' }))
  on('#pill-season', () => ui.open('season'))
  on('#pill-place', () => ui.open('city'))
  // The round key beside the menu is My Gallery; a screenshot is taken from there.
  const shot = () => {
    try {
      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/png')
      link.download = 'grind-district.png'
      link.click()
      ui.toast('Shot saved.')
    } catch {
      ui.toast('This browser blocked the shot.')
    }
  }
  document.querySelector('#shot')?.addEventListener('click', () => { void import('./myGallery.ts').then((g) => g.openMyGallery({ toast: (t) => ui.toast(t), shot })) })

  const input = createInput(canvas, stick, nub)
  act.addEventListener('click', () => input.requestInteract())

  const resize = () => {
    const width = window.innerWidth
    const height = window.innerHeight
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.floor(width * ratio)
    canvas.height = Math.floor(height * ratio)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
  }
  resize()
  window.addEventListener('resize', resize)

  const showSpot = (next: Spot | null) => {
    const id = next?.id ?? null
    if (id === activeSpot) return
    activeSpot = id
    spot = next
    if (!next) {
      caption.hidden = true
      act.hidden = true
      return
    }
    captionTitle.textContent = next.title
    captionBody.textContent = next.body
    caption.hidden = false
    act.hidden = !next.action
    act.textContent = next.enter ?? 'Enter'
  }

  const viewScale = () => Math.min(canvas.width, canvas.height) / 96

  const drawMap = () => {
    if (!mapCtx) return
    drawMinimap(mapCtx, map.width, map.height, pos)
  }

  const maskInk = (mask: MaskId): string => {
    switch (mask) {
      case 'none':
        return ''
      case 'punk':
        return '#c8b273'
      case 'ape':
        return '#8a5a32'
      case 'pudgy':
        return '#f4a261'
      case 'azuki':
        return '#e23d4a'
      case 'nodemonke':
        return '#8b939c'
      case 'degods':
        return '#f0c14a'
      default: {
        const neverMask: never = mask
        return neverMask
      }
    }
  }

  const drawDrone = (ctx: CanvasRenderingContext2D, scale: number, drone: DroneId) => {
    const h = Math.max(28, scale * 1.4)
    ctx.save()
    ctx.translate(h * 0.55, -h * 0.85)
    ctx.fillStyle = drone === 'halo' ? '#9fd4ff' : drone === 'courier' ? '#c4a574' : '#17f790'
    ctx.beginPath()
    ctx.moveTo(0, -6)
    ctx.lineTo(7, 0)
    ctx.lineTo(0, 6)
    ctx.lineTo(-7, 0)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  const drawPerson = (
    ctx: CanvasRenderingContext2D,
    scale: number,
    body: string,
    mask: MaskId,
    portrait?: HTMLImageElement,
  ) => {
    const h = Math.max(36, scale * 2.2)
    if (body === 'zuri') {
      ctx.fillStyle = '#1a100e'
      ctx.fillRect(-h * 0.08, -h * 0.2, h * 0.16, h * 0.55)
      ctx.fillStyle = '#2a1422'
      ctx.beginPath()
      ctx.moveTo(-h * 0.16, h * 0.22)
      ctx.lineTo(h * 0.16, h * 0.22)
      ctx.lineTo(h * 0.22, -h * 0.02)
      ctx.lineTo(-h * 0.22, -h * 0.02)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#f6c4aa'
      ctx.beginPath()
      ctx.arc(0, -h * 0.28, h * 0.15, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#1a100e'
      ctx.beginPath()
      ctx.arc(0, -h * 0.4, h * 0.16, Math.PI, 0)
      ctx.fill()
      ctx.fillStyle = '#d4536a'
      ctx.fillRect(-h * 0.05, -h * 0.2, h * 0.1, h * 0.025)
    } else if (body === 'player') {
      ctx.fillStyle = '#5c6b80'
      ctx.fillRect(-h * 0.22, -h * 0.05, h * 0.44, h * 0.48)
      ctx.fillStyle = '#1a4cff'
      ctx.fillRect(-h * 0.07, -h * 0.02, h * 0.14, h * 0.28)
      ctx.fillStyle = '#f0c4a8'
      ctx.beginPath()
      ctx.arc(0, -h * 0.28, h * 0.16, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#f3e2a4'
      ctx.beginPath()
      ctx.arc(0, -h * 0.38, h * 0.14, Math.PI, 0)
      ctx.fill()
      ctx.strokeStyle = '#d7dee6'
      ctx.lineWidth = Math.max(1.5, h * 0.04)
      ctx.strokeRect(-h * 0.12, -h * 0.32, h * 0.1, h * 0.07)
      ctx.strokeRect(h * 0.02, -h * 0.32, h * 0.1, h * 0.07)
    } else if (portrait && portrait.complete && portrait.naturalWidth > 0) {
      const size = Math.max(42, scale * 2.4)
      ctx.drawImage(portrait, -size / 2, -size * 0.62, size, size)
    } else {
      ctx.fillStyle = '#17f790'
      ctx.beginPath()
      ctx.arc(0, 0, 10, 0, Math.PI * 2)
      ctx.fill()
    }
    const ink = maskInk(mask)
    if (ink) {
      ctx.fillStyle = ink
      ctx.fillRect(-h * 0.14, -h * 0.3, h * 0.28, h * 0.08)
    }
  }

  const draw = () => {
    const width = canvas.width
    const height = canvas.height
    const colors = palette(getSave().timeOfDay)
    const scale = viewScale()
    const project = (x: number, z: number) => ({
      x: width / 2 + (x - pos.x) * scale,
      y: height / 2 + (z - pos.z) * scale,
    })
    context.setTransform(1, 0, 0, 1, 0, 0)
    context.fillStyle = colors.ground
    context.fillRect(0, 0, width, height)
    context.fillStyle = colors.road
    const road = 6.4 * scale
    const origin = project(0, 0)
    context.fillRect(0, origin.y - road / 2, width, road)
    context.fillRect(origin.x - road / 2, 0, road, height)
    context.fillStyle = '#1a6a5c'
    const basin = project(-40, 40)
    context.beginPath()
    context.arc(basin.x, basin.y, 6 * scale, 0, Math.PI * 2)
    context.fill()
    for (const block of visibleBlocks) {
      const top = project(block.x - block.w / 2, block.z - block.d / 2)
      context.fillStyle = colors.block
      context.strokeStyle = '#17f790'
      context.lineWidth = Math.max(2, scale * 0.12)
      context.fillRect(top.x, top.y, block.w * scale, block.d * scale)
      context.strokeRect(top.x, top.y, block.w * scale, block.d * scale)
      if (block.w * scale > 28) {
        context.fillStyle = colors.label
        context.font = `600 ${Math.max(11, Math.min(18, block.w * scale * 0.18))}px -apple-system, BlinkMacSystemFont, "Inter Variable", Inter, sans-serif`
        context.textAlign = 'center'
        context.textBaseline = 'middle'
        context.fillText(block.label, top.x + (block.w * scale) / 2, top.y + (block.d * scale) / 2)
      }
    }
    for (const place of spots) {
      if (!place.action) continue
      const at = project(place.x, place.z)
      context.fillStyle = '#17f790'
      context.fillRect(at.x - 5, at.y - 5, 10, 10)
    }
    const ring = project(0, 0)
    context.strokeStyle = '#17f790'
    context.lineWidth = 3
    context.beginPath()
    context.arc(ring.x, ring.y, 2.9 * scale, 0, Math.PI * 2)
    context.stroke()
    if (target && !ui.isOpen()) {
      const marker = project(target.x, target.z)
      context.beginPath()
      context.arc(marker.x, marker.y, 8, 0, Math.PI * 2)
      context.stroke()
    }
    const player = project(pos.x, pos.z)
    context.save()
    context.translate(player.x, player.y)
    const angle = Math.atan2(faceX, -faceZ)
    context.rotate(angle)
    const worn = getSave()
    drawPerson(context, scale, worn.body, worn.mask, mark)
    if (worn.drone !== 'none') drawDrone(context, scale, worn.drone)
    context.restore()
    for (const citizen of citizens) drawCitizen(context, project, scale, citizen)
  }

  const drawCitizen = (
    ctx: CanvasRenderingContext2D,
    projectAt: (x: number, z: number) => { x: number; y: number },
    scale: number,
    citizen: CitizenSim,
  ) => {
    const at = projectAt(citizen.x, citizen.z)
    ctx.save()
    ctx.translate(at.x, at.y)
    drawPerson(ctx, scale * 0.72, citizen.spec.body, citizen.spec.mask, mark)
    if (citizen.spec.drone !== 'none') drawDrone(ctx, scale * 0.72, citizen.spec.drone)
    ctx.restore()
  }

  const update = (dt: number) => {
    const now = Date.now()
    tickMarket(dt, now)
    const nextSeason = seasonAt(now)
    if (nextSeason !== season) {
      season = nextSeason
      ui.refresh()
    }
    ui.setPlace(districtName(pos.x, pos.z))
    const frame = input.read()
    const paused = ui.isOpen()
    if (!paused && frame.interact && spot?.action) ui.open(spot.action, spot.house ? { house: spot.house } : undefined)
    else if (!paused && frame.interact && spot?.run) spot.run()
    if (!paused && frame.tap) {
      const scale = viewScale()
      target = {
        x: pos.x + frame.tap.nx * (canvas.width / 2) / scale,
        z: pos.z - frame.tap.ny * (canvas.height / 2) / scale,
      }
      target.x = Math.max(-CITY_LIMIT + 1, Math.min(CITY_LIMIT - 1, target.x))
      target.z = Math.max(-CITY_LIMIT + 1, Math.min(CITY_LIMIT - 1, target.z))
      stuck = 0
      prevDist = Infinity
    }
    let wishX = 0
    let wishZ = 0
    const directed = !paused && Math.hypot(frame.x, frame.y) > 0.06
    if (paused) target = null
    else if (directed) {
      wishX = frame.x
      wishZ = -frame.y
      target = null
    } else if (target) {
      const dx = target.x - pos.x
      const dz = target.z - pos.z
      const dist = Math.hypot(dx, dz)
      if (dist < 0.35 || stuck > 0.7) target = null
      else {
        wishX = dx / dist
        wishZ = dz / dist
        if (dist > prevDist - 0.004) stuck += dt
        else stuck = 0
        prevDist = dist
      }
    }
    const wishLen = Math.hypot(wishX, wishZ)
    const mag = Math.min(1, wishLen)
    const dirX = wishLen > 0.001 ? wishX / wishLen : 0
    const dirZ = wishLen > 0.001 ? wishZ / wishLen : 0
    if (wishLen > 0.05) {
      faceX = dirX
      faceZ = dirZ
    }
    const speed = ((frame.run || frame.stick > 0.88) ? RUN : WALK) * mag
    const rate = 1 - Math.exp(-9 * dt)
    vel.x += (dirX * speed - vel.x) * rate
    vel.z += (dirZ * speed - vel.z) * rate
    if (paused) {
      vel.x = 0
      vel.z = 0
    }
    pos.x += vel.x * dt
    pos.z += vel.z * dt
    stepCitizens(citizens, paused ? 0 : dt)
    const crowd = citizens.map((citizen) => ({ kind: 'circle' as const, x: citizen.x, z: citizen.z, r: 0.42 }))
    resolveCollision(pos, vel, [...obstacles, ...crowd], PLAYER_R)
    traveled += Math.hypot(vel.x, vel.z) * dt
    if (traveled > 10) hint.classList.add('quiet')
    let best: Spot | null = null
    let bestDist = Infinity
    for (const candidate of spots) {
      const dist = Math.hypot(pos.x - candidate.x, pos.z - candidate.z)
      if (dist < candidate.r && dist < bestDist) {
        best = candidate
        bestDist = dist
      }
    }
    showSpot(best)
    if (!taxLatch && elapsed > 18 && !ui.isOpen() && getSave().taxOpen && Math.hypot(pos.x, pos.z) < 14) {
      taxLatch = true
      ui.open('tax')
    }
    draw()
    drawMap()
    saveAcc += dt
    if (saveAcc > 2) {
      saveAcc = 0
      rememberPlace(pos.x, pos.z)
    }
  }

  let last = performance.now()
  const frame = (now: number) => {
    requestAnimationFrame(frame)
    if (failed) return
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    elapsed += dt
    try {
      update(dt)
      if (!revealed) {
        revealed = true
        onReady()
        ui.toast('This browser opened the overhead map. Same streets, same doors.')
        const matched = location.hash.match(/^#profile=([A-Za-z0-9_-]+)/)
        if (matched?.[1]) {
          const shared = decodeShare(matched[1])
          history.replaceState(null, '', `${location.pathname}${location.search}`)
          if (shared) ui.open('shared', { shared })
        } else {
          // Keep demo and shared lesson links usable on devices without WebGL.
          const course = new URLSearchParams(location.search).get('lesson')
          if (course && /^[a-zA-Z0-9]{2,30}$/.test(course)) window.dispatchEvent(new CustomEvent('gd:course', { detail: course }))
          else if (__STUDIO_TITLE__ && new URLSearchParams(location.search).get('first-case') === '1' && getSave().skills.internet?.passed) { ui.open('profile') }
          else if (new URLSearchParams(location.search).get('study') === '1') { ui.open('learn') }
          else {
            // Title screen "Try the first lesson" on devices without WebGL.
            let tried = false
            try { tried = sessionStorage.getItem('gd.tryFirstLesson') === '1'; sessionStorage.removeItem('gd.tryFirstLesson') } catch { /* private mode */ }
            if (tried) {
              const lesson = (id: import('./logic.ts').SkillId) => window.dispatchEvent(new CustomEvent('gd:course', { detail: id }))
              if (__STUDIO_TITLE__) ui.open('learn', { course: 'internet', autoplayFirstLesson: true })
              else lesson('internet')
            }
          }
        }
      }
    } catch (error) {
      failed = true
      const menu = document.querySelector('#menu')
      const note = document.querySelector('#menu-note')
      const play = document.querySelector<HTMLButtonElement>('#play')
      if (menu instanceof HTMLElement) menu.hidden = false
      if (note) note.textContent = error instanceof Error ? error.message : 'The city could not stay open.'
      if (play) {
        play.disabled = false
        play.textContent = 'Enter the district'
      }
    }
  }
  requestAnimationFrame(frame)
  mountFirstLessonCard()
}
