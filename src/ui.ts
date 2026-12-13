import { itemPic } from './itemPics.ts'
import { GLYPH as RANK_GLYPH } from './walletRanks.ts'
import { personaNodes, note as personaNote } from './persona.ts'
import { getMorph, setMorph, HAIRS, SKIN_TONES } from './morph.ts'
import { isLicensed, skinSlots } from './skins.ts'
import { schedule } from './events.ts'
import { NFT_COLLECTIONS_ENABLED } from './nft.ts'
import { NEAR_ENABLED } from './nearGate.ts'
import { notificationsOn, setNotifications } from './agent.ts'
import { type MaskId } from './logic.ts'
import { openCertificate, shareCv } from './certs.ts'
import { renderCvPaper, printCv } from './cvPaper.ts'
import { lockReason, nextMission, worldOf, WORLDS, worldDone } from './worlds.ts'
// Signed-in players: the look saves to the account through the existing profile upsert (debounced).
let lookTimer = 0
const saveLookSoon = () => { clearTimeout(lookTimer); lookTimer = window.setTimeout(() => void publishProfile(), 1500) }
import { shareLink, profileLink, publishProfile } from './share.ts'
import * as bounty from './bountyBoard.ts'
import { publicDoc, type BookRow } from './logic.ts'
import { guessLowEnd, liteOn, litePref, setLiteNow, setLitePref } from './deviceTier.ts'
import { renderExchange } from './exchange.ts'
import { watchPerps } from './perps.ts'
import { track, trackFunnelOnce } from './track.ts'
import { step as journeyStep } from './journey.ts'
import { getAddress } from 'viem'
import { COURSES, cafeBoard } from './courses.ts'
import { renderLearnHome } from './learnUi.ts'
import { biteCards } from './mentor.ts'
import { rememberLine, questionLine } from './mentorLines.ts'
import { clipVisuals } from './clipVisuals.ts'
import { courseVisual } from './courseArt.ts'
import { renderBadges, renderLuxury } from './luxury.ts'
import { GUIDE } from './guide.ts'
import { PIECES, owns, own, wear, worn, tintLook, wornGadgets, setGadgetWorn, WEARABLE, type Piece, type Slot } from './wardrobe.ts'
import { featured, endsIn, BUNDLE_OFF } from './featured.ts'
import { renderLedger } from './ledger.ts'
import { PLACES, placeNodes, casinoNodes, wellnessNodes, buyAt } from './places.ts'
import { marketNodes, hostNodes } from './town.ts'
import { homesNodes } from './homesShop.ts'
import { lifeLesson, lifeList } from './lifeLessons.ts'
import { askZahraKey } from './askZahra.ts'
import { referralNodes } from './referrals.ts'
import { diplomaNodes } from './diploma.ts'
import { societyNodes } from './society.ts'
import { masterclassNodes } from './masterclass.ts'
import { raceNodes } from './race.ts'
import { cardNodes, checkCards } from './cards.ts'
import { photoCardNodes, shareCardToX } from './photoCard.ts'
import { districtMapNodes, farPlaceRows } from './regionMap.ts'
import { CAFE_NAME, SHOW_GRANT_CAFE, QUEST_CAFE } from './cafeFlag.ts'
import { clubNodes } from './stockClub.ts'
import { KIT_USD, kitOwned, buyKit, makeup, setMakeup, LIPSTICK, BLUSH as BLUSH_SHADES, SHADOW, sampleSvg, LINER_SVG } from './makeup.ts'
import { lookShot, newShootBatch, type Frame } from './lookShots.ts'
import type { Extras, HumanModel, Look } from './humans.ts'
import { HOUSES, type HouseId } from './houses.ts'
import { languagePicker } from './i18n.ts'
import { renderCalendar } from './calendar.ts'
import { prayerNodes } from './prayer.ts'
import { speak, stopSpeaking, setVoices, voiceFor, prefetchVoice } from './speech.ts'
import { cardMs, STYLE_TIP, watchStage, listenStrip, groupPanel } from './lessonModes.ts'
import { WELCOME_LINE } from './mentorLines.ts'
import { recordLessonDay } from './lessonStreak.ts'
import {
  BODIES,
  CHAIN_USD,
  CLIMATE_USD,
  COURSE_CASH,
  DRONES,
  VEHICLES,
  MASKS,
  PROJECTS,
  RESELL_USD,
  SKILL_META,
  TAX_USD,
  TINTS,
  SEASON_TINTS,
  money,
  nextRank,
  progressToNext,
  rankFor,
  RANKS,
  rankToast,
  seasonAt,
  seasonLabel,
  sharedText,
  todayTasks,
  type PanelId,
  type RankId,
  type SharedProfile,
  type SkillId,
} from './logic.ts'
import {
  attendChurch,
  buyChain,
  buyWant,
  buyDrone,
  buyVehicle,
  claimHouse,
  markHouseVisit,
  declineTax,
  isAccountBound,
  dismissIntro,
  finishGym,
  getSave,
  hearTalk,
  joinEvent,
  noteTalk,
  orderWater,
  payTax,
  pledge,
  postBounty,
  readCafe,
  readRobot,
  resetProgress,
  pocketDrone,
  sellChain,
  setBody,
  setMask,
  setGraphics,
  setHints,
  setMapSize,
  setReduceMotion,
  setTime,
  setTint,
  setName,
  setUsername,
  sitPrayer,
  submitCourse,
  subscribe,
  walkGym,
  type CourseResult,
} from './state.ts'

type Tab = 'today' | 'cv' | 'resume' | 'portfolio' | 'books'
type PeerView = { shot: string | null; partial: boolean; onMessage: () => void }
type OpenExtra = { shared?: SharedProfile; tab?: Tab; house?: HouseId; peer?: PeerView; course?: SkillId; startClip?: number }

type Hooks = {
  /** Grind Ring kiosk: free stools, take one, and show the drink that was just served. */
  kioskStools?: () => number
  kioskSit?: () => void
  kioskServed?: (label: string) => void
  onStyle: () => void
  onBody: () => void
  onLook: () => void
  onGraphics: () => void
  onPrefs: () => void
  onRank: (label: string) => void
  travel?: (title: string, enter?: boolean) => void
  /** Baked top-down map (data URL, '' if not baked yet), its half-extent in metres, and pin positions by guide title. */
  satMap?: () => { url: string; limit: number; pins: Array<{ title: string; x: number; z: number; id?: string; kind?: string }>; more?: Array<{ title: string; x: number; z: number; id: string }>; me?: { x: number; z: number } }
  /** Go to a street spot by id (map pins for places that are not rooms). */
  goSpot?: (id: string) => void
  /** Go to a place beyond the centre (Grind Park, the airport), optionally to a spot inside it. */
  goFar?: (area: 'park' | 'airport', at?: [number, number], title?: string) => void
  portrait?: (yaw?: number, into?: HTMLCanvasElement, hi?: boolean) => string | null
  /** The rank ladder (moved from the Balance sheet to the Profile). */
  ranks?: (into: HTMLElement) => void
  /** "Things to buy": the city's showcase row (moved from the Balance sheet to the shop). */
}

export type Ui = {
  isOpen: () => boolean
  open: (panel: PanelId, extra?: OpenExtra) => void
  close: () => void
  toast: (text: string) => void
  setPlace: (place: string) => void
  refresh: () => void
}

// A transparent pixel: holds an image's place (no alt-text flash) until its real picture is taken.
const BLANK_IMG = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

function button(label: string, className: string, onClick: () => void): HTMLButtonElement {
  const node = document.createElement('button')
  node.type = 'button'
  node.className = className
  node.textContent = label
  node.addEventListener('click', onClick)
  return node
}

function para(text: string, className = ''): HTMLParagraphElement {
  const node = document.createElement('p')
  if (className) node.className = className
  node.textContent = text
  return node
}

function stack(...nodes: Array<Node | string>): HTMLDivElement {
  const node = document.createElement('div')
  node.className = 'stack'
  node.append(...nodes)
  return node
}

/** Which figure, colours and framing photograph a boutique piece (the same choice the avatar itself makes). */

/** Typed confirm for irreversible Settings actions. Cancel is the safe default; the red key stays off until the word is typed. */
function confirmDanger(opts: {
  title: string
  lines: string[]
  word: 'RESET' | 'DELETE'
  confirmLabel: string
  onConfirm: () => void | Promise<void>
}): void {
  document.getElementById('gd-modal')?.remove()
  const shade = document.createElement('div')
  shade.id = 'gd-modal'
  shade.className = 'gm-shade'
  shade.setAttribute('role', 'dialog')
  shade.setAttribute('aria-modal', 'true')
  shade.setAttribute('aria-labelledby', 'gd-confirm-title')
  const card = document.createElement('div')
  card.className = 'gm-card'
  const title = document.createElement('h2')
  title.id = 'gd-confirm-title'
  title.className = 'gm-title'
  title.textContent = opts.title
  card.append(title)
  for (const line of opts.lines) card.append(para(line, 'gm-sub'))
  card.append(para(`Type ${opts.word} below to unlock the red key.`, 'gm-hint'))
  const input = document.createElement('input')
  input.className = 'gm-confirm-word'
  input.type = 'text'
  input.autocomplete = 'off'
  input.spellcheck = false
  input.placeholder = opts.word
  input.setAttribute('autocapitalize', 'characters')
  input.setAttribute('aria-label', `Type ${opts.word} to confirm`)
  const keys = document.createElement('div')
  keys.className = 'gm-keys'
  const cancel = document.createElement('button')
  cancel.type = 'button'
  cancel.className = 'gm-key gm-go'
  cancel.textContent = 'Cancel'
  const yes = document.createElement('button')
  yes.type = 'button'
  yes.className = 'gm-key gm-danger'
  yes.textContent = opts.confirmLabel
  yes.disabled = true
  const dismiss = () => {
    document.removeEventListener('keydown', onKey, true)
    shade.remove()
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dismiss() }
  }
  document.addEventListener('keydown', onKey, true)
  shade.addEventListener('click', (e) => { if (e.target === shade) dismiss() })
  cancel.addEventListener('click', dismiss)
  const sync = () => { yes.disabled = input.value.trim().toUpperCase() !== opts.word }
  input.addEventListener('input', sync)
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { e.preventDefault(); if (!yes.disabled) yes.click() }
  })
  yes.addEventListener('click', () => {
    if (yes.disabled) return
    yes.disabled = true
    dismiss()
    void opts.onConfirm()
  })
  keys.append(cancel, yes)
  card.append(input, keys)
  shade.append(card)
  document.body.append(shade)
  input.focus()
}


function shotFor(pc: Piece, lady: boolean): { key: string; model: HumanModel; look?: Look; frame: Frame; extras?: Extras } | null {
  const key = `${pc.id}:${lady ? 'f' : 'm'}`
  if (pc.slot === 'look') return pc.figure ? { key, model: pc.figure as HumanModel, look: pc.couture ? { ...pc.palette, couture: pc.couture } : pc.palette, frame: 'full' } : null
  if (pc.slot === 'top') {
    const model: HumanModel = lady ? (/^abaya/.test(pc.id) ? 'abaya' : pc.model === 'casual' ? 'woman3' : 'woman4') : /kaftan|agbada/.test(pc.id) ? 'kurta' : pc.model === 'suit' ? 'man4' : 'man1'
    return { key, model, look: { top: pc.hex, ...(pc.model === 'suit' ? { bottom: pc.hex } : {}) }, frame: 'full' }
  }
  if (pc.slot === 'bottom') return { key, model: lady ? 'woman3' : 'man1', look: { bottom: pc.hex }, frame: 'legs' }
  if (pc.slot === 'shoes') return { key, model: lady ? 'woman3' : 'man1', look: { shoes: pc.hex }, frame: 'feet' }
  // Jewellery on the neck, ear, hand or wrist it is measured to.
  const on: HumanModel = lady ? 'look_gown' : 'look_navy'
  if (pc.kind === 'earrings') return { key, model: 'look_skirtsuit', frame: 'face', extras: { earrings: pc.id === 'ear-drops' ? 'drops' : pc.id === 'ear-hoops' ? 'hoops' : 'studs' } }
  if (pc.kind === 'necklace') return { key, model: on, frame: 'top', extras: { necklace: pc.id === 'neck-pendant' ? 'pendant' : pc.id === 'pearls' ? 'pearls' : 'chain' } }
  return null
}

/** Small original clothing silhouette in the piece's own colour, so the boutique shows clothes, not labels. */
function garment(slot: string, label: string, c: string): string {
  const L = label.toLowerCase()
  const svg = (b: string) => `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true">${b}</svg>`
  const st = 'stroke="rgba(0,0,0,.35)" stroke-width="1"'
  if (slot === 'look') {
    if (/abaya|thobe|tunic|kurta|gown/.test(L)) return svg(`<path d="M16 3h8l2 6 8 5-3 6-4-2 3 19H10l3-19-4 2-3-6 8-5z" fill="${c}" ${st}/>`)
    if (/dress|skirt|soir|set/.test(L)) return svg(`<path d="M15 4h10l2 8-3 3 8 21H8l8-21-3-3z" fill="${c}" ${st}/>`)
    return svg(`<path d="M13 5l7 6 7-6 8 5-3 9-4-2v19H12V17l-4 2-3-9z" fill="${c}" ${st}/><path d="M20 11v25M20 11l-4 10M20 11l4 10" stroke="rgba(0,0,0,.4)" fill="none"/>`)
  }
  if (slot === 'earrings') return svg(`<circle cx="13" cy="11" r="2.4" fill="${c}"/><circle cx="27" cy="11" r="2.4" fill="${c}"/><circle cx="13" cy="24" r="6" fill="none" stroke="${c}" stroke-width="2.4"/><circle cx="27" cy="24" r="6" fill="none" stroke="${c}" stroke-width="2.4"/>`)
  if (slot === 'necklace') return svg(`<path d="M8 6c0 16 6 24 12 24s12-8 12-24" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><path d="M20 28l4 5-4 4-4-4z" fill="${c}" ${st}/>`)
  if (slot === 'ring') return svg(`<circle cx="20" cy="25" r="9" fill="none" stroke="${c}" stroke-width="3.2"/><path d="M20 6l5 5-5 6-5-6z" fill="${c}" ${st}/>`)
  if (slot === 'watch') return svg(`<rect x="15" y="3" width="10" height="34" rx="3" fill="rgba(255,255,255,.18)"/><circle cx="20" cy="20" r="9" fill="${c}" ${st}/><path d="M20 15v5l4 2" stroke="rgba(0,0,0,.55)" stroke-width="1.6" fill="none" stroke-linecap="round"/>`)
  if (slot === 'top') {
    if (/dress|gown|kaftan|boubou/.test(L)) return svg(`<path d="M15 4h10l2 8-3 3 8 21H8l8-21-3-3z" fill="${c}" ${st}/>`)
    if (/suit|blazer|jacket|coat/.test(L)) return svg(`<path d="M13 5l7 6 7-6 8 5-3 9-4-2v19H12V17l-4 2-3-9z" fill="${c}" ${st}/><path d="M20 11v25M20 11l-4 10M20 11l4 10" stroke="rgba(0,0,0,.4)" fill="none"/>`)
    return svg(`<path d="M14 5c2 3 10 3 12 0l9 5-3 8-4-2v20H12V16l-4 2-3-8z" fill="${c}" ${st}/>`)
  }
  if (slot === 'bottom') {
    if (/skirt/.test(L)) return svg(`<path d="M13 5h14l6 30H7z" fill="${c}" ${st}/>`)
    return svg(`<path d="M12 4h16l2 32h-7l-3-22-3 22h-7z" fill="${c}" ${st}/>`)
  }
  if (slot === 'shoes') {
    if (/heel|pump/.test(L)) return svg(`<path d="M6 26c6 0 12-10 18-10 4 0 9 4 10 10H24l-2 4h-2l1-4z" fill="${c}" ${st}/>`)
    return svg(`<path d="M5 22c4 0 7-6 12-6 3 4 9 6 14 6 3 0 4 3 4 6H5z" fill="${c}" ${st}/><path d="M5 28h30" stroke="#eee" stroke-width="2"/>`)
  }
  if (/bag|tote/.test(L)) return svg(`<path d="M14 14a6 6 0 0 1 12 0" fill="none" stroke="${c}" stroke-width="3"/><rect x="8" y="14" width="24" height="20" rx="3" fill="${c}" ${st}/>`)
  if (/hat|cap/.test(L)) return svg(`<path d="M8 26c0-10 24-10 24 0z" fill="${c}" ${st}/><path d="M4 26h32" stroke="${c}" stroke-width="4"/>`)
  if (/glass|shade/.test(L)) return svg(`<circle cx="12" cy="20" r="7" fill="${c}" ${st}/><circle cx="28" cy="20" r="7" fill="${c}" ${st}/><path d="M19 20h2" stroke="${c}" stroke-width="2"/>`)
  if (/watch/.test(L)) return svg(`<rect x="16" y="4" width="8" height="32" rx="3" fill="#444"/><circle cx="20" cy="20" r="8" fill="${c}" ${st}/>`)
  return svg(`<circle cx="20" cy="20" r="11" fill="${c}" ${st}/>`)
}

// Lesson voice: on unless the player paused it (then it stays paused until they press Play).
const LESSON_VOICE = 'gd.lessonVoice'
const lessonVoiceOn = () => { try { return localStorage.getItem(LESSON_VOICE) !== 'off' } catch { return true } }
const setLessonVoice = (on: boolean) => { try { localStorage.setItem(LESSON_VOICE, on ? 'on' : 'off') } catch { /* session only */ } }
const ZAHRA = { gender: 'f', seed: 3, voice: 'zahra' } as const
// How a player likes to learn (owner, 3 Dec: not everyone likes reading): Read, Listen (Zahra reads each card),
// Watch (the lesson plays itself like a short video, voice and progress bar) or Group (learn with friends).
type LearnStyle = 'read' | 'listen' | 'watch' | 'group'
const LEARN_STYLE = 'gd.learnStyle'
const learnStyle = (): LearnStyle => { try { const v = localStorage.getItem(LEARN_STYLE); return v === 'listen' || v === 'read' || v === 'group' ? v : 'watch' } catch { return 'read' } }
/** Returns true when it had to turn voices back on (Listen and Watch need one, and Settings had them off). */
const setLearnStyle = (v: LearnStyle): boolean => {
  try { localStorage.setItem(LEARN_STYLE, v) } catch { /* session only */ }
  if (v === 'read') setLessonVoice(false)
  if (v === 'listen' || v === 'watch') { setLessonVoice(true); try { if (localStorage.getItem('gd.voices') === 'off') { setVoices(true); return true } } catch { /* */ } }
  return false
}
let watchTimer = 0

/** Driving keys transparency (a device setting beside the others, not part of the save): 30% to 100%. */
const DRIVE_ALPHA = 'gd.drive.alpha'
export function applyDriveAlpha(v?: number): number {
  let a = v ?? Number((() => { try { return localStorage.getItem(DRIVE_ALPHA) } catch { return null } })() ?? 100)
  if (!Number.isFinite(a)) a = 100
  a = Math.max(30, Math.min(100, Math.round(a)))
  document.documentElement.style.setProperty('--drive-alpha', String(a / 100))
  return a
}
function driveAlphaRow(): HTMLElement {
  const row = document.createElement('label'); row.className = 'drive-alpha'
  const range = document.createElement('input'); range.type = 'range'; range.min = '30'; range.max = '100'; range.step = '5'
  const out = document.createElement('output')
  const set = (v: number) => { const a = applyDriveAlpha(v); range.value = String(a); out.textContent = `${a}%`; try { localStorage.setItem(DRIVE_ALPHA, String(a)) } catch { /* private mode */ } }
  const now = applyDriveAlpha(); range.value = String(now); out.textContent = `${now}%`
  range.setAttribute('aria-label', 'Driving keys transparency')
  range.addEventListener('input', () => set(Number(range.value)))
  row.append(range, out)
  return row
}

export function mountUi(
  sheet: HTMLElement,
  toastNode: HTMLElement,
  pills: {
    rank: HTMLElement
    place: HTMLElement
    ledger: HTMLElement
    season: HTMLElement
    focus: HTMLElement
  },
  hooks: Hooks,
): Ui {
  let current: PanelId | null = null
  let boutiqueReturn: 'clothes' | 'liabilities' | null = null
  let showLiabilities = false
  let place = 'The Plaza'
  let sharedHold: SharedProfile | null = null
  let peerHold: PeerView | null = null
  let raf = 0
  let toastTimer = 0

  let lastToast = ''
  let lastToastAt = 0
  const toast = (text: string) => {
    if (!notificationsOn()) return
    // Same message again within 4 s: keep the one on screen (no stacking/spam from repeated taps).
    if (text === lastToast && Date.now() - lastToastAt < 4000) return
    lastToast = text
    lastToastAt = Date.now()
    toastNode.hidden = false
    toastNode.textContent = text
    toastShownAt = Date.now()
    window.clearTimeout(toastTimer)
    toastTimer = window.setTimeout(hideToast, 4200)
  }
  // A toast never stays: it goes after 4.2 s, and also on the next tap anywhere once it has been read for a moment
  // (phones can hold timers back while the city is busy). It never takes taps itself (pointer-events: none).
  let toastShownAt = 0
  const hideToast = () => { window.clearTimeout(toastTimer); toastNode.hidden = true }
  window.addEventListener('pointerdown', () => { if (!toastNode.hidden && Date.now() - toastShownAt > 1200) hideToast() }, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !toastNode.hidden && Date.now() - toastShownAt > 4200) hideToast() })
  window.setInterval(() => { if (!toastNode.hidden && Date.now() - toastShownAt > 6000) hideToast() }, 1000)

  // Open practice perpetuals are checked against the market while the game runs; a liquidation is announced.
  watchPerps(toast)

  // Balance feedback without sound: count the pill toward the new value and float a +/- chip.
  let shownLedger: number | null = null
  let ledgerAnim = 0
  const animateLedger = (target: number) => {
    if (shownLedger === null || Math.abs(target - shownLedger) < 0.005) { shownLedger = target; pills.ledger.textContent = `Balance ${money(target)}`; return }
    const from = shownLedger
    const delta = target - from
    shownLedger = target
    const chip = document.createElement('span')
    chip.className = `ledger-chip ${delta >= 0 ? 'up' : 'down'}`
    chip.textContent = `${delta >= 0 ? '+' : '-'}${money(Math.abs(delta))}`
    pills.ledger.parentElement?.append(chip)
    setTimeout(() => chip.remove(), 1600)
    pills.ledger.classList.remove('ledger-up', 'ledger-down')
    void pills.ledger.offsetWidth
    pills.ledger.classList.add(delta >= 0 ? 'ledger-up' : 'ledger-down')
    cancelAnimationFrame(ledgerAnim)
    const t0 = performance.now()
    const stepFn = (t: number) => {
      const k = Math.min(1, (t - t0) / 700)
      pills.ledger.textContent = `Balance ${money(from + delta * (1 - Math.pow(1 - k, 3)))}`
      if (k < 1) ledgerAnim = requestAnimationFrame(stepFn)
    }
    ledgerAnim = requestAnimationFrame(stepFn)
  }

  const refresh = () => {
    const save = getSave()
    pills.rank.textContent = rankFor(save.xp).label
    pills.place.textContent = place
    animateLedger(save.ledger)
    pills.season.textContent = seasonLabel(seasonAt())
    pills.focus.hidden = !save.focus
  }

  const finish = (message: string, rankedUp?: RankId) => {
    if (rankedUp) {
      hooks.onRank(rankFor(getSave().xp).label)
      toast(`${rankToast(rankedUp)} ${message}`)
      return
    }
    toast(message)
  }

  const stop = () => {
    if (raf) cancelAnimationFrame(raf)
    raf = 0
  }

  let open!: (panel: PanelId, extra?: OpenExtra) => void
  // The lesson in progress (first-session drop-off: which course and card a player leaves on).
  let lessonNow: { id: SkillId; card: number; where: 'lesson' | 'check' } | null = null
  const lessonsTried = new Set<SkillId>()
  const leaveLesson = () => {
    if (!lessonNow) return
    journeyStep('lesson_leave', { course: lessonNow.id, card: lessonNow.card, where: lessonNow.where })
    lessonNow = null
  }
  let houseId: HouseId = 'yours'
  let courseHold: SkillId | null = null
  let startClip = 0

  sheet.addEventListener('pointerdown', (event) => {
    if (event.target !== sheet) return
    close()
    // The dimmed backdrop must not swallow the HUD: a tap that lands over a HUD button closes the panel and presses it.
    const under = document.elementFromPoint(event.clientX, event.clientY)?.closest('button')
    if (under instanceof HTMLButtonElement && !sheet.contains(under) && !under.disabled) { event.preventDefault(); under.click() }
  })
  const close = () => {
    const was = current
    if (was === 'learn') leaveLesson()
    stop()
    stopSpeaking()
    current = null
    boutiqueReturn = null
    showLiabilities = false
    sheet.hidden = true
    sheet.replaceChildren()
    document.body.classList.remove('sheet-open')
    if (was === 'intro') dismissIntro()
  }

  const frame = (title: string, body: HTMLElement): HTMLElement => {
    const card = document.createElement('div')
    card.className = 'sheet-card'
    const head = document.createElement('div')
    head.className = 'sheet-head'
    const heading = document.createElement('h2')
    heading.id = 'sheet-title'
    heading.textContent = title
    if (boutiqueReturn) {
      const back = button('‹ Back', 'ghost', () => open('boutique'))
      back.setAttribute('aria-label', 'Back to Boutique')
      head.append(back)
    }
    head.append(heading, button('Close', 'ghost', close))
    card.append(head, body)
    return card
  }

  const advice = () => para('Practice only. Not financial, legal, or investment advice.', 'muted')

  // Profile sections fold away under their titles so the sheet is not overwhelming: only the portrait, name and
  // username stay open. Each fold remembers whether the player left it open (this device only).
  const fold = (title: string, open: boolean, ...nodes: Node[]): HTMLElement => {
    const d = document.createElement('details'); d.className = 'pfold glass'
    const k = `gd.pfold.${title}`
    try { const v = localStorage.getItem(k); d.open = v === null ? open : v === '1' } catch { d.open = open }
    const s = document.createElement('summary'); s.className = 'pfold-head'
    const t = document.createElement('span'); t.className = 'pfold-title'; t.textContent = title
    const chev = document.createElement('span'); chev.className = 'pfold-chev'; chev.setAttribute('aria-hidden', 'true')
    s.append(t, chev)
    const body = document.createElement('div'); body.className = 'pfold-body'; body.append(...nodes)
    d.append(s, body)
    d.addEventListener('toggle', () => { try { localStorage.setItem(k, d.open ? '1' : '0') } catch { /* private mode */ } })
    return d
  }
  /** A section that brings its own heading: the heading becomes the fold's title. */
  const foldOwn = (sec: HTMLElement, fallback: string): HTMLElement => {
    const h = sec.querySelector(':scope > h3'); const title = h?.textContent?.trim() || fallback
    h?.remove(); sec.classList.remove('glass')
    return fold(title, false, sec)
  }
  const renderProfile = (cvFirst = false): HTMLElement => {
    const save = getSave()
    if (Object.values(save.skills).some((x) => x?.passed)) journeyStep('cv_seen', { via: 'profile' })
    const hero = document.createElement('div')
    hero.className = 'profile-hero'
    // The full-body portrait is taken a frame after the profile paints, so the panel opens at once.
    if (hooks.portrait) {
      const img = document.createElement('img')
      img.src = BLANK_IMG
      img.alt = `${save.name}, full body`
      hero.append(img)
      requestAnimationFrame(() => window.setTimeout(() => { if (!img.isConnected) return; const s = hooks.portrait?.(); if (s) img.src = s; else img.remove() }, 0))
      window.setTimeout(() => { if (!img.isConnected) return; const next = hooks.portrait?.(); if (next) img.src = next }, 900)
    }
    hero.append(renderBadges())
    const certIds = (Object.keys(save.skills) as SkillId[]).filter((k) => save.skills[k]?.passed)
    // Proof first: what this player has done, in three numbers, with the two things worth sharing one tap away.
    const proof = document.createElement('div')
    proof.className = 'proof-strip'
    {
      const worldsDone = WORLDS.filter((w) => worldDone(w.n)).length
      const stat = (n: number, label: string) => { const d = document.createElement('div'); d.className = 'proof-stat'; const b = document.createElement('strong'); b.textContent = String(n); const t = document.createElement('span'); t.textContent = label; d.append(b, t); return d }
      const nums = document.createElement('div'); nums.className = 'proof-nums'
      nums.append(stat(Number(save.reputation) || 0, 'reputation'), stat(certIds.length, certIds.length === 1 ? 'certificate' : 'certificates'), stat(worldsDone, worldsDone === 1 ? 'topic finished' : 'topics finished'))
      proof.append(nums)
      const acts = document.createElement('div'); acts.className = 'proof-acts'
      if (certIds.length) {
        const latest = [...certIds].reverse().find(Boolean)!
        acts.append(button('Share my CV', 'primary', () => void shareCv().then((r) => toast(r === 'copied' ? 'CV link copied.' : r === 'shared' ? 'CV shared.' : 'Could not share just now.'))))
        acts.append(button('Latest certificate', 'ghost', () => void openCertificate(latest)))
      } else {
        acts.append(button('Earn your first certificate', 'primary', () => open('learn')))
      }
      proof.append(acts)
    }
    // The core loop's payoff comes first: the CV and its certificates, right under the name card. The CV opens by
    // itself the first time a player comes to see their first course on it.
    // The CV, its certificates and the skills behind them are one section: the paper, then the certificate list,
    // then how far each world of Campus has got (filled in below, once the skills are worked out).
    const sub = (t: string) => { const h = document.createElement('p'); h.className = 'kicker pfold-sub'; h.textContent = t; return h }
    const cvWrap = (() => { const wrap = document.createElement('div'); wrap.className = 'cv-wrap'; const paper = renderCvPaper(); const bar = document.createElement('div'); bar.className = 'cv-actions'; bar.append(button('Download PDF', 'primary', () => printCv(paper))); if (certIds.length) bar.append(button('Share my CV page', 'ghost', () => void shareCv())); wrap.append(paper, bar); if (!certIds.length) wrap.append(para('Pass a course on Campus and it goes on your CV, with a page you can share.', 'muted')); return wrap })()
    // Long lists fold (owner, 3 Dec): four show, the rest open with one tap.
    const certList = (() => { const list = document.createElement('div'); list.className = 'cert-list'; const FOLD = 4; const extra: HTMLElement[] = []; certIds.forEach((id, i) => { const b = button(`✓ ${SKILL_META[id].title}`, 'ghost cert-chip', () => void openCertificate(id)); b.dataset.course = id; if (i >= FOLD && certIds.length > FOLD + 1) { b.hidden = true; extra.push(b) } list.append(b) }); if (extra.length) { const more = button(`Show all ${certIds.length} certificates`, 'ghost cert-more', () => { const show = extra[0]!.hidden; for (const e of extra) e.hidden = !show; more.textContent = show ? 'Show fewer' : `Show all ${certIds.length} certificates` }); list.append(more) } if (certIds.length) list.append(button('Open courses', 'primary', () => open('learn'))); return list })()
    const skillSlot = document.createElement('div')
    const cvFold = fold('CV & certificates', cvFirst && certIds.length > 0, cvWrap, ...(certIds.length ? [sub(`Certificates · ${certIds.length}`), certList] : []), sub('Skills by world'), skillSlot)
    const certFold = cvFold
    // Certificates minted on NEAR are read back from the chain and marked Verified (CV and list).
    if (certIds.length) void import('./nftAccess.ts').then((m) => { void m.markVerified(hero); void m.markVerified(cvFold); if (certFold !== cvFold) void m.markVerified(certFold) })
    // Invite and share: two tidy boxes. Invite friends (copy the link or post it, then how invites pay and how
    // they are going), and the picture cards to share (the photo card, today's journal card).
    const share = document.createElement('div'); share.className = 'share-sec'
    const link = (src: 'profile' | 'invite') => src === 'profile' ? profileLink(save.username) : shareLink('/', 'invite', save.username)
    const status = para('', 'muted')
    const shareBox = (title: string) => { const b = document.createElement('section'); b.className = 'share-box'; const h = document.createElement('strong'); h.className = 'share-h'; h.textContent = title; b.append(h); return b }
    const shareItem = (title: string, sub: string, node: HTMLElement) => { const d = document.createElement('div'); d.className = 'share-item'; const t = document.createElement('b'); t.textContent = title; const s2 = document.createElement('small'); s2.textContent = sub; d.append(t, s2, node); return d }
    const invite = shareBox('Invite friends')
    const acts = document.createElement('div'); acts.className = 'share-acts'
    acts.append(
      button('Copy invite link', 'primary', () => void publishProfile().then(() => copyText(link('invite'))).then(() => { status.textContent = 'Invite link copied.' })),
      // X shows the photo card (avatar, rank, reputation, invite code) under the link, never the balance.
      button('Share on 𝕏', 'ghost', () => (personaNote('share'), shareCardToX(() => hooks.portrait?.(0, undefined, true) ?? null, (t) => toast(t)))),
    )
    // Referrals: how invites pay, link opens, friends who joined and how far they got, rewards to collect.
    invite.append(acts, status, referralNodes({ para, button }, (m) => toast(m)))
    const cards = shareBox('Cards to share')
    cards.append(
      shareItem('Photo card', 'Your avatar, rank and invite code as a picture, ready to post.', photoCardNodes({ para, button }, () => hooks.portrait?.(0, undefined, true) ?? null, (m) => toast(m))),
      // Today's journal: "A day in my Web3 life" as a card (journal.ts, loaded only when asked for).
      shareItem('Today’s journal card', 'A day in my Web3 life: today’s lessons, trades, visits and events.', (() => {
        const slot = document.createElement('div'); slot.className = 'journal-slot'
        const go = button('Make today’s journal card', 'ghost', () => {
          go.remove()
          personaNote('journal')
          void import('./journal.ts').then((j) => {
            const nodes = j.journalNodes({ para, button }, (t) => toast(t), () => hooks.portrait?.(0, undefined, true) ?? null)
            slot.replaceChildren(nodes)
            nodes.querySelector<HTMLButtonElement>('button')?.click()
          }).catch(() => toast('Could not open the journal just now.'))
        })
        slot.append(go)
        return slot
      })()),
    )
    share.append(invite, cards)
    // Skills: the worlds of Campus and how far this player is through each (replaces the personality reading).
    const skills = document.createElement('div')
    skills.className = 'skill-worlds'
    for (const w of WORLDS) {
      const ids = [...w.missions, ...(w.boss ? [w.boss] : []), ...(w.extra?.missions ?? [])]
      const got = ids.filter((id) => save.skills[id]?.passed).length
      const row = document.createElement('div'); row.className = `skill-world${got === ids.length ? ' done' : ''}`
      const head = document.createElement('div'); head.className = 'skill-world-head'
      const t = document.createElement('strong'); t.textContent = `${got === ids.length ? '✓ ' : ''}${w.title}`
      const n = document.createElement('span'); n.textContent = `${got}/${ids.length}`
      head.append(t, n)
      const bar = document.createElement('div'); bar.className = 'bar'; const f = document.createElement('div'); f.className = 'bar-fill'; f.style.width = `${Math.round((got / ids.length) * 100)}%`; bar.append(f)
      row.append(head, bar)
      if (got && got < ids.length) row.append(para(ids.filter((id) => save.skills[id]?.passed).map((id) => SKILL_META[id].title).join(' · '), 'muted skill-world-list'))
      skills.append(row)
    }
    skillSlot.append(skills)
    // Your Web3 persona with your birthday beside it: traits, best-fit roles and niche read from how you play
    // (persona.ts), then the birthday, the calendar and, just for fun, your star sign's reading.
    let persona: HTMLElement
    try { persona = personaNodes({ para, button }, (m) => toast(m)) } catch { persona = document.createElement('div') }
    persona.querySelector(':scope > h3')?.remove(); persona.classList.remove('glass')
    const cal = renderCalendar(); cal.classList.remove('glass'); cal.querySelector(':scope > h3')?.remove()
    // Today and your status in one place: balance, streak and quests, the unlocks, the rank ladder and your staff.
    const lux = renderLuxury(); lux.querySelector(':scope > h3')?.remove(); lux.classList.remove('glass')
    const rankBox = document.createElement('div'); rankBox.className = 'prof-ranks'
    hooks.ranks?.(rankBox)
    const staffKey = button('Staff at home', 'ghost', () => { void import('./staff.ts').then((m) => m.openStaffDesk()) })
    const card = frame('Profile', stack(
      hero, proof, cvFold,
      fold('Persona & birthday', false, persona, sub('Birthday, calendar and your sign (for fun)'), cal),
      fold('Activity & rank', false, renderToday(save), sub('Status and unlocks'), lux, sub('Ranks'), rankBox, staffKey),
      fold('Books', false, renderBooks()),
      fold('Invite and share', false, share),
      foldOwn(renderRewardWallet(), 'Rewards wallet (Base)'),
      advice(),
    ))
    card.classList.add('glass-sheet', 'player-profile')
    return card
  }

  const renderToday = (save: ReturnType<typeof getSave>): HTMLElement => {
    // Today at a glance: three tiles (rank and how close the next one is, reputation, streak), then the day's
    // quests as cards with where to go. The balance lives on the Balance screen, not here.
    const rank = rankFor(save.xp)
    const next = nextRank(save.xp)
    const wrap = stack()
    const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n }
    const tiles = el('div', 'td-tiles')
    const tile = (icon: string, label: string, value: string, sub: string, cls = '') => { const t = el('div', `td-tile ${cls}`); t.append(el('span', 'td-ico', icon), el('small', 'td-label', label), el('b', 'td-val', value), el('small', 'td-sub', sub)); return t }
    const rankTile = tile(RANK_GLYPH[Math.max(0, RANKS.findIndex((r) => r.id === rank.id))] ?? '🦐', 'Rank', rank.label, next ? `next: ${next.label}` : 'top of the ladder', 'rank')
    const ring = el('div', 'td-bar'); const fill = el('i'); fill.style.width = `${Math.round(progressToNext(save.xp) * 100)}%`; ring.append(fill); rankTile.append(ring)
    const doneToday = !!save.dailies && todayTasks(save).some((task) => task.done)
    tiles.append(rankTile, tile('⭐', 'Reputation', String(save.reputation), 'from courses, jobs, events'), tile('🔥', 'Streak', `${save.streak} day${save.streak === 1 ? '' : 's'}`, doneToday ? 'kept today ✓' : save.streak > 0 ? 'one rep today keeps it' : 'one rep today starts it', doneToday ? 'lit' : ''))
    wrap.append(tiles)
    const tasks = todayTasks(save), done = tasks.filter((t) => t.done).length
    const qh = el('div', 'td-qhead'); qh.append(el('b', '', 'Daily quests'), el('span', 'td-count', `${done} of ${tasks.length}`))
    const qbar = el('div', 'td-bar wide'); const qf = el('i'); qf.style.width = `${tasks.length ? Math.round(done / tasks.length * 100) : 0}%`; qbar.append(qf)
    wrap.append(qh, qbar)
    const GO: Record<string, string> = { 'Pass a course': 'Campus', 'Gym set': 'Gym', [QUEST_CAFE]: CAFE_NAME, 'Post a bounty': 'Influencer row', 'Visit the Chain Atlas': 'Chain Gallery', 'Carbon desk': 'Carbon desk' }
    const ICON: Record<string, string> = { 'Pass a course': '🎓', 'Gym set': '🏋️', [QUEST_CAFE]: '☕', 'Post a bounty': '📣', 'Visit the Chain Atlas': '⛓️', 'Carbon desk': '🌱' }
    const list = el('div', 'td-quests')
    for (const task of tasks) {
      const q = el('div', `td-quest${task.done ? ' done' : ''}`)
      const txt = el('div', 'td-qtext'); txt.append(el('b', '', task.label), el('small', '', task.done ? 'Done today' : GO[task.label] ? `At ${GO[task.label]}` : 'Anywhere in the city'))
      q.append(el('span', 'td-qico', ICON[task.label] ?? '⭐'), txt)
      if (task.done) q.append(el('span', 'td-tick', '✓'))
      else if (GO[task.label]) q.append(button('Go', 'primary td-go', () => { close(); hooks.travel?.(GO[task.label]!, true) }))
      list.append(q)
    }
    wrap.append(list)
    if (save.taxOpen) wrap.append(button('Family request is open', 'primary', () => open('tax')))
    return wrap
  }

  const renderBookRows = (rows: BookRow[]): HTMLElement => {
    const cols = document.createElement('div'); cols.className = 'book-cols'
    const col = (sec: string) => { const c = stack(para(sec, 'kicker')); for (const r of rows.filter((x) => x.section === sec)) c.append(line(r.label + (sec === 'Liabilities' && r.value.includes('spent') ? ' · want' : ''), r.value)); return c }
    cols.append(col('Assets'), col('Liabilities'))
    const rest = rows.filter((r) => r.section !== 'Assets' && r.section !== 'Liabilities')
    const wrap = stack(cols)
    if (!rest.length) return wrap
    let section = ''
    for (const r of rest) {
      if (r.section !== section) { section = r.section; wrap.append(para(section, 'kicker')) }
      wrap.append(line(r.label, r.value))
    }
    return wrap
  }

  const renderRewardWallet = (): HTMLElement => {
    const box = document.createElement('section')
    box.className = 'glass'
    const h = document.createElement('h3'); h.textContent = 'Rewards wallet (Base)'
    const input = document.createElement('input')
    input.type = 'text'; input.placeholder = '0x… (paste)'; input.autocomplete = 'off'; input.spellcheck = false; input.maxLength = 42
    input.setAttribute('aria-label', 'Rewards wallet address on Base')
    input.addEventListener('keydown', (e) => { if (!(e.ctrlKey || e.metaKey) && e.key.length === 1) e.preventDefault() })
    input.addEventListener('drop', (e) => e.preventDefault())
    const msg = para('Optional. Kept private. Never share seed phrases or private keys.', 'muted')
    const check = (v: string): string | null => { if (!/^0x[0-9a-fA-F]{40}$/.test(v)) return null; try { return getAddress(v) } catch { return null } }
    input.addEventListener('paste', (e) => {
      e.preventDefault()
      const v = (e.clipboardData?.getData('text') ?? '').trim()
      const a = check(v)
      if (a) { input.value = a; msg.textContent = 'Looks valid. Save to keep it.' } else { msg.textContent = 'That is not a valid Base address (0x + 40 hex, checksum). Never share seed phrases or private keys.' }
    })
    const call = async (method: 'GET' | 'POST' | 'DELETE', body?: unknown) => {
      const t = await import('./login.ts').then((m) => m.accessToken())
      if (!t) throw new Error('sign in')
      const r = await fetch('/api/reward-wallet', { method, headers: { authorization: `Bearer ${t}`, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined })
      const j = await r.json().catch(() => ({})) as { address?: string | null; error?: string }
      if (!r.ok) throw new Error(j.error ?? 'failed')
      return j
    }
    void call('GET').then((j) => { if (j.address) input.value = j.address }).catch(() => {})
    box.append(h, input, msg,
      button('Save wallet', 'ghost', () => {
        const a = check(input.value.trim())
        if (!a) { msg.textContent = 'Paste a valid 0x address first.'; return }
        void call('POST', { address: a }).then(() => { msg.textContent = 'Saved privately. No payouts yet.' }).catch((e: Error) => { msg.textContent = `Could not save: ${e.message}.` })
      }),
      button('Remove', 'ghost', () => void call('DELETE').then(() => { input.value = ''; msg.textContent = 'Removed.' }).catch((e: Error) => { msg.textContent = `Could not remove: ${e.message}.` })),
    )
    return box
  }

  const renderBooks = (): HTMLElement => {
    const save = getSave()
    // A ledger: balance sheet, holdings, things owned, and a dated journal (ledger.ts). In-game values only.
    const wrap = stack(renderLedger())
    if (save.luxury) wrap.append(button('Resell the chain', 'ghost', () => {
      const result = sellChain()
      hooks.onStyle()
      finish(result.message)
      open('profile', { tab: 'books' })
    }))
    if (save.taxOpen) wrap.append(button('Respond to the request', 'primary', () => open('tax')))
    return wrap
  }

  const line = (label: string, value: string): HTMLElement => {
    const row = document.createElement('p')
    row.className = 'pair'
    const name = document.createElement('span')
    name.textContent = label
    const strong = document.createElement('strong')
    strong.textContent = value
    row.append(name, strong)
    return row
  }

  const renderLearn = (): HTMLElement => {
    const body = document.createElement('div')
    body.className = 'stack'
    const showList = () => {
      leaveLesson()
      const life = lifeList({ para, button, finish: (m) => finish(m) }, (x) => {
        leaveLesson()
        body.replaceChildren(lifeLesson(x, { para, button, finish: (m) => finish(m), etiquette: () => open('society') }, showList))
        body.scrollTop = sheet.scrollTop = 0
        body.closest('.sheet-card')?.scrollTo(0, 0)
      })
      body.replaceChildren(renderLearnHome((id) => showCourse(id), () => { void import('./leaderboard.ts').then((m) => { body.replaceChildren(m.renderLeaderboard(button('← Your path', 'ghost', showList))) }) }, life))
      body.append(advice())
    }
    const showCourse = (id: SkillId) => {
      const course = COURSES.find((item) => item.id === id)
      if (!course) return
      if (id === 'marketing') {
        leaveLesson()
        const start = startClip
        startClip = 0
        const loading = para('Opening Marketing & Selling…')
        body.replaceChildren(loading, button('Your path', 'ghost', showList))
        void import('./marketing/studioPlayer.ts').then(({ studio }) => {
          if (!loading.isConnected) return
          const passed = getSave().skills[id]?.passed
          if (!passed) track('course_start', { course: id })
          body.replaceChildren(studio({
            start, back: showList, leave: close,
            certificate: passed ? () => void openCertificate(id) : undefined,
            finish: (answers, missed) => {
              if (answers.length !== course.questions.length || answers.some(i => i < 0)) return
              const first = !Object.values(getSave().skills).some(x => x?.passed)
              if (!getSave().skills[id]?.passed) {
                const pay = Math.round(COURSE_CASH * 100 * (answers.length - missed.size) / answers.length) / 100
                const result = submitCourse(id, answers, pay)
                if (!result.ok) { toast('Replay any unfinished decisions.'); return }
                recordLessonDay()
                journeyStep('lesson_complete', { course: id })
                finish('Added to your CV · Can position and share work clearly', result.rankedUp)
              }
              const verify = import('./certMint.ts').then(m => m.verifyCourse(course, answers)).catch(() => false)
              showList()
              void openCertificate(id, { first, verify })
            },
          }))
          body.closest('.sheet-card')?.scrollTo(0, 0)
        }).catch(() => { loading.textContent = 'Could not load the clips. Check your connection and reopen the track.' })
        return
      }
      const lock = lockReason(id)
      if (lock) { const w = worldOf(id); body.replaceChildren(stack(button('← Your topics', 'ghost', showList), courseVisual(id), para(SKILL_META[id].title, 'kicker'), para(`🔒 ${lock}.${w ? ` This mission is in ${w.title}.` : ''}`))); return }
      const save = getSave()
      const passed = save.skills[id]?.passed
      const picks: Array<number | null> = course.questions.map(() => null)
      // Quick check pay: the one-time course bonus split across the questions. A first-try right answer earns its
      // share; after a wrong pick the free retry still counts for the CV but earns $0 for that question.
      const shareCents = Math.floor((COURSE_CASH * 100) / course.questions.length)
      const shares = course.questions.map((_, k) => (k < course.questions.length - 1 ? shareCents : COURSE_CASH * 100 - shareCents * (course.questions.length - 1)) / 100)
      const missed = new Set<number>()
      const earnedQ: number[] = course.questions.map(() => 0)
      if (!passed) {
        // first: the player has never passed a course and has not opened one before on this device.
        let fresh = !Object.values(save.skills).some((skill) => skill?.passed)
        try {
          if (localStorage.getItem('gd.firstCourseStarted')) fresh = false
          else if (fresh) localStorage.setItem('gd.firstCourseStarted', '1')
        } catch { /* private mode: still log the start */ }
        track('course_start', { course: id, first: fresh })
        if (fresh) trackFunnelOnce('first_course_start', { course: id })
        journeyStep(lessonsTried.has(id) ? 'lesson_resume' : 'lesson_start', { course: id })
        lessonsTried.add(id)
        lessonNow = { id, card: 0, where: 'lesson' }
      }
      const total = course.questions.length
      // Each view replaces the whole body and scrolls the sheet to the top, so an exercise never sits on top of lesson text.
      const toTop = () => { let n: HTMLElement | null = body; while (n) { if (n.scrollHeight > n.clientHeight + 1) n.scrollTop = 0; n = n.parentElement } }
      const showLesson = () => {
        const wrap = stack(button('← Your path', 'ghost', showList), para(SKILL_META[id].title, 'kicker'))
        if (save.focus && !passed) wrap.append(para('Prayer focus is on. This pass counts a quarter more.'))
        if (passed) {
          // Passed: the way forward first (the next lesson on your path), then this course's certificate.
          const next = nextMission()
          const keys = document.createElement('div'); keys.className = 'lx-passed-keys'
          if (next && next !== id) keys.append(button(`Next lesson: ${SKILL_META[next].title} →`, 'primary', () => showCourse(next)))
          keys.append(button('View certificate', next && next !== id ? 'ghost' : 'primary', () => void openCertificate(id)))
          wrap.append(keys)
        }
        // Bite-size cards (one or two sentences, large type) instead of a wall of small text.
        // The last card is the one line to keep (the same line your CV gets): easier to remember than a paragraph.
        const keep = SKILL_META[id].cv.split(' — ')[1]
        const cards = [...biteCards(course.paragraphs), ...(keep ? [rememberLine(keep)] : [])]
        const sources = course.paragraphs.find((p) => /^Sources?:/i.test(p.trim()))
        const cardBox = document.createElement('div')
        cardBox.className = 'bite'
        // Zahra's recordings for this lesson's cards come down now, in order, so none holds up its card later.
        prefetchVoice(cards)
        const visual = clipVisuals(id, cards)
        // Listen and Watch play on by themselves until paused. Each paint gets a token, so a timer or voice event
        // left over from an earlier card can never move the lesson on twice.
        let paused = false
        let tok = 0
        let unhook = () => { /* nothing to undo yet */ }
        let wheelAt = 0
        const paint = (i: number) => {
          window.clearTimeout(watchTimer); unhook(); unhook = () => { /* */ }
          const my = ++tok
          const alive = () => my === tok && cardBox.isConnected
          if (lessonNow?.id === id) { lessonNow.card = Math.max(lessonNow.card, i); lessonNow.where = 'lesson' }
          const text = cards[i] ?? ''
          const last = i === cards.length - 1
          const dots = document.createElement('div')
          dots.className = 'bite-dots'
          for (let k = 0; k < cards.length; k++) { const d = document.createElement('i'); if (k < i) d.className = 'on'; else if (k === i) d.className = 'now'; dots.append(d) }
          const nav = document.createElement('div')
          nav.className = 'ex-nav'
          if (i > 0) nav.append(button('← Back', 'ghost', () => paint(i - 1)))
          if (i < cards.length - 1) nav.append(button(`Next · ${i + 1}/${cards.length}`, 'primary', () => paint(i + 1)))
          else nav.append(button(passed ? 'Review the exercises' : `Earn the certificate · ${total} checks`, 'primary', () => showExercise(0)))
          const voice = button(lessonVoiceOn() ? '⏸ Pause voice' : '▶ Play voice', 'ghost lx-voice', () => {
            const on = !lessonVoiceOn(); setLessonVoice(on)
            voice.textContent = on ? '⏸ Pause voice' : '▶ Play voice'
            if (on) speak(cards[i] ?? '', ZAHRA); else stopSpeaking()
          })
          // The four ways to learn, above the card, with one line under them saying what the chosen one does.
          const style = learnStyle()
          const auto = style === 'listen' || style === 'watch'
          // Watch: the film is the picture, so the course picture above it steps aside (owner's video, 3 Dec).
          wrap.classList.toggle('lx-watching', style === 'watch')
          const styles = document.createElement('div'); styles.className = 'lx-styles'; styles.setAttribute('role', 'group'); styles.setAttribute('aria-label', 'How do you want to learn?')
          for (const [k, label] of [['read', '📖 Read'], ['listen', '🎧 Listen'], ['watch', '🎬 Watch'], ['group', '👥 Group']] as const) {
            const b = button(label, `ghost lx-style${style === k ? ' on' : ''}`, () => { if (setLearnStyle(k)) toast('Voices are on again, so Zahra can read to you.'); paused = false; if (k === 'read') stopSpeaking(); paint(i) })
            b.setAttribute('aria-pressed', String(style === k)); styles.append(b)
          }
          const tip = para(STYLE_TIP[style], 'lx-style-tip')
          const toggle = () => { paused = !paused; paint(i) }
          const again = () => { paused = false; paint(i) }
          let talk: (on: boolean) => void = () => { /* */ }
          let start: () => void = () => { /* */ }
          let ending: () => void = () => { /* */ }
          const ms = cardMs(text)
          // A recorded line is waited for (it may still be downloading); the phone's own voice starts at once.
          const waitVoice = auto && !paused && voiceFor(text, ZAHRA) === 'clip'
          let gaveUp: () => void = () => { /* */ }
          if (style === 'watch') {
            const art = visual(i)
            const st = watchStage({ art, title: SKILL_META[id].title, text, i, n: cards.length, ms, paused, wait: waitVoice, onTap: toggle })
            const actions = document.createElement('div')
            actions.className = 'clip-actions'
            const share = button('Share', 'ghost', async () => {
              const url = new URL('/', location.origin)
              url.searchParams.set('lesson', id)
              url.searchParams.set('clip', String(i + 1))
              try {
                if (navigator.share) await navigator.share({ title: SKILL_META[id].title, text, url: url.href })
                else { await navigator.clipboard.writeText(url.href); toast('Link copied.') }
              } catch (e) { if ((e as Error).name !== 'AbortError') toast('Could not share this clip.') }
            })
            actions.append(share)
            const slide = (forward: boolean) => {
              if (!alive()) return
              if (forward && last) { stopSpeaking(); showExercise(0) }
              else if (forward || i > 0) { paused = false; paint(i + (forward ? 1 : -1)) }
            }
            let origin: number | null = null
            st.root.onpointerdown = e => {
              if ((e.target as Element).closest('button')) return
              origin = e.clientY
              st.root.setPointerCapture(e.pointerId)
            }
            st.root.onpointermove = e => {
              if (origin !== null) st.root.style.transform = `translateY(${(e.clientY - origin) * 0.32}px)`
            }
            st.root.onpointercancel = () => { origin = null; st.root.style.transform = '' }
            st.root.onpointerup = e => {
              const dy = origin === null ? 0 : e.clientY - origin
              origin = null
              if (Math.abs(dy) > 42) slide(dy < 0)
              else st.root.style.transform = ''
            }
            st.root.addEventListener('wheel', e => {
              if (Math.abs(e.deltaY) < 10 || (i === 0 && e.deltaY < 0)) return
              e.preventDefault()
              if (performance.now() < wheelAt) return
              wheelAt = performance.now() + 550
              slide(e.deltaY > 0)
            }, { passive: false })
            const playback = button(paused ? 'Play' : 'Pause', 'ghost', toggle)
            const jump = button(last ? 'Exercises' : 'Next ↑', 'ghost', () => slide(true))
            const controls = document.createElement('div')
            controls.className = 'clip-controls'
            if (i) controls.append(button('↓ Back', 'ghost', () => slide(false)))
            controls.append(playback, jump)
            st.root.append(actions, controls)
            st.root.style.setProperty('--caption-size', text.length > 165 ? '15px' : text.length > 100 ? '17px' : '20px')
            cardBox.replaceChildren(st.root, styles)
            talk = st.talking; start = st.start
            if (paused) st.start()
            // The film's last card: a closing screen with the way on (the check) and Watch again.
            ending = () => {
              const over = document.createElement('div')
              over.append(para('🎓', 'lx-over-ico'), para('That is the whole lesson.', 'lx-over-h'),
                button(passed ? 'Review the exercises' : `Earn the certificate · ${total} checks`, 'primary', () => showExercise(0)),
                button('↻ Watch again', 'ghost', () => { paused = false; paint(0) }))
              st.end(over); controls.hidden = actions.hidden = true
            }
          } else if (style === 'listen') {
            const strip = listenStrip({ i, n: cards.length, paused, wait: waitVoice, toggle, again })
            cardBox.replaceChildren(styles, tip, strip.root, dots, para(text, 'bite-say'), nav)
            talk = strip.talking; gaveUp = strip.gaveUp
            ending = () => { nav.querySelector('.primary')?.classList.add('lx-nudge') }
          } else cardBox.replaceChildren(styles, tip, dots, voice, para(text, 'bite-say'), nav)
          if (auto ? !paused : lessonVoiceOn()) speak(text, ZAHRA); else stopSpeaking()
          if (last && sources) cardBox.append(para(sources, 'muted'))
          // Listen and Watch: the next card comes when Zahra finishes this one. With no voice on this phone (or a
          // slow one), the captions and a reading-pace timer carry the card instead, so it never gets stuck.
          if (auto && !paused) {
            let spoke = false, began = false
            const startOnce = () => { if (!began) { began = true; start() } }
            const done = () => { unhook(); unhook = () => { /* */ }; if (!alive()) return; if (last) ending(); else paint(i + 1) }
            const onVoice = (e: Event) => {
              if (!alive()) { window.removeEventListener('gd:voice', onVoice); return }
              const d = (e as CustomEvent<{ who: string; on: boolean }>).detail
              if (d?.who !== 'zahra') return
              talk(d.on)
              if (d.on) { spoke = true; startOnce(); window.clearTimeout(watchTimer); watchTimer = window.setTimeout(done, ms + 20000) }
              else if (spoke) { window.clearTimeout(watchTimer); watchTimer = window.setTimeout(done, 650) }
            }
            window.addEventListener('gd:voice', onVoice)
            unhook = () => window.removeEventListener('gd:voice', onVoice)
            // The card waits for Zahra's voice: captions and the film start when she does, so words and voice match
            // (owner, 3 Dec). Only if her recording has not arrived after 12 s does the card carry on without it.
            const waitMs = waitVoice ? 12000 : 900
            window.setTimeout(() => { if (!spoke && alive()) { startOnce(); gaveUp() } }, waitMs)
            watchTimer = window.setTimeout(() => { if (!spoke) done() }, ms + waitMs)
          }
          // Group: a quiz on one phone, an invite, and players nearby when anyone else is in the city.
          if (style === 'group') {
            cardBox.append(groupPanel({
              btn: button, para, host: cardBox, title: SKILL_META[id].title, link: `https://www.grinddistrict.app/?lesson=${id}`,
              questions: course.questions, toast, back: () => paint(i),
              say: (t) => { if (lessonVoiceOn()) speak(t, ZAHRA) },
              nearby: () => {
                close()
                window.dispatchEvent(new CustomEvent('gd:follow', { detail: 'messages' }))
              },
              players: () => { close(); window.dispatchEvent(new Event('gd:players')) },
            }))
          }
        }
        const params = new URLSearchParams(location.search)
        const clip = params.get('lesson') === id ? Number(params.get('clip')) : 0
        paint(Number.isInteger(clip) && clip > 0 && clip <= cards.length ? clip - 1 : 0)
        wrap.append(cardBox, askZahraKey(id, SKILL_META[id].title), advice())
        body.replaceChildren(wrap)
        toTop()
      }
      const showExercise = (questionIndex: number) => {
        const question = course.questions[questionIndex]
        if (!question) return
        stopSpeaking()
        if (lessonNow?.id === id) { if (lessonNow.where !== 'check') journeyStep('exercise_start', { course: id }); lessonNow.where = 'check' }
        const wrap = stack(button('← Back to the lesson', 'ghost', showLesson))
        const head = document.createElement('div')
        head.className = 'ex-head'
        head.append(para(SKILL_META[id].title, 'kicker'), para(`Exercise ${questionIndex + 1} of ${total}`, 'ex-count'))
        const bar = document.createElement('div')
        bar.className = 'ex-bar'
        bar.style.setProperty('--p', String((questionIndex + 1) / total))
        head.append(bar)
        // Zahra reads the question and its choices too (the same voice switch as the lesson cards).
        const sayQuestion = () => speak(questionLine(question), ZAHRA)
        const qVoice = button(lessonVoiceOn() ? '⏸ Pause voice' : '▶ Play voice', 'ghost lx-voice', () => {
          const on = !lessonVoiceOn(); setLessonVoice(on)
          qVoice.textContent = on ? '⏸ Pause voice' : '▶ Play voice'
          if (on) sayQuestion(); else stopSpeaking()
        })
        head.append(qVoice)
        // A 'match' question is one pick from a few (not pairs), so it says so (owner, 3 Dec).
        if (question.kind) wrap.append(head, para(question.kind === 'sort' ? 'Sort it' : question.kind === 'match' ? 'Which one fits?' : 'Slide it', 'ex-kind'), para(question.kind === 'match' ? question.prompt.replace(/^Match it:\s*/i, '') : question.prompt, 'ex-prompt'))
        else wrap.append(head, para(question.prompt, 'ex-prompt'))
        if (lessonVoiceOn()) window.setTimeout(() => { if (wrap.isConnected) sayQuestion() }, 250)
        const result = para('', 'result')
        if (question.kind === 'slider') {
          // Slider check: drag along the options (timeline / trilemma tightrope); the stop you leave it on is your answer.
          const val = picks[questionIndex] ?? Math.floor((question.choices.length - 1) / 2)
          const range = document.createElement('input'); range.type = 'range'; range.min = '0'; range.max = String(question.choices.length - 1); range.step = '1'; range.value = String(val); range.className = 'ex-slider'; range.disabled = Boolean(passed)
          const ticks = document.createElement('div'); ticks.className = 'ex-ticks'
          const paintTicks = () => { ticks.replaceChildren(...question.choices.map((c, k) => { const t = document.createElement('span'); t.textContent = c; if (String(k) === range.value) t.className = 'on'; return t })) }
          range.oninput = () => { picks[questionIndex] = Number(range.value); paintTicks(); result.textContent = '' }
          if (picks[questionIndex] === null) picks[questionIndex] = val
          paintTicks(); wrap.append(range, ticks)
          range.addEventListener('change', () => { picks[questionIndex] = Number(range.value) })
          range.addEventListener('pointerup', () => { picks[questionIndex] = Number(range.value) })
        }
        // Live quick check (not yet passed): Zahra asks, a tap shows right or wrong at once, and a right answer moves
        // on by itself in about a second. Wrong picks are greyed out and the retry is free. No hearts, no lockout.
        const live = !passed && question.kind !== 'slider'
        let settled = false
        const zahra = document.createElement('div'); zahra.className = 'lx-zahra'
        const zFace = document.createElement('span'); zFace.className = 'lx-zahra-face'; zFace.setAttribute('aria-hidden', 'true')
        const zSay = para(live ? (missed.has(questionIndex) ? 'Have another go, it is free.' : `Worth +${money(shares[questionIndex] ?? 0)} on the first try.`) : '', 'lx-zahra-say')
        zSay.setAttribute('aria-live', 'polite')
        zahra.append(zFace, zSay)
        const RIGHT = ['Yes! That is it. Well done.', 'Brilliant, you got it.', 'Spot on. Keep going.', 'Correct! You are on fire.', 'That is right. I am proud of you.']
        // Wrong: a light telling-off, corrective, never harsh. Then the hint, and the retry is free.
        const WRONG = ['Hmm, no. Read it again, slowly.', 'Not that one. Come on, you know this.', 'Ah ah, not quite. Focus, then try again.', 'Wrong one, my friend. Look at the hint.']
        const say = (line: string) => { if (lessonVoiceOn()) speak(line, ZAHRA) }
        const advance = () => { if (!wrap.isConnected) return; if (questionIndex < total - 1) showExercise(questionIndex + 1); else submitNow() }
        const answer = (node: HTMLButtonElement, choiceIndex: number) => {
          if (settled) return
          if (choiceIndex === question.answer) {
            settled = true
            picks[questionIndex] = choiceIndex
            const got = missed.has(questionIndex) ? 0 : shares[questionIndex] ?? 0
            earnedQ[questionIndex] = got
            node.classList.add('is-right')
            if (got) { const coin = document.createElement('span'); coin.className = 'lx-coin'; coin.textContent = `+${money(got)}`; coin.setAttribute('aria-hidden', 'true'); node.append(coin) }
            wrap.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((peer) => { peer.disabled = true })
            zahra.classList.remove('oops'); zahra.classList.add('yay')
            const praise = RIGHT[(questionIndex + choiceIndex) % RIGHT.length]!
            zSay.textContent = `${praise}${got ? ` +${money(got)}` : ' It counts for your CV.'}`
            say(praise)
            window.dispatchEvent(new CustomEvent('gd:gesture', { detail: 'nod' }))
            window.setTimeout(advance, 1100)
          } else {
            missed.add(questionIndex)
            node.classList.add('is-wrong', 'lx-shake'); node.disabled = true
            zahra.classList.remove('yay'); zahra.classList.add('oops')
            const scold = WRONG[(questionIndex + choiceIndex + missed.size) % WRONG.length]!
            zSay.textContent = `${scold} ${question.hint} Try again, it is free.`
            say(`${scold} ${question.hint}`)
            settled = true
            window.setTimeout(() => { if (wrap.isConnected) showExercise(questionIndex) }, 2400)
          }
        }
        if (live) { wrap.classList.add('lx-live'); wrap.append(zahra) }
        if (question.kind !== 'slider') question.choices.forEach((choice, choiceIndex) => {
          const node = button(choice, 'ghost choice', () => {
            if (live) { answer(node, choiceIndex); return }
            if (passed) return
            picks[questionIndex] = choiceIndex
            wrap.querySelectorAll<HTMLButtonElement>('[data-c]').forEach((peer) => peer.setAttribute('aria-pressed', String(peer.dataset.c === String(choiceIndex))))
            result.textContent = ''
          })
          node.dataset.c = String(choiceIndex)
          if (live) { node.classList.add('lx-answer'); const k = document.createElement('span'); k.className = 'lx-letter'; k.setAttribute('aria-hidden', 'true'); k.textContent = 'ABCDEF'[choiceIndex] ?? ''; node.prepend(k) }
          node.setAttribute('aria-pressed', String(picks[questionIndex] === choiceIndex))
          node.disabled = Boolean(passed)
          wrap.append(node)
        })
        const nav = document.createElement('div')
        nav.className = 'ex-nav'
        if (questionIndex > 0 && !live) nav.append(button('← Previous', 'ghost', () => showExercise(questionIndex - 1)))
        if (live) { /* answers move on by themselves */ } else if (!passed && question.kind === 'slider') {
          // Slider: leave it on your answer, then Check (same instant feedback and free retry).
          nav.append(button('Check', 'primary', () => {
            if (settled) return
            const v = picks[questionIndex] ?? -1
            if (v === question.answer) {
              settled = true
              const got = missed.has(questionIndex) ? 0 : shares[questionIndex] ?? 0
              earnedQ[questionIndex] = got
              result.textContent = `Correct.${got ? ` +${money(got)}` : ' It counts for your CV.'}`
              window.setTimeout(advance, 1100)
            } else { missed.add(questionIndex); result.textContent = `Not quite. ${question.hint} Try again, it is free.` }
          }))
        } else if (questionIndex < total - 1) {
          nav.append(button('Next →', 'primary', () => {
            if (picks[questionIndex] === null && !passed) { result.textContent = 'Pick an answer first.'; return }
            showExercise(questionIndex + 1)
          }))
        } else {
          const submit = button('On your CV', 'primary', () => undefined)
          submit.disabled = true
          nav.append(submit)
        }
        function submitNow(): void {
          const missing = picks.findIndex((pick) => pick === null)
          if (missing >= 0) { showExercise(missing); return }
          const firstPass = !Object.values(getSave().skills).some((x) => x?.passed)
          const pay = Math.round(earnedQ.reduce((a, b) => a + b, 0) * 100) / 100
          const outcome: CourseResult = submitCourse(id, picks.map((pick) => pick ?? -1), pay)
          if (outcome.ok) {
            journeyStep('lesson_complete', { course: id })
            lessonNow = null
            const days = recordLessonDay()
            const extra = (outcome.stipend ? ' Campus put $25.00 practice on your ledger.' : '') + (pay > 0 ? ` +${money(pay)} course bonus.` : '')
            const focus = outcome.focus ? ' Focus added a quarter.' : ''
            const bonus = days > 1 ? ` ${days}-day lesson streak.` : ''
            finish(`Filed to your CV.${focus}${bonus}${extra}`, outcome.rankedUp)
            if (lessonVoiceOn()) speak(firstPass ? 'You passed your first lesson! It is on your CV now, with a certificate. Well done.' : days > 1 ? `Passed! That is a ${days} day streak. Keep it going.` : 'You passed! Filed to your CV. Well done.', ZAHRA)
            // First pass: straight to the payoff, the CV with this course on it and the certificate on top.
            if (firstPass) open('profile')
            else showCourse(id)
            // Keep local play available when offline. Only the server can grant a mint ticket.
            const verify = import('./certMint.ts').then((m) => m.verifyCourse(course!, picks)).catch(() => false)
            void openCertificate(id, { first: firstPass, verify })
            return
          }
          if (outcome.already) { result.textContent = 'Already on your CV.'; return }
          result.textContent = outcome.hints.filter(Boolean).join(' ')
        }
        wrap.append(nav, result)
        body.replaceChildren(wrap)
        toTop()
      }
      showLesson()
    }
    if (courseHold) { const c = courseHold; courseHold = null; showCourse(c) } else showList()
    return frame('Campus', body)
  }

  // Trading: Spot, Perps and Convert on one card (exchange.ts). The card repaints its numbers a few times a
  // second while it is open.
  const renderTrade = (symbol: 'unit' | 'meme'): HTMLElement => {
    const ex = renderExchange(symbol, { finish })
    const loop = () => {
      if (current !== (symbol === 'unit' ? 'trade' : 'trench')) return
      ex.paint()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return frame(symbol === 'unit' ? 'Trade' : 'Trenches desk', stack(ex.el, advice()))
  }

  // Gym: the timing minigame is gone. In 3D you walk to four stations inside; this panel is only the flat-map fallback.
  const renderGym = (): HTMLElement => {
    const result = para('', 'result')
    const log = button('Do the four stations', 'primary', () => {
      const outcome = finishGym(8, 8)
      result.textContent = outcome.message
      finish(outcome.message, outcome.rankedUp)
      log.disabled = true
    })
    const walk = button('What the set counts', 'ghost', () => {
      result.textContent = walkGym().message
    })
    return frame('Gym', stack(para('Treadmill, bench, rack and mats. One logged set a day.'), log, walk, result))
  }

  const renderBoutique = (): HTMLElement => {
    const save = getSave()
    const wrap = stack(para('Everyday clothes are free. Tap to try them on.', 'muted'))
    const tabs = document.createElement('div')
    tabs.className = 'boutique-tabs'
    const category = (label: string, hint: string, path: string, go: () => void) => {
      const key = button('', 'ghost', go)
      key.classList.add('shop-category')
      const art = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
      art.setAttribute('aria-hidden', 'true')
      art.setAttribute('viewBox', '0 0 32 32')
      const icon = document.createElementNS(art.namespaceURI, 'path')
      icon.setAttribute('d', path)
      art.append(icon)
      const copy = document.createElement('span'), sub = document.createElement('small')
      sub.textContent = hint
      copy.append(label, sub)
      key.append(art, copy)
      return key
    }
    const liabilities = stack(
      category('Cars and planes', 'Visit the showroom', 'M4 23v-7l4-8h16l4 8v7H4ZM5 16h22M8 19h3m10 0h3M7 23v3m18-3v3', () => open('dealer')),
      category('Ships and cruises', 'Go to the harbour', 'M16 4v4M9 14V8h14v6M8 23l-5-7 13-5 13 5-5 7m-8-12v10M3 26q3 3 7 0t6 0 6 0 7 0', () => hooks.goSpot?.('cruise')),
      category('Houses', 'Explore homes', 'M3 15 16 4l13 11M6 13v14h7V17h6v10h7V13', () => open('homes')))
    const clothes = button('Clothes', 'ghost', () => select(false))
    const assets = button('Liabilities', 'ghost', () => select(true))
    function select(show: boolean) {
      wrap.hidden = show
      liabilities.hidden = !show
      clothes.setAttribute('aria-pressed', String(!show))
      assets.setAttribute('aria-pressed', String(show))
    }
    tabs.append(clothes, button('Gadgets', 'ghost', () => open('gadgets')), assets)
    select(showLiabilities)
    { // Live outfit preview: your own avatar on a light studio backdrop, after every change. Drag sideways to turn
      // it round. Drawn a frame after the panel paints (so the Boutique opens at once), straight into a canvas.
      if (hooks.portrait) {
        const stage = document.createElement('div'); stage.className = 'outfit-stage'
        const cv = document.createElement('canvas'); cv.className = 'outfit-preview'
        cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Your current outfit. Drag to turn.')
        const hint = document.createElement('span'); hint.className = 'outfit-hint'; hint.textContent = 'Drag to turn'
        stage.append(cv, hint); wrap.append(stage)
        let yaw = 0, queued = false, dragX: number | null = null
        const draw = () => { queued = false; if (cv.isConnected) hooks.portrait?.(yaw, cv) }
        const later = () => { if (queued) return; queued = true; requestAnimationFrame(() => window.setTimeout(draw, 0)) }
        later()
        // A new body or outfit swaps in its real model a moment later; draw again then, so the preview never
        // shows the placeholder body.
        window.addEventListener('gd-avatar-ready', () => window.setTimeout(later, 60), { once: true })
        window.setTimeout(later, 900)
        cv.addEventListener('pointerdown', (e) => { dragX = e.clientX; try { cv.setPointerCapture(e.pointerId) } catch { /* */ } stage.classList.add('turning') })
        cv.addEventListener('pointermove', (e) => { if (dragX === null) return; yaw += (e.clientX - dragX) * 0.014; dragX = e.clientX; later() })
        const end = () => { dragX = null; stage.classList.remove('turning') }
        cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end)
      }
    }
    const bodies = document.createElement('div')
    bodies.className = 'tabs'
    for (const body of BODIES) {
      const node = button(body.label, save.body === body.id ? 'primary' : 'ghost', () => {
        setBody(body.id)
        hooks.onBody()
        open('boutique')
      })
      bodies.append(node)
    }
    wrap.append(bodies, para(BODIES.find((body) => body.id === save.body)?.blurb ?? '', 'muted'))
    const tints = document.createElement('div')
    tints.className = 'tabs'
    for (const tint of [...TINTS, ...SEASON_TINTS]) {
      const node = button('', save.tint === tint.hex ? 'primary' : 'ghost', () => {
        setTint(tint.hex)
        // Colour wins so the change is visible: on a complete look it recolours the look's top; otherwise a worn top
        // comes off and the everyday top takes the colour.
        { const w = worn(); if (w.look) tintLook(w.look); else if (w.top) { const cur = PIECES.find((x) => x.id === w.top); if (cur) wear(cur) } }
        hooks.onBody()
        hooks.onStyle()
        open('boutique')
      })
      node.style.setProperty('background', `#${tint.hex.toString(16).padStart(6, '0')}`, 'important'); node.title = tint.label; node.setAttribute('aria-label', `Colour ${tint.label}`)
      tints.append(node)
    }
    tints.classList.add('swatches')
    wrap.append(para('Colour · recolours your top', 'kicker'), tints)
    // Wardrobe. Two clearly separate rails: FREE (the outfits the figures already wear, and the free pieces) and
    // PREMIUM (the Runway collection and jewellery, paid in in-game dollars). Buying wears it; tapping an owned
    // piece wears or removes it.
    const lady = save.body === 'zuri'
    newShootBatch()
    const mineOf = (pc: Piece) => !pc.for || pc.for === (lady ? 'lady' : 'gent')
    const isOn = (pc: Piece) => pc.slot === 'acc' ? worn().acc.includes(pc.id) : worn()[pc.slot] === pc.id
    const card = (pc: Piece, premium: boolean) => {
      const on = isOn(pc), mine = owns(pc.id)
      const node = button('', `ghost ward${on ? ' on' : ''}${premium ? ' lux' : ''}`, () => {
        if (!mine) { const r = buyWant(pc.label, pc.usd); if (!r.ok) { finish(r.message); return } own(pc.id) }
        wear(pc)
        saveLookSoon() // other players see the new outfit as this player's picture
        hooks.onBody()
        open('boutique')
      })
      const sw = document.createElement('i'); sw.innerHTML = garment(pc.kind ?? pc.slot, pc.label, `#${pc.hex.toString(16).padStart(6, '0')}`)
      const nm = document.createElement('b'); nm.textContent = pc.label
      const pr = document.createElement('small'); pr.textContent = on ? 'Wearing' : mine ? (pc.usd ? 'Owned' : '') : money(pc.usd)
      // Clothes are shown on the real figure that wears them (a studio photograph), not as an icon.
      // Jewellery is shown as the piece itself: a studio render of the watch, ring, necklace or earrings.
      const shot = pc.kind ? null : shotFor(pc, lady)
      if (pc.kind) {
        node.classList.add('photo', 'jewel')
        sw.replaceChildren(itemPic(`jw:${pc.id}`))
      } else if (shot) {
        node.classList.add('photo')
        const img = document.createElement('img'); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'
        const show = (url: string) => { img.src = url; sw.replaceChildren(img) }
        const have = lookShot(shot.key, shot.model, shot.look, shot.frame, (url) => { if (node.isConnected) show(url) }, shot.extras)
        if (have) show(have)
      }
      node.append(sw, nm); if (pr.textContent) node.append(pr)
      if (pc.note) node.title = pc.note
      return node
    }
    const rail = (title: string, list: Piece[], premium: boolean, into: HTMLElement) => {
      if (!list.length) return
      const grid = document.createElement('div'); grid.className = 'wardrobe'
      for (const pc of list) grid.append(card(pc, premium))
      into.append(para(title, 'kicker'), grid)
    }
    const all = PIECES.filter((x) => mineOf(x) && !x.pass)
    const by = (slot: Slot, paid: boolean) => all.filter((x) => x.slot === slot && !x.kind && (x.usd > 0) === paid)
    const passPieces = PIECES.filter((x) => mineOf(x) && x.pass)
    const free = document.createElement('section'); free.className = 'rail-free'
    const freeHead = document.createElement('div'); freeHead.className = 'rail-head'
    freeHead.append(Object.assign(document.createElement('b'), { textContent: 'Free wardrobe' }), Object.assign(document.createElement('small'), { textContent: 'Yours from day one. Nothing here costs anything.' }))
    free.append(freeHead)
    rail('Everyday looks', by('look', false), false, free)
    rail('Tops & dresses', by('top', false), false, free)
    rail('Trousers', by('bottom', false), false, free)
    rail('Shoes', by('shoes', false), false, free)
    const lux = document.createElement('section'); lux.className = 'rail-lux'
    const luxHead = document.createElement('div'); luxHead.className = 'rail-head'
    luxHead.append(Object.assign(document.createElement('b'), { textContent: 'Premium · Runway collection' }), Object.assign(document.createElement('small'), { textContent: 'Evening wear, tailoring and fine jewellery. Paid with your in-game balance.' }))
    lux.append(luxHead)
    // Featured today: two bundles (a runway look and a piece of jewellery) at 20% off, until midnight.
    const deals = featured(lady)
    if (deals.length) {
      const box = document.createElement('div'); box.className = 'feat'
      const fh = document.createElement('div'); fh.className = 'feat-head'
      fh.append(Object.assign(document.createElement('b'), { textContent: 'Featured today' }), Object.assign(document.createElement('small'), { textContent: `${Math.round(BUNDLE_OFF * 100)}% off as a bundle · ${endsIn()}` }))
      box.append(fh)
      for (const b of deals) {
        const row = document.createElement('div'); row.className = 'feat-card'
        const ph = document.createElement('i'); ph.className = 'feat-photo'
        const shot = shotFor(b.look, lady)
        if (shot) {
          const img = document.createElement('img'); img.alt = ''; img.decoding = 'async'
          const show = (url: string) => { img.src = url; ph.replaceChildren(img) }
          const have = lookShot(shot.key, shot.model, shot.look, shot.frame, (url) => { if (row.isConnected) show(url) }, shot.extras)
          if (have) show(have)
        }
        const info = document.createElement('div'); info.className = 'feat-info'
        const k = document.createElement('small'); k.textContent = b.title
        const t = document.createElement('strong'); t.textContent = b.look.label
        const j = document.createElement('span'); j.textContent = `+ ${b.jewel.label}`
        const pr = document.createElement('p'); pr.className = 'feat-price'
        const was = document.createElement('s'); was.textContent = money(b.full)
        const now = document.createElement('b'); now.textContent = money(b.price)
        pr.append(was, now)
        const buy = button(`Buy the bundle`, 'primary', () => {
          const r = buyWant(`${b.title}: ${b.look.label} + ${b.jewel.label}`, b.price)
          if (!r.ok) { finish(r.message); return }
          own(b.look.id); own(b.jewel.id)
          if (!isOn(b.look)) wear(b.look)
          if (!isOn(b.jewel)) wear(b.jewel)
          hooks.onBody()
          finish(`${b.look.label} and ${b.jewel.label} are yours. You saved ${money(b.full - b.price)}.`)
          open('boutique')
        })
        info.append(k, t, j, pr, buy)
        row.append(ph, info)
        box.append(row)
      }
      lux.append(box)
    }
    // Makeup kit: buy it once, then every shade is free to change (makeup.ts paints it onto your face).
    {
      const mk = document.createElement('div'); mk.className = 'mk'
      const mh = document.createElement('div'); mh.className = 'feat-head'
      mh.append(Object.assign(document.createElement('b'), { textContent: 'Makeup kit' }), Object.assign(document.createElement('small'), { textContent: kitOwned() ? 'Yours · tap a shade to wear it' : `Lipstick, blush, eyeshadow and liner · ${money(KIT_USD)} once` }))
      mk.append(mh)
      if (!kitOwned()) {
        mk.append(button(`Buy the kit · ${money(KIT_USD)}`, 'primary', () => { const r = buyKit(); finish(r.message); if (r.ok) { hooks.onStyle(); open('boutique') } }))
      } else {
        const now = makeup() ?? {}
        const shades = (title: string, list: Array<{ label: string; hex: number | null }>, key: 'lip' | 'blush' | 'shadow') => {
          const row = document.createElement('div'); row.className = 'tabs swatches mk-row'
          const paintRow = (cur: number | null | undefined) => { for (const b of row.querySelectorAll('button')) b.className = (b.dataset.hex === String(cur ?? 'none')) ? 'primary' : 'ghost' }
          for (const sh of list) {
            const b = button('', 'ghost', () => { setMakeup({ [key]: sh.hex }); paintRow(sh.hex); hooks.onStyle() })
            b.dataset.hex = String(sh.hex ?? 'none'); b.title = sh.label; b.setAttribute('aria-label', `${title} ${sh.label}`)
            // A product sample for each shade: lipstick bullet, blush compact, eyeshadow pan.
            const art = document.createElement('span'); art.className = 'mk-art'; art.innerHTML = sampleSvg(key, sh.hex)
            const cap = document.createElement('small'); cap.textContent = sh.label
            b.append(art, cap)
            row.append(b)
          }
          paintRow(now[key])
          mk.append(para(title, 'kicker'), row)
        }
        shades('Lipstick', LIPSTICK, 'lip'); shades('Blush', BLUSH_SHADES, 'blush'); shades('Eyeshadow', SHADOW, 'shadow')
        const liner = button('', now.liner ? 'primary mk-liner' : 'ghost mk-liner', () => { const on = !(makeup()?.liner); setMakeup({ liner: on }); lcap.textContent = on ? 'Liner on' : 'Liner off'; liner.className = on ? 'primary mk-liner' : 'ghost mk-liner'; hooks.onStyle() })
        const lart = document.createElement('span'); lart.className = 'mk-art'; lart.innerHTML = LINER_SVG
        const lcap = document.createElement('small'); lcap.textContent = now.liner ? 'Liner on' : 'Liner off'
        liner.append(lart, lcap)
        mk.append(para('Eyeliner', 'kicker'), liner)
      }
      lux.append(mk)
    }
    rail('Grind Pass exclusives', passPieces, true, lux)
    rail('Couture · hand-beaded', all.filter((x) => !!x.couture), true, lux)
    rail('Runway looks', by('look', true).filter((x) => !x.couture), true, lux)
    rail('Tailoring & dresses', by('top', true), true, lux)
    rail('Trousers', by('bottom', true), true, lux)
    rail('Shoes', by('shoes', true), true, lux)
    const jewel = (kind: string) => all.filter((x) => x.kind === kind)
    rail('Earrings', jewel('earrings'), true, lux)
    rail('Necklaces', jewel('necklace'), true, lux)
    rail('Rings', jewel('ring'), true, lux)
    rail('Watches', jewel('watch'), true, lux)
    rail('Accessories', all.filter((x) => x.slot === 'acc' && !x.kind), true, lux)
    wrap.append(free, lux)
    const mo = getMorph()
    const slider = (label: string, key: 'h' | 'b' | 'f', min: number, max: number) => {
      const row = document.createElement('label'); row.className = 'morph-row'
      const t = document.createElement('span'); t.textContent = label
      const r = document.createElement('input'); r.type = 'range'; r.min = String(min); r.max = String(max); r.step = '0.01'; r.value = String(mo[key])
      r.oninput = () => { setMorph({ [key]: Number(r.value) }); hooks.onStyle(); saveLookSoon() }
      row.append(t, r); return row
    }
    const looks = document.createElement('details'); looks.className = 'looks-more'
    const lsum = document.createElement('summary'); lsum.textContent = 'Body, face, hair & skin'; looks.append(lsum)
    const realAppend = wrap.append.bind(wrap)
    wrap.append(looks)
    const intoLooks = (...n: Array<Node | string>) => looks.append(...n)
    intoLooks(para('Body', 'kicker'), slider('Height', 'h', 0.92, 1.08), slider('Build', 'b', 0.9, 1.15))
    intoLooks(para('Face shape', 'kicker'), slider('Face', 'f', 0.88, 1.12))
    const hairs = document.createElement('div'); hairs.className = 'tabs'
    for (const hc of HAIRS) hairs.append(button(hc.label, mo.hair === hc.hex ? 'primary' : 'ghost', () => { setMorph({ hair: hc.hex }); hooks.onStyle(); saveLookSoon(); open('boutique') }))
    intoLooks(para('Hair', 'kicker'), hairs)
    const tones = document.createElement('div'); tones.className = 'tabs skin-tones'
    for (const st of SKIN_TONES) { const b = button('', mo.skin === st.hex ? 'primary' : 'ghost', () => { setMorph({ skin: st.hex }); hooks.onStyle(); saveLookSoon(); open('boutique') }); b.style.setProperty('background', `#${st.hex.toString(16).padStart(6, '0')}`, 'important'); b.title = st.label; b.setAttribute('aria-label', `Skin tone ${st.label}`); tones.append(b) }
    intoLooks(para('Skin tone', 'kicker'), tones)
    void realAppend
    wrap.append(para(`Starter chain · ${money(CHAIN_USD)}, a practice buy (the fine gold chain is under Necklaces). A want, not a need. Resells for ${money(RESELL_USD)}.`, 'muted'))
    if (save.luxury) {
      wrap.append(button('Resell the chain', 'ghost', () => {
        const result = sellChain()
        hooks.onStyle()
        finish(result.message)
        open('boutique')
      }))
    } else {
      wrap.append(button('Buy the chain', 'primary', () => {
        const result = buyChain()
        hooks.onStyle()
        finish(result.message)
        open('boutique')
      }))
    }
    if (NFT_COLLECTIONS_ENABLED) {
    wrap.append(para('Masks', 'kicker'))
    wrap.append(para('The collection names from the city list, worn as masks. Each mesh is a Grind District cut. It is not the licensed artwork.', 'muted'))
    const masks = document.createElement('div')
    masks.className = 'tabs'
    masks.append(button('Bare face', save.mask === 'none' ? 'primary' : 'ghost', () => {
      setMask('none')
      hooks.onStyle()
      open('boutique')
    }))
    for (const mask of MASKS) {
      masks.append(button(mask.label, save.mask === mask.id ? 'primary' : 'ghost', () => {
        setMask(mask.id)
        hooks.onStyle()
        open('boutique')
      }))
    }
    const worn = MASKS.find((mask) => mask.id === save.mask)
    wrap.append(masks, para(worn?.blurb ?? 'No mask. The face is yours.', 'muted'))
    wrap.append(para('Collection skins', 'kicker'))
    const slotRows = Object.entries(skinSlots()).map(([id, slot]) =>
      `${slot!.collection}: ${isLicensed(id as MaskId) ? 'licensed face live' : 'awaiting permission (original placeholder)'}`)
    wrap.append(para(slotRows.length ? slotRows.join(' · ') : 'Collection slots load with the city.', 'muted'))
    }
    // Swimwear: free, worn automatically in any pool and swapped back for your clothes when you climb out (main.ts).
    {
      let sw: { kind?: string; color?: number; color2?: number } = {}
      try { sw = JSON.parse(localStorage.getItem('gd.swimwear') ?? '{}') as typeof sw } catch { /* default */ }
      const kind = sw.kind === 'set' ? 'set' : 'suit'
      const color = typeof sw.color === 'number' ? sw.color : 0x1f6fb2
      const keep = (next: typeof sw) => { try { localStorage.setItem('gd.swimwear', JSON.stringify(next)) } catch { /* this visit only */ } toast('Swimwear saved. You change into it in any pool.'); open('boutique') }
      const cuts = document.createElement('div'); cuts.className = 'tabs'
      for (const [id, label] of [['suit', 'Full swimsuit'], ['set', 'Swim top and leggings']] as const) cuts.append(button(label, kind === id ? 'primary' : 'ghost', () => keep({ ...sw, kind: id, color })))
      const shades = document.createElement('div'); shades.className = 'tabs swatches'
      for (const [hex, name] of [[0x1f6fb2, 'Ocean'], [0xe0654f, 'Coral'], [0x16181c, 'Black'], [0x169b62, 'Emerald'], [0xf2c230, 'Sunshine'], [0xd9468f, 'Rose']] as const) {
        const b = button('', color === hex ? 'primary' : 'ghost', () => keep({ ...sw, kind, color: hex }))
        b.style.setProperty('background', `#${hex.toString(16).padStart(6, '0')}`, 'important'); b.title = name; b.setAttribute('aria-label', `Swimwear colour ${name}`)
        shades.append(b)
      }
      wrap.append(para('Swimwear · free', 'kicker'), cuts, shades, para('You change into it as soon as you get into a pool (at home, in the luxury homes and on the hotel roof) and back into your clothes when you climb out.', 'muted'))
    }
    return frame('Boutique', stack(tabs, wrap, liabilities))
  }

  const DRIVABLE_CARS: string[] = ['cityhatch', 'familysedan', 'saloon', 'tourer', 'evcoupe', 'sportsaloon', 'executive', 'supercar', 'hypercar']
  const shopItem = (v: (typeof VEHICLES)[number], panel: 'gadgets' | 'dealer'): HTMLElement[] => {
    const owned = (getSave().ownedVehicles ?? []).includes(v.id)
    if (panel === 'gadgets') {
      // A card per gadget: picture, name, what it does and its key(s) together, so nothing runs into the next item.
      const card = document.createElement('section'); card.className = 'gadget-card'
      const head = document.createElement('div'); head.className = 'gadget-head'
      const nm = document.createElement('b'); nm.textContent = v.label
      const tag = document.createElement('small'); tag.textContent = owned ? 'Yours' : money(v.price)
      head.append(nm, tag)
      const acts = document.createElement('div'); acts.className = 'gadget-acts'
      if (!owned) acts.append(button(`Buy · ${money(v.price)}`, 'ghost', () => { const outcome = buyVehicle(v.id); hooks.onStyle(); finish(outcome.message); open('gadgets') }))
      else if (WEARABLE.has(v.id)) {
        const on = wornGadgets().includes(v.id)
        acts.append(button(on ? `Take off the ${v.label.toLowerCase()}` : `Wear the ${v.label.toLowerCase()}`, on ? 'ghost' : 'primary', () => { setGadgetWorn(v.id, !on); hooks.onStyle(); finish(on ? `${v.label} off.` : `${v.label} on. You can see it on your character.`); open('gadgets') }))
      } else acts.append(button(`${v.label} · owned`, 'primary', () => finish(`The ${v.label.toLowerCase()} is already yours.`)))
      card.append(itemPic(v.id, v.label), head, para(v.blurb, 'muted'), acts)
      return [card]
    }
    return [itemPic(v.id, v.label), para(`${v.label} · ${v.blurb}`, 'muted'), button(owned ? `${v.label} · owned` : `Buy ${v.label} · ${money(v.price)}`, owned ? 'primary' : 'ghost', () => {
      const outcome = buyVehicle(v.id)
      hooks.onStyle()
      finish(outcome.message)
      open(panel)
    }), ...(panel === 'dealer' && DRIVABLE_CARS.includes(v.id) ? [button(owned ? `Drive the ${v.label.toLowerCase()}` : `Test drive · free`, 'ghost', () => {
      close()
      window.dispatchEvent(new CustomEvent('gd:ride', { detail: { kind: 'car', model: v.id, label: v.label, mode: 'free', temp: !owned } }))
    })] : [])]
  }
  const renderDealer = (): HTMLElement => {
    const wrap = stack(para('Cars, jets and air taxis. In-game cash only. Each one lands in Books under liabilities.', 'muted'))
    const cars = VEHICLES.filter((x) => x.kind === 'car'), starter = cars.filter((x) => x.price < 500)
    wrap.append(para('Starter cars', 'kicker'), para('Made for new players: a few days of job duties, Earn Path practice, daily check-ins and weekly challenges pays for one. Test drive it first, free. Once it is yours it waits outside your house.', 'muted'))
    for (const v of starter) wrap.append(...shopItem(v, 'dealer'))
    wrap.append(para('More cars', 'kicker'))
    for (const v of cars.filter((x) => !starter.includes(x))) wrap.append(...shopItem(v, 'dealer'))
    wrap.append(para('Jets and air taxis', 'kicker'))
    for (const v of VEHICLES.filter((x) => x.kind === 'jet' || x.kind === 'drone')) wrap.append(...shopItem(v, 'dealer'))
    return frame('Auto dealership', wrap)
  }
  const renderGadgets = (): HTMLElement => {
    const save = getSave()
    const wrap = stack(para('Shop with in-game cash. Photos and videos from your devices go to My Gallery.', 'muted'))
    // Your cameras: everything you own that can take a photo or a video, one tap each. All of it goes to My Gallery.
    {
      const own = (save.ownedVehicles ?? []) as string[]
      const kinds = new Set(VEHICLES.filter((v) => own.includes(v.id)).map((v) => v.kind))
      const cams = document.createElement('section'); cams.className = 'cam-keys'
      const h = document.createElement('h3'); h.textContent = 'Your cameras'; cams.append(h)
      const fire = (ev: string) => () => window.dispatchEvent(new Event(ev))
      const row = (title: string, sub: string, keys: Array<[string, string, string]>) => {
        const r = document.createElement('div'); r.className = 'cam-row'
        const t = document.createElement('div'); const b1 = document.createElement('b'); b1.textContent = title; const s1 = document.createElement('small'); s1.textContent = sub; t.append(b1, s1)
        const k = document.createElement('div'); k.className = 'cam-acts'
        for (const [label, cls, ev] of keys) k.append(button(label, cls, fire(ev)))
        r.append(t, k); cams.append(r)
      }
      if (own.includes('camglasses')) row('Grind Lens glasses', 'What you see, hands free: photos and video.', [['Put them on', 'primary', 'gd:glasscam']])
      if (save.drone !== 'none') row('Drone camera', 'Fly it over the city for aerial photos and video.', [['Fly the drone', 'primary', 'gd:dronecam']])
      if (kinds.has('phone')) row('Phone camera', 'A selfie with the street behind you, or a photo of the view.', [['Selfie', 'primary', 'gd:selfie'], ['Photo', 'ghost', 'gd:photo']])
      if (kinds.has('laptop')) row('Computer', 'Record your screen: a clip of everything you do, with the city sound.', [['Record a clip', 'primary', 'gd:skit']])
      if (cams.childElementCount === 1) cams.append(para('Buy a phone, a computer, the camera glasses or a drone below, and their cameras show up here.', 'muted'))
      else cams.append(para('Photos and videos are saved to My Gallery (the picture key beside the menu), ready to post.', 'muted'))
      wrap.append(cams)
    }
    // Drones: one card each, so Equip and Pocket always sit with the drone they belong to.
    wrap.append(para('Drones', 'kicker'))
    for (const drone of DRONES) {
      const owned = save.ownedDrones.includes(drone.id)
      const equipped = save.drone === drone.id
      const card = document.createElement('section'); card.className = `gadget-card${equipped ? ' on' : ''}`
      const head = document.createElement('div'); head.className = 'gadget-head'
      const nm = document.createElement('b'); nm.textContent = drone.label
      const tag = document.createElement('small'); tag.textContent = equipped ? 'Flying beside you' : owned ? 'Yours · in your pocket' : money(drone.price)
      head.append(nm, tag)
      const acts = document.createElement('div'); acts.className = 'gadget-acts'
      if (!owned) acts.append(button(`Buy ${drone.label} · ${money(drone.price)}`, 'ghost', () => { const outcome = buyDrone(drone.id); hooks.onStyle(); finish(outcome.message); open('gadgets') }))
      else if (!equipped) acts.append(button(`Equip ${drone.label}`, 'primary', () => { const outcome = buyDrone(drone.id); hooks.onStyle(); finish(outcome.message); open('gadgets') }))
      else acts.append(button(`Pocket ${drone.label}`, 'ghost', () => { hooks.onStyle(); finish(pocketDrone().message); open('gadgets') }))
      card.append(itemPic(drone.id, drone.label), head, para(drone.blurb, 'muted'), acts)
      wrap.append(card)
    }
    wrap.append(para('Phones, computers and accessories', 'kicker'))
    for (const v of VEHICLES.filter((x) => x.kind === 'phone' || x.kind === 'laptop' || x.kind === 'accessory')) wrap.append(...shopItem(v, 'gadgets'))
    wrap.append(advice())
    return frame('Gadgets', wrap)
  }

  const renderSettings = (): HTMLElement => {
    const save = getSave()
    const nameError = para('', 'result')
    const display = document.createElement('input')
    display.type = 'text'
    display.maxLength = 24
    display.value = save.name
    display.autocomplete = 'name'
    display.addEventListener('change', () => {
      const outcome = setName(display.value)
      if (!outcome.ok) {
        nameError.textContent = outcome.error
        return
      }
      nameError.textContent = ''
      hooks.onStyle()
    })
    const handle = document.createElement('input')
    handle.type = 'text'
    handle.maxLength = 20
    handle.value = save.username
    handle.readOnly = true // bound to the Privy account; guests get one when they sign in
    handle.title = 'Your username is tied to your account'
    handle.autocomplete = 'username'
    handle.spellcheck = false
    handle.addEventListener('change', () => {
      const outcome = setUsername(handle.value)
      if (!outcome.ok) {
        nameError.textContent = outcome.error
        return
      }
      nameError.textContent = ''
      hooks.onStyle()
    })
    const nameLabel = document.createElement('label')
    nameLabel.className = 'field'
    nameLabel.append(para('Name', 'kicker'), display)
    const userLabel = document.createElement('label')
    userLabel.className = 'field'
    userLabel.append(para('Username', 'kicker'), handle)
    // Which login this account uses (owner, 3 Dec): read from the sign-in service, shown only, never changed here.
    const how = para(isAccountBound() ? 'Checking…' : 'Not signed in: progress is kept on this device only.', 'muted signed-with')
    if (isAccountBound()) void import('./login.ts').then((m) => m.signedInWith()).then((list) => { how.textContent = list.length ? list.join('  ·  ') : 'Signed in (details unavailable right now).' }).catch(() => { how.textContent = 'Signed in.' })
    userLabel.append(para('Signed in with', 'kicker'), how)
    const times = document.createElement('div')
    times.className = 'tabs'
    // GN night, Dusk and GM day stay where you put them. Auto lets the day run through all three.
    const held = (() => { try { return localStorage.getItem('gd.clock') !== 'auto' } catch { return true } })()
    const clock = (mode: 'hold' | 'auto') => { try { localStorage.setItem('gd.clock', mode) } catch { /* private mode */ } }
    for (const time of ['night', 'dusk', 'day'] as const) {
      const label = time === 'night' ? 'GN night' : time === 'dusk' ? 'Dusk' : 'GM day'
      times.append(button(label, held && save.timeOfDay === time ? 'primary' : 'ghost', () => {
        clock('hold')
        setTime(time)
        hooks.onLook()
        open('settings')
      }))
    }
    times.append(button('Auto', held ? 'ghost' : 'primary', () => { clock('auto'); hooks.onLook(); open('settings') }))
    // Panel theme: Dark (default) or Light. Separate from GM day / Dusk / GN night, which light the city.
    const theme = document.createElement('div')
    theme.className = 'tabs'
    const light = document.documentElement.dataset.ui === 'light'
    for (const [label, on] of [['Dark', false], ['Light', true]] as const) {
      theme.append(button(label, on === light ? 'primary' : 'ghost', () => {
        if (on) document.documentElement.dataset.ui = 'light'; else delete document.documentElement.dataset.ui
        try { localStorage.setItem('gd.ui', on ? 'light' : 'dark') } catch { /* session only */ }
        open('settings')
      }))
    }
    const graphics = document.createElement('div')
    graphics.className = 'tabs'
    for (const level of ['low', 'medium', 'high'] as const) {
      graphics.append(button(level, save.graphics === level ? 'primary' : 'ghost', () => {
        setGraphics(level)
        hooks.onGraphics()
        open('settings')
      }))
    }
    // Performance, on every device (deviceTier.ts): Auto picks from the hardware and steps down if frames run slow;
    // Light is the smoothest; Full keeps every detail the Graphics setting asks for. Kept on this device only.
    const liteRow = document.createElement('div')
    liteRow.className = 'tabs'
    for (const [pref, label] of [['auto', 'Auto'], ['on', 'Light\u2060'], ['off', 'Full']] as const) { // \u2060: not the theme's Light (a colour)
      liteRow.append(button(label, litePref() === pref ? 'primary' : 'ghost', () => {
        setLitePref(pref)
        try { if (pref === 'auto') localStorage.removeItem('gd.lite.auto') } catch { /* private mode */ }
        setLiteNow(pref === 'on' ? true : pref === 'off' ? false : guessLowEnd())
        hooks.onGraphics()
        open('settings')
      }))
    }
    const maps = document.createElement('div')
    maps.className = 'tabs'
    for (const size of ['compact', 'large'] as const) {
      maps.append(button(size, save.mapSize === size ? 'primary' : 'ghost', () => {
        setMapSize(size)
        hooks.onPrefs()
        open('settings')
      }))
    }
    const comfort = document.createElement('div')
    comfort.className = 'tabs'
    comfort.append(button(save.hints ? 'Hints on' : 'Hints off', save.hints ? 'primary' : 'ghost', () => {
      setHints(!getSave().hints)
      hooks.onPrefs()
      open('settings')
    }))
    comfort.append(button(save.reduceMotion ? 'Motion reduced' : 'Motion full', save.reduceMotion ? 'primary' : 'ghost', () => {
      setReduceMotion(!getSave().reduceMotion)
      hooks.onPrefs()
      open('settings')
    }))
    const reset = button('Reset game progress…', 'danger', () => {
      confirmDanger({
        title: 'Reset game progress?',
        lines: [
          'This erases your in-game balance, reputation and rank progress, courses, trades, inventory, and activity history — including the cloud copy — and syncs $0.00 to your account.',
          'It does not sign you out. Your username, email or sign-in, and avatar stay. The $1,000 starting bonus is not paid again.',
          'This is separate from Delete my account.',
        ],
        word: 'RESET',
        confirmLabel: 'Yes, reset',
        onConfirm: () => {
          resetProgress()
          void import('./login.ts').then((l) => l.syncProgress().catch(() => {}))
          hooks.onBody(); hooks.onStyle(); hooks.onLook(); hooks.onGraphics()
          hooks.onRank(rankFor(getSave().xp).label)
          close()
          toast('Progress erased. Account kept. Balance is $0.00.')
        },
      })
    })
    const notifyRow = document.createElement('div')
    notifyRow.className = 'tabs'
    const schedule = document.createElement('div')
    schedule.className = 'tabs'
    schedule.style.flexWrap = 'wrap'
    notifyRow.append(button(notificationsOn() ? 'Notifications on' : 'Notifications off', notificationsOn() ? 'primary' : 'ghost', () => {
      setNotifications(!notificationsOn())
      open('settings')
    }))
    // Alerts outside the game: push to this phone or computer, and email for Google / email sign-ins.
    void import('./messages.ts').then((m) => {
      const phone = button(m.pushOn() ? 'Phone alerts on' : 'Phone alerts off', m.pushOn() ? 'primary' : 'ghost', () => {
        phone.disabled = true
        void m.setPush(!m.pushOn()).then((line) => { toast(line); open('settings') })
      })
      const mail = button('Email alerts…', 'ghost', () => {
        mail.disabled = true
        void m.emailAlerts(mail.dataset.on !== '1').then((st) => { if (!st) { toast('Sign in with Google or email to get email alerts.'); mail.disabled = false; return } toast(st.on ? 'Email alerts are on for new messages.' : 'Email alerts are off.'); open('settings') })
      })
      notifyRow.append(phone, mail)
      void Promise.all([m.emailAlerts(), m.gameAlerts()]).then(([st, prefs]) => {
        if (!st) { mail.textContent = 'Email alerts (sign in)'; return }
        mail.dataset.on = st.on ? '1' : ''
        mail.textContent = st.on ? 'Email alerts on' : 'Email alerts off'
        if (st.on) { mail.classList.remove('ghost'); mail.classList.add('primary') }
        if (!prefs) return
        const toggle = (key: 'updates' | 'twice', title: string) => {
          const active = prefs[key]
          const control = button(title + (active ? ' on' : ' off'), active ? 'primary' : 'ghost', async () => {
            control.disabled = true
            const saved = await m.gameAlerts({ key, on: !active })
            if (!saved || saved[key] === active) { toast('Could not save alerts. Try again.'); control.disabled = false; return }
            open('settings')
          })
          control.setAttribute('aria-pressed', String(active))
          schedule.append(control)
        }
        if (st.ready && st.on) toggle('updates', 'Game emails')
        toggle('twice', 'Twice daily')
        schedule.append(para('Reminders run around 08:40 and 16:40 UTC. Turn on phone alerts or game emails to receive them. ' +
          (st.ready && st.on ? 'Game emails include the latest release when you subscribe.' : st.ready ? 'Enable email alerts to choose game emails.' : 'Email delivery is currently unavailable.'), 'muted'))
      })
    })
    const support = document.createElement('a')
    support.href = 'https://t.me/flowerflowchat'
    support.target = '_blank'
    support.rel = 'noopener noreferrer'
    support.className = 'help-link'
    support.textContent = 'Suggestions & feedback'
    // Backing the game on NEAR Hunt (the NEAR hackathon's community board): an upvote is signed with a NEAR
    // mainnet account on their site. A plain link; nothing about the player is sent.
    const hunt = document.createElement('a')
    hunt.href = 'https://nearhunt.xyz/p/c1c7b574-850a-4f47-9af9-22a49339df07'
    hunt.target = '_blank'
    hunt.rel = 'noopener noreferrer'
    hunt.className = 'help-link hunt-link'
    hunt.textContent = 'Upvote Grind District on NEAR Hunt'
    const soundRow = document.createElement('div')
    soundRow.className = 'tabs'
    const slider = (value: number, label: string, set: (v: number) => void) => { const r = document.createElement('input'); r.type = 'range'; r.min = '0'; r.max = '100'; r.value = String(value); r.setAttribute('aria-label', label); r.oninput = () => set(Number(r.value)); return r }
    void import('./music.ts').then((m) => import('./ambient-audio.ts').then((a) => import('./speech.ts').then((v) => {
      soundRow.append(
        button(v.voicesOn() ? 'Voices on' : 'Voices off', v.voicesOn() ? 'primary' : 'ghost', () => { v.setVoices(!v.voicesOn()); if (v.voicesOn()) v.speak('Voices are on.', { gender: 'f', seed: 3 }); open('settings') }),
        button('Tour with Zahra', 'ghost', () => { close(); window.dispatchEvent(new Event('gd:tour')) }),
        button(m.musicOn() ? 'Music on' : 'Music off', m.musicOn() ? 'primary' : 'ghost', () => { void m.setMusic(!m.musicOn()).then((ok) => { if (!ok) toast('This browser blocked the music. Tap again.'); open('settings') }) }),
        slider(m.musicVolume(), 'Music volume', m.setMusicVolume),
        button(a.ambientState().wanted ? 'City sound on' : 'City sound off', a.ambientState().wanted ? 'primary' : 'ghost', () => { void a.setAmbientEnabled(!a.ambientState().wanted).then(() => open('settings')) }),
        slider(a.ambientState().volume, 'City sound volume', a.setAmbientVolume),
      )
    })))
    const voiceBox = document.createElement('div')
    void import('./voiceSettings.ts').then((m) => voiceBox.replaceChildren(m.voicePanel((t) => toast(t))))
    const signedIn = !!(localStorage.getItem('gd.privy.userId') || localStorage.getItem('gd.privy.username') || localStorage.getItem('gd.near.account'))
    const accountRow = document.createElement('div')
    accountRow.className = 'tabs'
    if (signedIn) {
      accountRow.append(button('Sign out', 'ghost', () => { void import('./login.ts').then((l) => l.signOut()) }))
      accountRow.append(button('Remove / change email…', 'ghost', () => { void import('./login.ts').then((l) => l.openEmailAccountActions()) }))
      accountRow.append(button('Delete my account / data…', 'danger', () => {
        confirmDanger({
          title: 'Delete your Grind District account?',
          lines: [
            'This permanently removes your username, cloud progress, wallet records and public profile, and deletes sign-in for this app.',
            'Reset game progress only clears the game. This deletes the account. This cannot be undone.',
          ],
          word: 'DELETE',
          confirmLabel: 'Yes, delete',
          onConfirm: () => {
            void import('./login.ts').then(async (l) => {
              const ok = await l.deleteAccount()
              if (!ok) { toast('Could not delete. Sign in again and retry.'); return }
              toast('Account and data deleted.')
            })
          },
        })
      }))
    } else {
      accountRow.append(button('Sign in', 'ghost', () => { close(); void import('./login.ts').then((l) => l.openLogin()) }))
    }
    const settingsCard = (body: HTMLElement) => { const c = frame('Settings', body); c.classList.add('glass-sheet', 'settings-glass'); return c }
    return settingsCard(stack(
      nameLabel,
      userLabel,
      nameError,
      para('GN time', 'kicker'),
      para('Choose your GN time. The city stays open in all three.', 'muted'),
      times,
      para('Language', 'kicker'),
      languagePicker(),
      para('Theme', 'kicker'),
      para('Dark or light panels, menu and buttons. The city keeps its own time of day.', 'muted'),
      theme,
      para('Graphics', 'kicker'),
      graphics,
      para(({
        low: 'Low: fastest. Plain resolution, 3 street lights, no shadows or effects. Best for mid-range phones.',
        medium: 'Medium: sharper, 4 street lights, soft effects. Shadows on computers.',
        high: 'High: sharpest, every street light and glow, full shadows on computers.',
      } as const)[save.graphics], 'muted'),
      para('Performance', 'kicker'),
      liteRow,
      para(({
        auto: liteOn()
          ? 'Auto chose Light for this device: the city draws at 1x with one street light, fewer far-away people and cars, and no wind in the trees, so it stays smooth.'
          : 'Auto: full detail for this device. If frames run slow it holds a steady pace, then lowers Graphics a step, then switches to Light.',
        on: 'Light: smoothest on any phone or computer. The city draws at 1x with one street light, fewer far-away people and cars, and no wind in the trees.',
        off: 'Full: every detail your Graphics setting allows. Sharpness still eases off a little while frames run long, so the city does not freeze.',
      } as const)[litePref()] + ' Edge smoothing changes after a reload.', 'muted'),
      para('Driving keys', 'kicker'),
      driveAlphaRow(),
      para('How see-through the gas, brake, horn and stick are while you drive, so they cover less of the road.', 'muted'),
      para('Map', 'kicker'),
      maps,
      para('Comfort', 'kicker'),
      comfort,
      para('Sound', 'kicker'),
      soundRow,
      para('Music starts with your first tap and city sound plays in the streets. Turn either off here.', 'muted'),
      para('Voice chat', 'kicker'),
      voiceBox,
      para('Keyboard', 'kicker'),
      para('WASD or arrows walk. Shift runs. Drag looks. Scroll zooms. E enters. Q and R turn your body. V switches first and third person in homes and places. M opens the map, H goes home, Enter chats, Esc closes this. On a phone, the camera key at the top right has the same moves.', 'muted'),
      para('Notifications', 'kicker'),
      notifyRow, schedule,
      para('Account', 'kicker'),
      accountRow,
      para('Sign-in stays until you sign out or delete the account. Reset only clears game progress.', 'muted'),
      reset,
      para('Grind is in-game currency only. Nothing on-chain moves here.', 'muted'),
      para('Support', 'kicker'),
      support,
      ...(NEAR_ENABLED ? [hunt, para('NEAR Hunt is the NEAR hackathon\'s community board. Upvotes and comments need a NEAR mainnet account.', 'muted')] : []),
      button('About this city', 'ghost', () => open('about')),
    ))
  }

  const renderSimple = (title: string, nodes: HTMLElement[]): HTMLElement => frame(title, stack(...nodes))

  const travelPicker = () => {
    const by = (() => { try { return localStorage.getItem('gd.travelBy') ?? 'quick' } catch { return 'quick' } })()
    const travelRow = document.createElement('div'); travelRow.className = 'tabs travel-by'
    for (const [id, label, price] of [['quick', 'Quick', 'Free'], ['cab', 'Cab', '$4'], ['premium', 'Premium', '$9']] as const) {
      const option = button(label, by === id ? 'primary' : 'ghost', () => {
        try { localStorage.setItem('gd.travelBy', id) } catch { /* private mode */ }
        open('city')
      })
      option.dataset.ride = id
      option.setAttribute('aria-pressed', String(by === id))
      const fare = document.createElement('small')
      fare.textContent = price
      option.append(fare)
      travelRow.append(option)
    }
    const travelNote = para(by === 'quick' ? 'Nearby trips are instant. Walk or ride farther.' : 'Choose a destination for pickup at the kerb.', 'muted travel-tip')
    return [travelRow, travelNote]
  }
  const renderHouse = (): HTMLElement => {
    const home = HOUSES.find((item) => item.id === houseId) ?? HOUSES[0]
    if (!home) return renderSimple('House', [para('That door did not open.')])
    const visit = (line: string) => {
      const outcome = markHouseVisit(home.id)
      finish(outcome.already ? 'You already stopped here.' : `${line} Reputation +2.`)
      open('house', { house: home.id })
    }
    switch (home.id) {
      case 'yours': {
        const claimed = getSave().houseClaimed
        return renderSimple('Your house', [
          para('Front room, a desk, and a closet. Messaging and voice are later.'),
          para(claimed ? 'The key is yours. The notes house, the set house, the grove house, and a vacant room are on this row.' : 'The room is empty until you claim it.'),
          button(claimed ? 'The room is yours' : 'Claim the room', 'primary', () => {
            const outcome = claimHouse()
            finish(outcome.message)
            open('house', { house: 'yours' })
          }),
          button('Desk · profile', 'ghost', () => open('profile')),
          button('Closet · boutique', 'ghost', () => open('boutique')),
          button('Lamp · GN night', 'ghost', () => {
            setTime('night')
            hooks.onLook()
          }),
          button('Window · day', 'ghost', () => {
            setTime('day')
            hooks.onLook()
          }),
        ])
      }
      case 'adaeze':
        return renderSimple('Notes house', [
          para('Notes from the hall, on paper. Spot means you hold the asset. The spread is a cost you pay before the idea can be right.'),
          para('The notes will not tell you the next mark.'),
          button('Sit with the notes', 'primary', () => visit('You sat with the notes.')),
        ])
      case 'malik':
        return renderSimple('Set house', [
          para('A home gym. Log one workout set a day to keep your streak.'),
          para('A second set the same day does not stack the streak.'),
          button('Stay for the set', 'primary', () => visit('You stayed for the set.')),
        ])
      case 'nia':
        return renderSimple('Grove house', [
          para('Seedlings line the windows. The owner explains how climate pledges work: back a project and it is logged on your profile.'),
          button('Hear it out', 'primary', () => visit('You heard the grove house.')),
        ])
      case 'vacant':
        return renderSimple('Vacant house', [
          para('An empty, furnished house. Nobody lives here yet.'),
          button('Look through', 'primary', () => visit('You looked through the vacant house.')),
        ])
      default: {
        const neverHouse: never = home.id
        return neverHouse
      }
    }
  }

  const render = (panel: PanelId): HTMLElement => {
    switch (panel) {
      case 'hospital':
      case 'grocer':
      case 'pharmacy':
      case 'bakery':
      case 'laundromat':
      case 'salon':
      case 'therapy':
      case 'clinic':
      case 'sweets':
        return renderSimple(PLACES[panel].title, placeNodes(panel, { para, button, finish: (m) => finish(m), reopen: () => open(panel) }))
      case 'kiosk': {
        // Order at the counter (in-game dollars, a small needs lift) or take a free stool.
        const k = PLACES.kiosk
        const nodes: HTMLElement[] = [para(k.intro)]
        k.items.forEach((it, i) => {
          nodes.push(button(`${it.label} · $${it.usd}`, 'primary', () => {
            const r = buyAt('kiosk', i)
            if (!r.ok) { finish(r.message); return }
            close()
            hooks.kioskServed?.(it.label)
            finish(`Barista: "One ${it.label.toLowerCase()}, here you go." ${r.message}`)
          }))
          nodes.push(para(it.note, 'muted'))
        })
        const free = hooks.kioskStools?.() ?? 0
        if (free > 0) nodes.push(button(`Take a stool (${free} free)`, 'ghost', () => { close(); hooks.kioskSit?.() }))
        else nodes.push(para('All three stools are taken. Stand at the counter, or try again in a minute.', 'muted'))
        return renderSimple(k.title, nodes)
      }
      case 'wellness':
        return renderSimple('Wellness house', wellnessNodes({ para, button, go: (p) => open(p) }))
      case 'homes':
        return renderSimple('Grind Realty', [...homesNodes({ para, button, finish: (m) => finish(m), reopen: () => open('homes') })])
      case 'market':
        return renderSimple('Market hall', marketNodes({ para, button, finish: (m) => finish(m), reopen: () => open('market') }))
      case 'society':
        return renderSimple('Etiquette House', [...masterclassNodes({ para, button, finish: (m) => finish(m) }), ...societyNodes({ para, button, finish: (m) => finish(m) })])
      case 'race':
        return renderSimple('Raceway', raceNodes({ para, button, finish: (m) => finish(m) }))
      case 'cards':
        return renderSimple("Collectors' Gallery", cardNodes({ para, button, finish: (m) => finish(m), reopen: () => open('cards') }))
      case 'casino':
        return renderSimple('The Velvet Room', casinoNodes({ para, button, learn: () => open('learn'), trade: () => open('trade') }))
      case 'club':
        return renderSimple("Stockholders' Club", clubNodes({ para, button, trade: () => open('trade') }))
      case 'intro': {
        // Zahra welcomes the player herself: her face, her words in a bubble, read aloud in her voice (owner, 3 Dec).
        const line = WELCOME_LINE
        const who = document.createElement('div'); who.className = 'intro-zahra'
        const face = document.createElement('span'); face.className = 'iz-face'; face.setAttribute('aria-hidden', 'true')
        const wave = document.createElement('i'); wave.className = 'iz-wave'; face.append(wave)
        const bubble = document.createElement('div'); bubble.className = 'iz-bubble'
        const name = document.createElement('b'); name.textContent = 'Zahra · your guide'
        const said = document.createElement('p'); said.textContent = line
        bubble.append(name, said); who.append(face, bubble)
        const onVoice = (e: Event) => {
          if (!who.isConnected) { window.removeEventListener('gd:voice', onVoice); return }
          const d = (e as CustomEvent<{ who: string; on: boolean }>).detail
          if (d?.who === 'zahra') who.classList.toggle('talking', d.on)
        }
        window.addEventListener('gd:voice', onVoice)
        window.setTimeout(() => { if (who.isConnected) speak(line, ZAHRA) }, 450)
        const welcome = renderSimple('Welcome to Grind District', [who, button("Let's go", 'primary', close)])
        welcome.classList.add('welcome-card')
        return welcome
      }
      case 'profile': {
        let cvFirst = false
        try { cvFirst = !localStorage.getItem('gd.cvSeen'); if (Object.values(getSave().skills).some((k) => k?.passed)) localStorage.setItem('gd.cvSeen', '1') } catch { /* private mode */ }
        return renderProfile(cvFirst)
      }
      case 'learn':
        return renderLearn()
      case 'trade':
        return renderTrade('unit')
      case 'trench':
        return renderTrade('meme')
      case 'boutique':
        return renderBoutique()
      case 'gadgets':
        return renderGadgets()
      case 'dealer':
        return renderDealer()
      case 'gym':
        return renderGym()
      case 'church':
        return renderSimple('Church', [
          para('Rest is part of the grind. Leave the chart outside.'),
          para('One visit a day. Reputation moves. The ladder moves only by the rep, not by a donation.'),
          button('Step inside', 'primary', () => {
            const outcome = attendChurch()
            finish(outcome.message, outcome.rankedUp)
            open('church')
          }),
        ])
      case 'prayer':
        return renderSimple('Masjid', [
          ...prayerNodes({ para, button }, { rerender: () => open('prayer'), toast }),
          para('Sit a while: quiet focus for the next course you pass.', 'muted'),
          button('Sit', 'primary', () => {
            const outcome = sitPrayer()
            finish(outcome.message, outcome.rankedUp)
            open('prayer')
          }),
        ])
      case 'prayertimes':
        return renderSimple('Prayer times', [
          ...prayerNodes({ para, button }, { rerender: () => open('prayertimes'), toast }),
          button('Walk to the Grand Masjid', 'ghost', () => { close(); hooks.travel?.('Masjid', true) }),
        ])
      case 'cafe': {
        // The café: today's market talk in plain words (each line says what it means for you), the daily read,
        // and a small menu that looks after energy and hunger.
        const read = getSave().dailies.cafe
        const card = (head: string, sub: string, cls: string) => { const d = document.createElement('div'); d.className = cls; const b = document.createElement('strong'); b.textContent = head; const m = document.createElement('small'); m.textContent = sub; d.append(b, m); return d }
        const boardNodes = [
          para(`Today’s board · ${seasonLabel(seasonAt()).toLowerCase()} market`, 'kicker'),
          ...cafeBoard(seasonAt(), getSave().dailies.day).map(([h, m]) => card(h, m, 'cafe-news')),
          button(read ? 'Read today ✓' : 'I’ve read today’s board', read ? 'ghost' : 'primary', () => {
            const outcome = readCafe()
            finish(outcome.message, outcome.rankedUp)
            open('cafe')
          }),
        ]
        const menuNodes = [
          para('Menu', 'kicker'),
          ...PLACES.cafe.items.map((it, i) => {
            // A picture, the name and what it is, the price and a Buy button; the picture is drawn once and kept.
            const row = document.createElement('div'); row.className = 'dish-row'
            const pic = document.createElement('span'); pic.className = 'dish-pic'
            const text = document.createElement('div'); text.className = 'dish-text'
            const name = document.createElement('b'); name.textContent = it.label
            const note = document.createElement('small'); note.textContent = it.note ?? ''
            text.append(name, note)
            const buy = button(`$${it.usd.toFixed(2)}`, 'primary dish-buy', () => { finish(buyAt('cafe', i).message); open('cafe') })
            buy.setAttribute('aria-label', `Buy ${it.label} for $${it.usd.toFixed(2)}`)
            row.append(pic, text, buy)
            void import('./menuArt.ts').then((m) => { const id = m.DISH_FOR_LABEL[it.label]; if (id) pic.append(m.dishIcon(id, 64)) })
            return row
          }),
          button('Glass of water · free', 'ghost', () => {
            finish(orderWater().message)
            open('cafe')
          }),
        ]
        return renderSimple(SHOW_GRANT_CAFE ? 'Grind Café ☕' : 'McGrind coffee bar ☕', [
          para(SHOW_GRANT_CAFE ? 'Coffee, a seat by the window, and today’s market talk. Learn to tell news from noise.' : 'Coffee, boba and a bite at the McGrind hatch, and today’s market talk. Learn to tell news from noise.'),
          ...(SHOW_GRANT_CAFE ? [...boardNodes, ...menuNodes] : [...menuNodes, ...boardNodes]),
          para('Market talk is not advice. Practice only.', 'muted'),
        ])
      }
      case 'house':
        return renderHouse()
      case 'city': {
        const m = hooks.satMap?.()
        const nodes = districtMapNodes(button, {
          city: m ? { url: m.url, limit: m.limit, pins: m.pins, me: m.me } : undefined,
          goFar: (p) => hooks.goFar?.(p.area, p.at, p.title),
          goPin: (pin) => pin.id ? hooks.goSpot?.(pin.id) : hooks.travel?.(pin.title, false),
        })
        const search = document.createElement('input')
        search.type = 'search'
        search.placeholder = 'Search places'
        search.setAttribute('aria-label', search.placeholder)
        const shortcuts = document.createElement('div')
        shortcuts.className = 'map-shortcuts'
        for (const name of ['Chain Gallery', 'McGrind', 'Carbon desk', 'Home']) {
          const pin = m?.pins.find(p => p.title === name)
          if (pin) shortcuts.append(button(name, 'ghost', () => pin.id ? hooks.goSpot?.(pin.id) : hooks.travel?.(name, false)))
        }
        shortcuts.append(button('Park', 'ghost', () => hooks.goFar?.('park')))
        const empty = para('No matching places.', 'muted')
        let results: HTMLElement[] | undefined
        const filterPlaces = () => {
          const query = search.value.trim().toLowerCase()
          if (query && !results) {
            results = placeRows()
            empty.after(...results)
          }
          const seen = new Set<string>()
          for (const row of results ?? []) {
            const text = row.textContent?.toLowerCase() ?? ''
            const name = text.split(' · ')[0]!
            row.hidden = !query || !text.includes(query) || seen.has(name)
            if (!row.hidden) seen.add(name)
          }
          empty.hidden = !query || seen.size > 0
          shortcuts.hidden = nodes[0]!.hidden = nodes[1]!.hidden = !!query
        }
        search.oninput = filterPlaces
        const submit = () => {
          filterPlaces()
          const rows = card.querySelectorAll<HTMLButtonElement>('.map-entry:not([hidden]) button')
          if (rows.length === 1) rows[0]!.click()
          else if (rows.length) rows[0]!.focus()
          else search.focus()
        }
        search.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); submit() } }
        const find = button('Search', 'ghost', submit)
        const tools = document.createElement('div')
        tools.className = 'map-search'
        tools.append(search, find)
        const entry = (text: string, tip: string, go: () => void) => { const row = document.createElement('div'); row.className = 'map-entry'; const name = button(text, 'ghost', go); name.title = tip; row.append(name); return row }
        // Which way from the plaza (north is -z, east is +x), in the guide's own words.
        const compass = (x: number, z: number) => Math.hypot(x, z) < 14 ? 'Center' : ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'][((Math.round(Math.atan2(x, -z) / (Math.PI / 4)) % 8) + 8) % 8]!
        const placeRows = () => [
          ...GUIDE.map((stop) => entry(`${stop.title} · ${stop.where}`, stop.text, () => hooks.travel?.(stop.title, false))),
          ...[...(m?.pins ?? []), ...(m?.more ?? [])].filter((pin) => pin.id).map((pin) => pin.id!.startsWith('metro-')
            ? entry(`${pin.title.replace('Metro · ', '')} · Metro stop, ${compass(pin.x, pin.z).toLowerCase()}`, pin.title, () => hooks.goSpot?.(pin.id!))
            : entry(`${pin.title} · ${compass(pin.x, pin.z)}`, pin.title, () => hooks.goSpot?.(pin.id!))),
          ...farPlaceRows(button, (p) => hooks.goFar?.(p.area, p.at, p.title)),
        ]
        const card = renderSimple('City map', [
          ...travelPicker(),
          tools, nodes[0]!, nodes[1]!, shortcuts, empty,
        ])
        card.classList.add('city-map-sheet')
        shortcuts.setAttribute('aria-label', 'Popular places')
        filterPlaces()
        return card
      }
      case 'diploma':
        return renderSimple('Graduation 🎓', diplomaNodes({ para, button }, () => { close(); window.dispatchEvent(new CustomEvent('gd:home', { detail: { op: 'enter', id: 'grad', viewing: true } })) }))
      case 'climate': {
        // The Carbon desk: what a carbon credit is, the three questions a good one answers, and a practice pledge
        // to one of three projects, each explained with the check to make.
        const pledged = getSave().dailies.climate
        const ABOUT: Record<string, [string, string]> = {
          mangrove: ['Mangrove forests on the coast lock carbon in their roots and mud, and shield the shore from storms.', 'Check: is the forest really protected, and who counts it?'],
          stoves: ['Cleaner cookstoves burn less wood and charcoal, so homes breathe cleaner air and fewer trees are cut.', 'Check: are the stoves used every day, or left in a cupboard?'],
          trees: ['Trees planted along the roads take in carbon as they grow and cool the street.', 'Check: will they still be standing in twenty years?'],
        }
        return renderSimple('Carbon desk', [
          para('Learn how carbon credits work, then make a practice pledge.', 'kicker'),
          para('A carbon credit is a certificate that says one tonne of carbon dioxide was kept out of the air, or taken out of it. Companies buy them to balance pollution they cannot cut yet.'),
          para('A good credit answers three questions: what was cut, who measured it, and would it have happened anyway without the money? A nice logo answers none of them.'),
          para(pledged ? 'You made today’s pledge. Come back tomorrow for another.' : `Pick a project. A practice pledge costs ${money(CLIMATE_USD)} of in-game cash, adds reputation and goes on your portfolio. It does not buy a real credit.`, 'muted'),
          ...PROJECTS.map((project) => {
            const d = document.createElement('div'); d.className = 'co2-card'
            const b = document.createElement('strong'); b.textContent = project.name
            const [what, check] = ABOUT[project.id] ?? ['', '']
            const m = document.createElement('small'); m.textContent = what
            const c = document.createElement('small'); c.className = 'co2-check'; c.textContent = check
            d.append(b, m, c, button(pledged ? 'Pledged today' : `Pledge ${money(CLIMATE_USD)}`, pledged ? 'ghost' : 'primary', () => {
              const outcome = pledge(project.name)
              finish(outcome.message, outcome.rankedUp)
              open('climate')
            }))
            return d
          }),
          advice(),
        ])
      }
      case 'bounty': {
        const area = document.createElement('textarea')
        area.maxLength = 180
        area.placeholder = 'What did you actually do? One honest sentence.'
        const result = para('', 'result')
        const done = !!getSave().dailies.bounty
        const lists = document.createElement('div'); lists.className = 'bb-lists'
        const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
        const card = (who: string, sub: string, text: string, cls = '') => { const c = el('div', '', `bb-post ${cls}`); const h = el('div', '', 'bb-who'); h.append(el('b', who), el('small', sub)); c.append(h, el('p', text, 'bb-text')); return c }
        const paint = () => {
          lists.replaceChildren()
          const mine = bounty.myPosts()
          lists.append(el('h4', `Your posts (${mine.length})`, 'bb-h'))
          if (!mine.length) lists.append(para('Nothing yet. Your posts show here, and players online see them too.', 'muted'))
          for (const p of mine.slice(0, 8)) {
            const c = card('You', bounty.ago(p.at), p.text, 'bb-mine')
            const keys = el('div', '', 'bb-keys')
            keys.append(button('Share', 'ghost', () => { void import('./share.ts').then((m) => m.shareOrCopy('My bounty in Grind District', `${p.text}\n\n${shareLink('/', 'invite', getSave().username)}`, 'bounty')).then((r) => toast(r === 'copied' ? 'Copied.' : r === 'shared' ? 'Shared.' : 'Could not share.')) }))
            keys.append(button('Hide', 'ghost', () => { bounty.hideMine(p.id); paint() }))
            c.append(keys); lists.append(c)
          }
          const city = bounty.cityPosts()
          lists.append(el('h4', `From players (${city.length})`, 'bb-h'))
          if (!city.length) lists.append(para('No player posts this week yet. When someone online posts, it shows up here straight away.', 'muted'))
          for (const p of city.slice(0, 12)) {
            const c = card(p.username ? `${p.name} · @${p.username}` : p.name, bounty.ago(p.at), p.text)
            const keys = el('div', '', 'bb-keys')
            const ch = button(bounty.cheered(p.id) ? 'Cheered 👏' : 'Cheer 👏', bounty.cheered(p.id) ? 'ghost' : 'primary', () => { bounty.cheer(p); ch.textContent = 'Cheered 👏'; ch.className = 'ghost'; toast(`You cheered ${p.name}'s bounty.`) })
            keys.append(ch)
            if (p.username) keys.append(button('Message', 'ghost', () => { close(); window.dispatchEvent(new CustomEvent('gd:follow', { detail: `dm:${p.username}` })) }))
            c.append(keys); lists.append(c)
          }
          lists.append(el('h4', 'From city residents', 'bb-h'))
          for (const r of bounty.residentPosts()) lists.append(card(`${r.name} · 🏙️ city resident`, 'today', r.text, 'bb-res'))
        }
        const stop = bounty.askCity(() => { if (lists.isConnected) paint(); else stop() })
        paint()
        return renderSimple('Influencer row · bounty board', [
          para(done ? 'You posted today. Come back tomorrow for another; read and cheer the others below.' : 'One post a day, at least twenty characters. It goes on your portfolio, pays practice funds, and players in the city see it.'),
          ...(done ? [] : [area, button('Post', 'primary', () => {
            const outcome = postBounty(area.value)
            result.textContent = outcome.message
            if (!outcome.already && getSave().dailies.bounty) { bounty.announceBounty(area.value); area.value = '' ; paint() }
            finish(outcome.message, outcome.rankedUp)
          })]),
          result,
          lists,
          advice(),
        ])
      }
      case 'conference':
        return renderSimple('Conference centre', [
          para('Upcoming Web3 events in the hall. Doors open two hours before each one; join to earn in-game cash and reputation.'),
          ...schedule().slice(0, 4).map((ev) => {
            const joined = getSave().eventsJoined.includes(ev.id)
            const row = stack(
              para(`${ev.label} · ${ev.kind} · ${ev.host}`, 'muted'),
              para(ev.title),
              button(joined ? 'Joined' : ev.open ? `Join event (+$${ev.xp})` : 'Doors not open yet', ev.open && !joined ? 'primary' : 'ghost', () => {
                const outcome = joinEvent(ev)
                finish(outcome.message, outcome.rankedUp)
                open('conference')
              }),
            )
            return row
          }),
          para('The house talk, any time:', 'muted'),
          para('The talk is short. Proof of work is a course, a bounty, a pledge. It is not a slogan and it is not a balance.'),
          para('Ninety seconds, then the street again. The hall does not take a fee.'),
          button(getSave().conference ? 'You already sat' : 'Stay for it', 'primary', () => {
            const outcome = hearTalk()
            finish(outcome.message, outcome.rankedUp)
            open('conference')
          }),
          button('Keep the note', 'ghost', () => {
            const outcome = noteTalk()
            finish(outcome.message)
            open('conference')
          }),
          para('The note is the last line: a course, a bounty, or a pledge. A balance is not the proof.', 'muted'),
          ...hostNodes({ para, button, finish: (m) => finish(m), reopen: () => open('conference') }),
        ])
      case 'robot': {
        // Unit 4's job: the city's labelled agent. It says who else is here (the public city stats, counts only).
        const online = para('Checking which agents are in the city…', 'muted')
        void fetch('/api/track?op=stats').then((r) => r.json()).then((st: { agentsOnline?: number; agentsRegistered?: number }) => {
          const n = Number(st.agentsOnline) || 0, reg = Number(st.agentsRegistered) || 0
          online.textContent = n > 0 ? `${n} AI agent${n === 1 ? ' is' : 's are'} in the city right now (${reg} registered). Each one wears a label like mine.` : `No other agents are in the city right now (${reg} registered). Builders can bring one in from the title screen: Agents.`
        }).catch(() => { online.textContent = 'Agents builders bring in wear a label like mine. The Agents page on the title screen shows how.' })
        return renderSimple('Unit 4', [
          para('I am Unit 4, the city’s labelled agent. I greet new arrivals and explain how agents work here.', 'kicker'),
          online,
          para('This is an agent. The label says so. Agents attach to robots, not to people.'),
          para('If a figure will not say it is an agent, treat it as a person. Do not hand it a signature because it hurried you.'),
          button('Read the label', 'primary', () => {
            const outcome = readRobot()
            finish(outcome.message, outcome.rankedUp)
            open('robot')
          }),
          button('Learn: AI agents', 'ghost', () => open('learn', { course: 'agents' })),
        ])
      }
      case 'settings':
        return renderSettings()
      case 'about':
        return renderSimple('About', [
          para('Grind District is a Web3 life sim: one shared city where you learn crypto safely, practise with in-game money, and build a CV you can share.'),
          para('Learn', 'kicker'),
          para('Zahra meets you at Campus and places you as a Normie or a Homie. Six worlds take you from what the internet is, through scams and wallet safety, blockchain basics, layers and real uses, to the earning map and your career. Every course you pass is filed to your CV with a certificate, and certificates can be minted on Base or NEAR.'),
          para('Practise', 'kicker'),
          para('The trading screen has Spot, Perps, Convert, P2P and a DeFi desk for the major coins, tokens and memecoins. Prices are live from the market; trades use in-game money and no real order is ever placed. Take a job in Careers, do its task each day, and rise from Curious to Mentor.'),
          para('Live', 'kicker'),
          para('Claim your home and use it: cook, shower, do the laundry, tend the garden, work at the desk, sleep. Dress at the Boutique, train at the gym, sit in the masjid or the church, read the daily board at McGrind, hear a talk at the conference centre, and meet other players. Search any player by username in Messages, add friends, party up, or talk to people standing near you.'),
          para('Money', 'kicker'),
          para('Everything in the city is priced in in-game dollars. You earn them by learning, working and checking in each day, and you can add to them with a top-up in USDC or ETH on Base. Your balance always shows how much was earned and how much was topped up.'),
          para('The city never asks for a seed phrase. Nothing here is financial, legal or investment advice. The city does not run on Solana.', 'muted'),
          para('Made by Zahra. grinddistrict.app', 'muted'),
          para('Grind District is made by ZU LABS LTD, a private company limited by shares, RC 10060779.', 'muted'),
        ])
      case 'tax':
        return renderSimple('Family request', [
          para(`A cousin asked for ${money(TAX_USD)} practice toward transport. Paying is reputation. Not paying has no penalty.`),
          para('Rank will not move because money moved.', 'muted'),
          button(`Pay ${money(TAX_USD)}`, 'primary', () => {
            const outcome = payTax()
            finish(outcome.message, outcome.rankedUp)
            if (outcome.ok) close()
          }),
          button('Not today', 'ghost', () => {
            finish(declineTax().message)
            close()
          }),
        ])
      case 'season':
        return renderSimple(`${seasonLabel(seasonAt())} season`, [
          para(seasonAt() === 'bull'
            ? `Bids are easier. Size still matters. ${SHOW_GRANT_CAFE ? 'The café' : 'McGrind'} is loud.`
            : 'Marks are heavy. The street is open. Your CV does not mark to market.'),
          para('Seasons flip every six minutes in this build, for everyone on the same clock.'),
          button('Read it at the café', 'primary', () => open('cafe')),
        ])
      case 'shared': {
        const p = sharedHold
        const body = stack()
        if (!p) body.append(para('That link did not include a profile.', 'muted'))
        else {
          const peer = peerHold
          if (peer?.shot) { const img = document.createElement('img'); img.className = 'peer-shot'; img.alt = `${p.n}, full body`; img.src = peer.shot; body.append(img) }
          if (peer) {
            const row = document.createElement('div'); row.className = 'peer-actions'
            row.append(button(p.u ? `Message @${p.u}` : 'Message', 'primary', () => { close(); peer.onMessage() }))
            body.append(row)
            if (peer.partial) body.append(para('Their full profile did not arrive. They may be on a slow connection.', 'muted'))
          }
          const inviter = !peer && new URLSearchParams(location.search).get('src') === 'invite' ? p.u : ''
          if (inviter) body.append(para(`You were invited by @${inviter}. Sign up and it shows as joined via their invite link.`, 'muted'))
          const intro = document.createElement('pre')
          intro.className = 'doc'
          intro.textContent = sharedText(p)
          const g = document.createElement('section')
          g.className = 'glass'
          const h = (t: string) => { const e = document.createElement('h3'); e.textContent = t; return e }
          const d = (t: string) => { const e = document.createElement('pre'); e.className = 'doc'; e.textContent = publicDoc(t) || 'Not filed yet.'; return e }
          if (p.d) g.append(h('CV'), d(p.d.c))
          g.append(h('Books'), renderBookRows((p.b ?? []).map(([section, label, value]) => ({ section: section as BookRow['section'], label, value }))))
          body.append(intro, g)
        }
        if (peerHold) body.append(para('Public profile only. Emails, wallets, family requests and location are never shown.', 'muted'))
        else body.append(para('Your own save was not touched.', 'muted'), button('Walk in', 'primary', close))
        const card = frame(p ? `${p.n}'s profile` : 'Shared profile', body)
        card.classList.add('glass-sheet')
        return card
      }
      default: {
        const neverPanel: never = panel
        return neverPanel
      }
    }
  }

  open = (panel: PanelId, extra?: OpenExtra) => {
    const previous = current
    if (previous !== panel) {
      const fromShop = previous === 'boutique' && (panel === 'gadgets' || panel === 'dealer' || panel === 'homes')
      showLiabilities = panel === 'boutique' && boutiqueReturn === 'liabilities'
      boutiqueReturn = fromShop ? (panel === 'gadgets' ? 'clothes' : 'liabilities') : null
    }
    stop()
    current = panel
    if (panel === 'learn' && previous !== 'learn') journeyStep('learn_open')
    // For You (forYou.ts) learns from the panels a player opens.
    if (previous !== panel) window.dispatchEvent(new CustomEvent('gd:did', { detail: `panel:${panel}` }))
    if (extra?.shared) sharedHold = extra.shared
    if (extra?.shared) peerHold = extra.peer ?? null
    if (extra?.house) houseId = extra.house
    courseHold = extra?.course ?? null
    startClip = extra?.startClip ?? 0
    sheet.hidden = false
    sheet.setAttribute('role', 'dialog')
    sheet.setAttribute('aria-modal', 'true')
    sheet.setAttribute('aria-labelledby', 'sheet-title')
    document.body.classList.add('sheet-open')
    // Never a dead, empty panel: if a panel fails to draw, a calm card says so and Close still works.
    let drawn: HTMLElement
    try { drawn = render(panel) } catch (error) {
      console.error('[grind] Panel failed to draw.', panel, error)
      drawn = frame('One moment', stack(para('This part hit a snag. Your progress is safe. Close it and try again, or refresh the page if it keeps happening.'), button('Close', 'primary', () => close())))
    }
    sheet.replaceChildren(drawn)
    // Visiting a place can earn its collectible card (cards.ts).
    if (previous !== panel) window.setTimeout(() => { try { checkCards(panel) } catch { /* cards are optional */ } }, 300)
    if (previous !== panel) {
      const closeButton = sheet.querySelector('button')
      // preventScroll: focusing must not force a scroll-into-view layout while the panel is still settling.
      if (closeButton instanceof HTMLElement) closeButton.focus({ preventScroll: true })
    }
    sheet.scrollTop = 0
  }

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast('Copied.')
    } catch {
      toast('Copy was blocked. Select the text instead.')
    }
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && current) {
      event.preventDefault()
      close()
    }
  })

  subscribe(() => refresh())
  refresh()

  // Courses tab in the Control Centre: opens the same learn panel as the hall, so progress is shared.
  document.querySelector('#nav-courses')?.addEventListener('click', () => open('learn'))
  return {
    isOpen: () => current !== null,
    open,
    close,
    toast,
    setPlace(next) {
      place = next
      refresh()
    },
    refresh,
  }
}
