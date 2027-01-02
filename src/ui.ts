import { cryptoStoriesCampus, storyCvEvidence } from './cryptoStories.ts'
import './studioCharacterGallery.css'
import { sectionCredentials, missingSectionLessons } from './campusSections.ts'
import { openSectionCertificate, earlierCertificates } from './sectionCertificate.ts'
import './gadgetCatalog.css'
import { studioDeviceProduct } from './studioGadgetProduct.ts'
import { screenTimeBox } from './screenTimeView.ts'
import { runLab } from './practiceLab.ts'
import { firstCityCaseCard } from './firstCityCase.ts'
import { marketManagerCard } from './marketManager.ts'
import { starterMission } from './starterMission.ts'
import { evidencePanel } from './portfolioEvidence.ts'
import { financialLadderView } from './financialLadderView.ts'
import { mountStudyDesk, studyNavigate, type StudyPage } from './studioStudyDesk.ts'
import './boutiqueDesktop.css'
import { browseWardrobe, wardrobeView, pieceDetails, type Collection } from './boutiqueGrid.ts'
import { shadePicker } from './boutiqueAppearance.ts'
import { controlsSetting, setUiLight, isAdultGuestPath } from './playControls.ts'
import { analyticsReceipt, openPrivacySettings } from './analyticsConsent.ts'
import { settingsGroup, settingsRow, rememberSettings } from './settingsPanel.ts'
import { installControl } from './pwa.ts'
import { aboutCity, founderLinks } from './about.ts'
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
import { shareCv } from './certs.ts'
import { renderCvPaper, printCv } from './cvPaper.ts'
import { profileDisclosure, profileKey, profileNameplate } from './profileFolio.ts'
import { campusLockReason, nextMission, worldOf, WORLDS, worldDone } from './worlds.ts'
// Signed-in players: the look saves to the account through the existing profile upsert (debounced).
let lookTimer = 0
const saveLookSoon = () => { clearTimeout(lookTimer); lookTimer = window.setTimeout(() => void publishProfile(), 1500) }
import { shareLink, publishProfile } from './share.ts'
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
import { climateNodes } from './carbonClimate.ts'
import { studioLearningPath } from './studioLearningPath.ts'
import { startStudioLesson } from './studioWelcome.ts'
import { lessonDisplayTitle } from './lessonDisplayTitle.ts'
import { filmFor } from './studio.ts'
import { studio } from './studioPlayer.ts'
import { courseVisual } from './courseArt.ts'
import { renderBadges, renderLuxury } from './luxury.ts'
import { GUIDE } from './guide.ts'
import { PIECES, owns, own, wear, worn, tintLook, wornGadgets, setGadgetWorn, WEARABLE, type Piece, type Slot } from './wardrobe.ts'
import { featured, endsIn, BUNDLE_OFF } from './featured.ts'
import { renderLedger } from './ledger.ts'
import { PLACES, placeNodes, casinoNodes, wellnessNodes, buyAt } from './places.ts'
import { marketNodes, hostNodes } from './town.ts'
import { homesNodes, HOMES, readHomes } from './homesShop.ts'
import { LIFE, lifeLesson, lifeList } from './lifeLessons.ts'
import { askZahraKey } from './askZahra.ts'
import { createZahraGuide, type ZahraArea } from './zahraGuide.ts'
import { referralNodes } from './referrals.ts'
import { diplomaNodes } from './diploma.ts'
import { societyNodes } from './society.ts'
import { masterclassNodes } from './masterclass.ts'
import { raceNodes } from './race.ts'
import { cardNodes, checkCards } from './cards.ts'
import { recapScope, recapStamp } from './dayRecap.ts'
import { beginStudyLesson, endStudyLesson } from './studyRhythm.ts'
import { studyRhythmNodes } from './studyRhythmView.ts'
import { wrappedButtonLabel } from './wrapped2026Data.ts'
import { districtMapNodes, farPlaceRows } from './regionMap.ts'
import { CAFE_NAME, SHOW_GRANT_CAFE, QUEST_CAFE } from './cafeFlag.ts'
import { clubNodes } from './stockClub.ts'
import { KIT_USD, kitOwned, buyKit, makeup, setMakeup, LIPSTICK, BLUSH as BLUSH_SHADES, SHADOW, sampleSvg, LINER_SVG } from './makeup.ts'
import { lookShot, newShootBatch, type Frame } from './lookShots.ts'
import type { Extras, HumanModel, Look } from './humans.ts'
import { HOUSES, homeUnit, type HouseId } from './houses.ts'
import { languagePicker, lang, isEnglish } from './i18n.ts'
import { textStudy } from './textStudy.ts'
import { hausaStudy } from './hausaStudy.ts'
import { mountDeviceLaunchers } from './deviceLauncher.ts'
import { renderCalendar, isCelebrationToday } from './calendar.ts'
import { prayerNodes } from './prayer.ts'
import { speak, stopSpeaking } from './speech.ts'
import { groupPanel } from './lessonModes.ts'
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
  slotKey,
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
  currentRecapPlayer,
  type CourseResult,
} from './state.ts'

type Tab = 'today' | 'cv' | 'resume' | 'portfolio' | 'books'
type PeerView = { shot: string | null; partial: boolean; onMessage: () => void }
type OpenExtra = { studyRhythm?: boolean; studioCertificates?: boolean;  shared?: SharedProfile; tab?: Tab; house?: HouseId; peer?: PeerView; course?: SkillId; storyId?: import('./cryptoStoriesData.ts').StoryId; memeHistory?: boolean; fromClimate?: 'climate' | 'settings'; restoreClimateSettings?: (card: HTMLElement) => void; autoplayFirstLesson?: boolean; startClip?: number; desk?: import('./lessonLinks.ts').Desk }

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
  goFar?: (area: 'park' | 'airport' | 'mall', at?: [number, number], title?: string) => void
  portrait?: (yaw?: number, into?: HTMLCanvasElement, hi?: boolean) => string | null
  recapPortrait?: () => string | null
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
  if (pc.slot === 'look') return pc.figure ? { key, model: pc.figure as HumanModel, look: pc.couture ? { ...pc.palette, couture: pc.couture } : pc.hoodie==='studio'?{...pc.palette,studioSleeves:true}:pc.palette, frame: 'full', extras: pc.hoodie === 'studio' ? { hood: true, studioHood: true } : undefined } : null
  if (pc.slot === 'top') {
    const model: HumanModel = lady ? (/^abaya/.test(pc.id) ? 'abaya' : pc.model === 'casual' ? 'woman3' : 'woman4') : /kaftan|agbada/.test(pc.id) ? 'kurta' : pc.model === 'suit' ? 'man4' : 'man1'
    return { key, model, look: { top: pc.hex, ...(pc.model === 'suit' ? { bottom: pc.hex } : {}) }, frame: 'full', extras: pc.hoodie ? { hood: true, officialHood: pc.hoodie === 'official' } : undefined }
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
    if (/hoodie/.test(L)) return svg(`<path d="M15 12 13 7l4-4h6l4 4-2 5 10 6-3 13h-5v6H13v-6H8L5 18z" fill="${c}" ${st}/><path d="M17 11v9m6-9v9M15 29h10l2 5H13z" fill="none" stroke="#616761"/><path d="M17 23h6" stroke="${/district/.test(L) ? '#056248' : c}" stroke-width="2"/>`)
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
const ZAHRA = { gender: 'f', seed: 3, voice: 'zahra' } as const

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
  const cityRecapOwner = currentRecapPlayer()
  let current: PanelId | null = null
  let sheetReturnFocus: HTMLElement | null = null
  const canFocus = (el: HTMLElement | null): el is HTMLElement => !!el && el.isConnected &&
    !!el.getClientRects().length && !el.closest('[inert], [hidden]') &&
    !el.matches(':disabled, [aria-disabled="true"]') && getComputedStyle(el).visibility !== 'hidden'
  const insideClosedDisclosure = (el: HTMLElement) => {
    for (let parent = el.parentElement; parent && parent !== sheet; parent = parent.parentElement) {
      if (parent instanceof HTMLDetailsElement && !parent.open) {
        const summary = parent.querySelector(':scope > summary')
        if (!summary?.contains(el)) return true
      }
    }
    return false
  }
  const sheetKeys = () => Array.from(sheet.querySelectorAll<HTMLElement>(
    'a[href], button, input:not([type="hidden"]), select, textarea, summary, [tabindex], [contenteditable="true"]'
  )).filter(el => el.tabIndex >= 0 && canFocus(el) && !insideClosedDisclosure(el) && !el.closest('[aria-hidden="true"]'))
    .sort((a,b) => (a.tabIndex || Number.MAX_SAFE_INTEGER) - (b.tabIndex || Number.MAX_SAFE_INTEGER))
  const anotherModalOpen = () => Array.from(document.querySelectorAll<HTMLElement>(
    'dialog[open], #gd-modal, #login-dlg, #cert-dlg, .mentor:not([hidden]), .gdesk'
  )).some(el => (el instanceof HTMLDialogElement && el.open) || (!sheet.contains(el) && canFocus(el)))
  // The sheet is a custom modal, not a native dialog. Keep keyboard navigation
  // within it while retaining the established pointer-to-HUD close behavior.
  window.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || !current || sheet.hidden || anotherModalOpen()) return
    const keys = sheetKeys(), active = document.activeElement
    if (!keys.length) {
      event.preventDefault()
      sheet.tabIndex = -1
      sheet.focus({ preventScroll: true })
      return
    }
    const i = keys.indexOf(active as HTMLElement)
    const step = event.shiftKey ? -1 : 1
    event.preventDefault()
    let next = i < 0 ? (step < 0 ? keys.length - 1 : 0) : (i + step + keys.length) % keys.length
    // Chromium reports nonzero geometry for content inside a closed details.
    // Only focus real exposed keys; if the browser rejects a candidate, move on.
    for (let attempt = 0; attempt < keys.length; attempt++, next = (next + step + keys.length) % keys.length) {
      const key = keys[next]
      if (key instanceof HTMLInputElement && key.type === 'radio' && key.name) {
        const group = keys.filter(e => e instanceof HTMLInputElement && e.type === 'radio' && e.name === key.name && e.form === key.form) as HTMLInputElement[]
        if (group.length > 1 && key !== (group.find(e => e.checked) ?? group[0])) continue
      }
      key?.focus()
      if (document.activeElement === key) return
    }
    sheet.tabIndex = -1
    sheet.focus({ preventScroll: true })
  }, true)
  let boutiqueReturn: 'clothes' | 'liabilities' | null = null
  let wardrobe = wardrobeView()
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
  let profileReturn: { scroll: number; cardScroll: number; section?: string } | null = null
  // The lesson in progress (first-session drop-off: which course and card a player leaves on).
  let lessonNow: { id: SkillId; card: number; where: 'lesson' | 'check' } | null = null
  const lessonsTried = new Set<SkillId>()
  const leaveLesson = () => {
    endStudyLesson()
    if (!lessonNow) return
    journeyStep('lesson_leave', { course: lessonNow.id, card: lessonNow.card, where: lessonNow.where })
    lessonNow = null
  }
  let houseId: HouseId = 'yours'
  let courseHold: SkillId | null = null
  let storyHold: import('./cryptoStoriesData.ts').StoryId | null = null
  let memeHold = false
  let initialDesk: import('./lessonLinks.ts').Desk = 'spot'
  let startClip = 0
  let autoplayFirstLesson = false
  let fromClimate: 'climate' | 'settings' = 'climate'
  let restoreClimateSettings: OpenExtra['restoreClimateSettings']

  sheet.addEventListener('pointerdown', (event) => {
    if (event.target !== sheet) return
    close()
    // The dimmed backdrop must not swallow the HUD: a tap that lands over a HUD button closes the panel and presses it.
    const under = document.elementFromPoint(event.clientX, event.clientY)?.closest('button')
    if (under instanceof HTMLButtonElement && !sheet.contains(under) && !under.disabled) { event.preventDefault(); under.click() }
  })
  const close = () => {
    const was = current
    const restoreFocus = !!was && (sheet.contains(document.activeElement) || document.activeElement === document.body)
    const previousFocus = sheetReturnFocus
    sheetReturnFocus = null
    if (was === 'learn') leaveLesson()
    stop()
    stopSpeaking()
    current = null
    boutiqueReturn = null
    profileReturn = null
    wardrobe = wardrobeView()
    showLiabilities = false
    sheet.hidden = true
    sheet.replaceChildren()
    document.body.classList.remove('sheet-open')
    if (was === 'intro') dismissIntro()
    if (restoreFocus && !anotherModalOpen()) {
      const fallback = document.getElementById('rail-toggle')
      const target = canFocus(previousFocus) ? previousFocus : canFocus(fallback) ? fallback : null
      target?.focus({ preventScroll: true })
    }
  }

  const deviceButton = mountDeviceLaunchers(close)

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
    if (profileReturn && current !== 'profile' && !boutiqueReturn) {
      const back = button('‹ Back', 'ghost', () => open('profile'))
      back.setAttribute('aria-label', 'Back to Profile')
      head.append(back)
    }
    head.append(heading, button('Close', 'ghost', close))
    card.append(head, body)
    return card
  }

  const advice = () => para('Practice only. Not financial, legal, or investment advice.', 'muted')

  const renderProfile = (cvFirst = false): HTMLElement => {
    const save = getSave()
    if (Object.values(save.skills).some((x) => x?.passed)) journeyStep('cv_seen', { via: 'profile' })
    const signedIn = isAccountBound()
    const title = save.name.trim() && (signedIn || save.name !== 'Player') ? save.name : 'Guest'
    const hero = profileNameplate({
      title, rank: rankFor(save.xp).label + ' rank',
      status: signedIn ? (save.username ? '@' + save.username : 'Signed in') : 'Saved on this device',
      portrait: hooks.portrait, badges: renderBadges(),
      current: () => getSave() === save,
      settings: button('Settings', 'ghost folio-settings', () => {
        if (getSave() !== save) return
        open('settings')
      }),
    })
    const certIds = (Object.keys(save.skills) as SkillId[]).filter((k) => save.skills[k]?.passed)
    const earnedSections = sectionCredentials.filter(section => missingSectionLessons(section.id, save.skills)?.length === 0)
    // Proof first: what this player has done, in three numbers, with the CV and certificate available without publishing.
    const proof = document.createElement('div')
    proof.className = 'proof-strip'
    {
      const worldsDone = WORLDS.filter((w) => worldDone(w.n)).length
      const stat = (n: number, label: string) => { const d = document.createElement('div'); d.className = 'proof-stat'; const b = document.createElement('strong'); b.textContent = String(n); const t = document.createElement('span'); t.textContent = label; d.append(b, t); return d }
      const nums = document.createElement('div'); nums.className = 'proof-nums'
      nums.append(stat(Number(save.reputation) || 0, 'reputation'), stat(earnedSections.length, earnedSections.length === 1 ? 'section completed' : 'sections completed'), stat(worldsDone, worldsDone === 1 ? 'topic finished' : 'topics finished'))
      proof.append(nums)
      const acts = document.createElement('div'); acts.className = 'proof-acts'
      if (certIds.length) {
        acts.append(profileKey(button('View my CV', 'primary', () => {
          if (getSave() !== save) return
          cvFold.open = true
          cvWrap.tabIndex = -1
          cvWrap.focus({ preventScroll: true })
          cvWrap.scrollIntoView({ block: 'start' })
        })))
        // Certificates remain within the single CV disclosure, rather than duplicating its shortcut.
      } else {
        acts.append(profileKey(button('Start your first lesson', 'primary', () => open('learn'))))
      }
      proof.append(acts)
    }
    // The core loop's payoff comes first: the CV and its certificates, right under the name card. The CV opens by
    // itself the first time a player comes to see their first course on it.
    // The CV, its certificates and the skills behind them are one section: the paper, then the certificate list,
    // then how far each world of Campus has got (filled in below, once the skills are worked out).
    const sub = (t: string) => { const h = document.createElement('p'); h.className = 'kicker pfold-sub'; h.textContent = t; return h }
    const cvWrap = document.createElement('div')
    cvWrap.className = 'cv-wrap'
    const paper = renderCvPaper(undefined, id => { if (getSave() === save) void openSectionCertificate(id) })
    const cvBar = document.createElement('div')
    cvBar.className = 'cv-actions'
    cvBar.append(button('Download PDF', 'primary', () => { if (getSave() === save) printCv(paper) }))
    if (certIds.length && signedIn) cvBar.append(button('Share my CV page', 'ghost', () => {
      if (getSave() === save) void shareCv().then((r) => toast(r === 'copied' ? 'CV link copied.' : r === 'shared' ? 'CV shared.' : 'Could not share just now.'))
    }))
    cvWrap.append(paper, cvBar)
    if (signedIn) cvWrap.append(earlierCertificates())
    if (!certIds.length) cvWrap.append(para('Pass a course on Campus and it goes on your CV.', 'muted'))
    else if (!signedIn) cvWrap.append(para('Saved on this device. Your PDF is yours to keep. Download a copy before signing in.', 'muted'))
    const certList = document.createElement('div')
    certList.className = 'cert-list'
    for (const section of earnedSections) {
      certList.append(button(section.title, 'ghost cert-chip', () => {
        if (getSave() === save) void openSectionCertificate(section.id)
      }))
    }
    if (!earnedSections.length) certList.append(para('Complete a section on Campus to earn its certificate.', 'muted'))
    const skillSlot = document.createElement('div')
    const cvFold = profileDisclosure('cv', 'CV & certificates', cvFirst && certIds.length > 0, cvWrap, sub('Section certificates'), certList, sub('Skills by world'), skillSlot,...(__STUDIO_TITLE__?[storyCvEvidence()]:[]))
    if (cvFirst && certIds.length) cvFold.open = true
    if (signedIn && certIds.length) {
      // Never query a shared guest handle. NEAR records remain legacy, read-only.
      void import('./nftAccess.ts').then((m) => {
        if (getSave() !== save) return
        void m.markVerified(hero); void m.markVerified(cvFold)
      })
    }
    const invite = document.createElement('section'); invite.className = 'share-box profile-invitation'
    const inviteLink = () => shareLink('/', 'invite', save.username)
    const status = para('', 'muted')
    status.setAttribute('role', 'status')
    const inviteActions = document.createElement('div'); inviteActions.className = 'share-acts'
    inviteActions.append(
      button('Copy invite link', 'primary', () => void publishProfile().then(() => copyText(inviteLink())).then(() => { status.textContent = 'Invite link copied.' })),
      button('Invite on 𝕏', 'ghost', () => {
        personaNote('share')
        const intent = new URL('https://x.com/intent/post')
        intent.searchParams.set('text', 'Come join me in Grind District, a free 3D city to learn Web3.')
        intent.searchParams.set('url', inviteLink())
        window.open(intent.toString(), '_blank', 'noopener')
      }),
    )
    // Referral tracking and rewards stay with the link, not with the card makers.
    invite.append(inviteActions, status, referralNodes({ para, button }, (m) => toast(m)))
    const cards = document.createElement('div'); cards.className = 'profile-card-list'
    const cardOwner = recapScope(), cardRevision = recapStamp(cardOwner)
    const own = () => !!cardOwner && recapScope() === cardOwner && getSave() === save && recapStamp(cardOwner) === cardRevision
    const cardStatus = para('', 'muted'); cardStatus.setAttribute('role', 'status')
    const openDayCard = button('Preview my card', 'primary', () => {
      if (!own()) { cardStatus.textContent = 'Reopen your own profile to preview your card.'; return }
      if (openDayCard.getAttribute('aria-busy') === 'true') return
      openDayCard.setAttribute('aria-busy', 'true')
      void import('./daybookCard.ts').then(({daybookCardNodes}) => {
        if (!cards.isConnected || !own()) return
        personaNote('journal')
        const capture = () => own() && cityRecapOwner === currentRecapPlayer() ? hooks.recapPortrait?.() ?? null : null
        const card = daybookCardNodes({ button }, capture, toast, own)
        const hadFocus = document.activeElement === openDayCard
        cards.replaceChildren(card.box)
        if (hadFocus) card.box.querySelector('button')?.focus({ preventScroll: true })
        card.preview()
      }).catch(() => { if (own()) cardStatus.textContent = 'Could not open your card. Try again.' })
        .finally(() => openDayCard.removeAttribute('aria-busy'))
    })
    if (!cardOwner) { openDayCard.disabled = true; cardStatus.textContent = 'Open your own profile to preview your card.' }
    cards.append(para('Your avatar and today’s activity in one picture. Private unless you share.', 'muted'), openDayCard, cardStatus)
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
    const cal = renderCalendar({ celebration: (kind) => {
      if (!own()) return null
      const allowed = () => own() && (kind !== 'birthday' || isCelebrationToday(kind))
      const capture = () => allowed() && cityRecapOwner === currentRecapPlayer() ? hooks.recapPortrait?.() ?? null : null
      const host = document.createElement('div')
      const status = para('', 'muted'); status.setAttribute('role', 'status')
      const open = button('Make a keepsake', 'ghost', () => {
        if (!allowed() || !host.isConnected || open.getAttribute('aria-busy') === 'true') return
        open.setAttribute('aria-busy', 'true')
        void import('./celebrationCard.ts').then(({ celebrationCardNodes }) => {
          if (!host.isConnected || !allowed()) return
          const card = celebrationCardNodes({ button }, capture, toast, allowed, kind)
          host.replaceChildren(card.box)
          card.box.querySelector('button')?.focus({ preventScroll: true })
        }).catch(() => { if (allowed()) status.textContent = 'Could not open your picture. Try again.' })
          .finally(() => open.removeAttribute('aria-busy'))
      })
      host.append(open, status)
      return host
    }}); cal.classList.remove('glass'); cal.querySelector(':scope > h3')?.remove()
    // Today and your status in one place: balance, streak and quests, the unlocks, the rank ladder and your staff.
    const lux = renderLuxury(); lux.querySelector(':scope > h3')?.remove(); lux.classList.remove('glass')
    const rankBox = document.createElement('div'); rankBox.className = 'prof-ranks'
    hooks.ranks?.(rankBox)
    const staffKey = button('Staff at home', 'ghost', () => { void import('./staff.ts').then((m) => m.openStaffDesk()) })
    const top = document.createElement('div'); top.className = 'folio-top'; top.append(hero, proof)
    // The arrival hint is transient; keep the same starter-room reference in the owner's private profile.
    // This is a display reference, not a new property claim or any change to the saved account.
    const starterUnit = __STUDIO_TITLE__ && signedIn && save.signedUp && cardOwner ? homeUnit(save.username) : null
    let starterRoom: HTMLElement | undefined
    if (starterUnit) {
      const room = document.createElement('section'); room.className = 'folio-home-reference'
      room.setAttribute('aria-label', 'My starter room')
      const copy = document.createElement('div')
      const caption = document.createElement('small'); caption.textContent = save.houseClaimed ? 'YOUR STARTER HOME' : 'YOUR STARTER ROOM'
      const address = document.createElement('strong'); address.textContent = starterUnit.label
      copy.append(caption, address)
      room.append(copy, button('House details', 'ghost', () => { if (own()) open('house', { house: 'yours' }) }))
      starterRoom = room
    }
    const cityCase = __STUDIO_TITLE__ ? firstCityCaseCard(() => runLab('risk', true, {space:'scamInbox'}), id => open('learn', {course:id})) : null
    const pouch = renderRewardWallet()
    pouch.querySelector(':scope > h3')?.remove()
    pouch.classList.remove('glass')
    const daybookHost = document.createElement('div')
    const daybook = profileDisclosure('daybook', 'Diary', false, daybookHost)
    let daybookLoading = false
    const showDaybook = () => {
      if (!daybook.open || daybookLoading || !own()) return
      daybookLoading = true
      void import('./daybookView.ts').then(({ daybookHistoryNodes }) => {
        if (daybookHost.isConnected && own()) daybookHost.replaceChildren(daybookHistoryNodes(own))
      }).catch(() => {
        daybookLoading = false
        daybookHost.replaceChildren(para('Could not open the diary. Close it and try again.', 'muted'))
      })
    }
    daybook.addEventListener('toggle', showDaybook)
    if (daybook.open) queueMicrotask(showDaybook)
    const register = document.createElement('div'); register.className = 'folio-register'
    // Four clear destinations; existing subsections retain their names, data and actions.
    const learning = profileDisclosure('learning', 'Learning & progress', false,
      profileDisclosure('activity', 'Activity & rank', false, renderToday(save), sub('Status and unlocks'), lux, sub('Ranks'), rankBox, staffKey),
      ...(cardOwner ? [profileDisclosure('study-rhythm', 'Study Rhythm', false, studyRhythmNodes(own))] : []),
      ...(__STUDIO_TITLE__ && cardOwner ? [profileDisclosure('financial-ladder', 'Financial independence ladder', false, financialLadderView(slotKey(),save,own,id=>open('learn',{course:id})))] : []),
      ...(cityCase ? [cityCase] : []))
    const life = profileDisclosure('life', 'My life & sharing', false,
      profileDisclosure('persona', 'Persona & birthday', false, persona, sub('Birthday, calendar and your sign (for fun)'), cal),
      profileDisclosure('cards', 'My card', false, cards), daybook,
      profileDisclosure('share', 'Invite friends', false, invite))
    const finances = profileDisclosure('finances', 'Possessions & finances', false,
      ...(starterRoom ? [starterRoom] : []), profileDisclosure('books', 'Books', false, renderBooks()),
      profileDisclosure('wallet', 'Rewards wallet (Base)', false, pouch))
    for (const group of [learning, life, finances]) group.classList.add('pfold-group')
    register.append(cvFold, learning, life, finances)
    if (__STUDIO_TITLE__ && cardOwner) {
      const portfolioSlot = slotKey()
      const portfolioHost = document.createElement('div')
      const privatePortfolio = profileDisclosure('practice-portfolio', 'My private practice portfolio', false, portfolioHost)
      const renderPortfolio = () => {
        if (!privatePortfolio.open || !own() || slotKey() !== portfolioSlot) return
        portfolioHost.replaceChildren(evidencePanel(portfolioSlot, () => own() ? slotKey() : ''))
      }
      privatePortfolio.addEventListener('toggle', renderPortfolio)
      learning.querySelector('.pfold-body')?.prepend(privatePortfolio)
      if (privatePortfolio.open) queueMicrotask(renderPortfolio)
    }
    if (__STUDIO_TITLE__) {
      // Account-scoped in-game possessions. The public CV/profile payload stays
      // unchanged: local property layouts, addresses and balances remain private.
      const collection = document.createElement('div'); collection.className = 'folio-collection'
      let collectionLoaded=false
      const add=(title:string,subtitle:string,photo?:HTMLElement)=>{
        const card=document.createElement('article');card.className='folio-owned-card'
        if(photo)card.append(photo)
        const text=document.createElement('div');text.className='folio-owned-copy'
        const name=document.createElement('strong');name.textContent=title
        const note=document.createElement('small');note.textContent=subtitle
        text.append(name,note);card.append(text);collection.append(card)
      }
      const showCollection=()=>{
        if(collectionLoaded||!ownedFold.open||getSave()!==save)return
        collectionLoaded=true
        const homeIds=readHomes().owned
        add('Free starter home', [starterUnit?.label ?? 'Your city room', save.houseClaimed ? 'Free · key claimed' : 'Free · claim your key'].join(' · '))
        for(const home of HOMES.filter(h=>Array.isArray(homeIds)&&homeIds.includes(h.id))){
          const img=document.createElement('img');img.src='/assets/realty/'+home.id+'.webp';img.alt='';img.loading='lazy';img.decoding='async';img.width=640;img.height=360
          add(home.title,save.signedUp?homeUnit(save.username,home.id)?.label??home.where:home.where,img)
        }
        for(const car of VEHICLES.filter(v=>v.kind==='car'&&(save.ownedVehicles??[]).includes(v.id)))add(car.label,'Owned in-game car',itemPic(car.id,car.label,{nameplate:false}))
        if(!collection.childElementCount)collection.append(para('No homes or cars owned yet. Your collection appears here as you play.','muted'))
      }
      const links=document.createElement('div');links.className='folio-collection-keys'
      links.append(button('Homes','ghost',()=>open('homes')),button('Cars','ghost',()=>open('dealer')))
      const ownedFold=profileDisclosure('homes','Homes & cars',false,collection,links)
      ownedFold.addEventListener('toggle',showCollection)
      if(ownedFold.open)queueMicrotask(showCollection)
      finances.querySelector('.pfold-body')?.prepend(ownedFold)
    }
    const layout = document.createElement('div'); layout.className = 'folio-layout'
    if (cardOwner) {
      const wrappedKey = profileKey(button(wrappedButtonLabel(), 'ghost', () => {
        const isCurrent = () => wrappedKey.isConnected && own()
        if (!isCurrent()) return
        if (wrappedKey.getAttribute('aria-busy') === 'true') return
        wrappedKey.setAttribute('aria-busy', 'true')
        void Promise.all([import('./wrapped2026.ts'), import('./wrapped2026Data.ts')])
          .then(([{ openWrapped2026 }, { readWrapped }]) => {
            if (!isCurrent()) return
            const data = readWrapped()
            const canCapture = !!hooks.recapPortrait && cityRecapOwner === currentRecapPlayer()
            openWrapped2026(data, {
              isCurrent,
              loadYear: year => readWrapped(Date.now(), year),
              captureAvatar: canCapture ? () => isCurrent() && cityRecapOwner === currentRecapPlayer()
                ? hooks.recapPortrait?.() ?? null : null : undefined,
            })
          })
          .catch(() => { if (isCurrent()) toast('Could not open Wrapped. Try again.') })
          .finally(() => wrappedKey.removeAttribute('aria-busy'))
      }))
      wrappedKey.setAttribute('aria-haspopup', 'dialog')
      life.querySelector('.pfold-body')?.prepend(wrappedKey)
    }
    const disclaimer = advice(); disclaimer.classList.add('folio-disclaimer')
    layout.append(top, register, disclaimer)
    const card = frame('Profile', layout)
    card.classList.add('glass-sheet', 'player-profile', 'profile-folio')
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
    const GO: Record<string, string> = { 'Pass a course': 'Campus', 'Gym set': 'Gym', [QUEST_CAFE]: CAFE_NAME, 'Visit the Chain Atlas': 'Chain Gallery', 'Carbon desk': 'Carbon desk' }
    const ICON: Record<string, string> = { 'Pass a course': '🎓', 'Gym set': '🏋️', [QUEST_CAFE]: '☕', 'Post a meme': '📣', 'Visit the Chain Atlas': '⛓️', 'Carbon desk': '🌱' }
    const list = el('div', 'td-quests')
    for (const task of tasks) {
      const q = el('div', `td-quest${task.done ? ' done' : ''}`)
      const txt = el('div', 'td-qtext'); txt.append(el('b', '', task.label), el('small', '', task.done ? 'Done today' : GO[task.label] ? `At ${GO[task.label]}` : 'Anywhere in the city'))
      q.append(el('span', 'td-qico', ICON[task.label] ?? '⭐'), txt)
      if (task.done) q.append(el('span', 'td-tick', '✓'))
      else if (task.label === 'Post a meme') q.append(button('Go', 'primary td-go', () => { close(); window.dispatchEvent(new CustomEvent('gd:follow', { detail: 'tool:post-meme' })) }))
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
    const showExtra = (x: (typeof LIFE)[number]) => {
        leaveLesson()
        const film = filmFor(x.id)!
        const next = LIFE[LIFE.indexOf(x)+1]
        body.replaceChildren(studio(film, {
          back: showList, leave: close,
          onward: next ? () => showExtra(next) : undefined,
          finish: (_, missed) => body.replaceChildren(lifeLesson(x, { para, button, finish: (m) => finish(m), etiquette: () => open('society') }, showList, missed.size, next ? () => showExtra(next) : undefined))
        }))
        body.scrollTop = sheet.scrollTop = 0
        body.closest('.sheet-card')?.scrollTo(0, 0)
    }
    const showChallenge = () => {
      leaveLesson()
      body.replaceChildren(studio(filmFor('challenge')!, { back: showList, leave: close, finish: () => toast('Campus Challenge complete') }))
    }
    const guide = createZahraGuide('campus', body, __STUDIO_TITLE__).el
    const showList = () => {
      leaveLesson()
      const life = lifeList({para,button,finish:m=>finish(m)},showExtra)
      const board = () => void import('./leaderboard.ts').then((m) => {
        if (body.querySelector('.lx')) body.replaceChildren(m.renderLeaderboard(button('← Your path', 'ghost', showList)))
      })
      const chartLab = () => void import('./chartLab.ts').then(({ openChartLab }) => {
        if (!body.querySelector('.lx')) return
        close()
        openChartLab(() => open('learn'))
      }).catch(() => toast('Chart Lab could not open. Please try again.'))
      body.replaceChildren(...(__STUDIO_TITLE__ ? [] : [guide]), renderLearnHome(showCourse, board, life, showChallenge, chartLab, showList))
      if (__STUDIO_TITLE__ && !studioLearningPath()) {
        const choose = button('Choose your learning path', 'ghost', () => startStudioLesson({
          lesson: () => showList(), browse: showList,
        }, true))
        body.prepend(choose)
      }
      if (__STUDIO_TITLE__) {const storyKey=button('People & Stories · Crypto histories','ghost',()=>{leaveLesson();body.replaceChildren(cryptoStoriesCampus(showList,id=>{close();void runLab('risk',true,{space:'peopleStories',storyId:id})}));body.scrollTop=sheet.scrollTop=0});storyKey.classList.add('lx-action', 'lx-stories');
        storyKey.setAttribute('aria-label', 'People & Stories · Crypto histories');
        const mark = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        mark.setAttribute('viewBox', '0 0 24 24'); mark.setAttribute('aria-hidden', 'true');
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        line.setAttribute('d', 'M4 5h7a3 3 0 0 1 3 3v12a3 3 0 0 0-3-3H4z M14 8a3 3 0 0 1 3-3h4v12h-4a3 3 0 0 0-3 3');
        mark.append(line);
        const label = document.createElement('b'); label.textContent = 'People & Stories';
        const detail = document.createElement('small'); detail.textContent = 'Crypto histories';
        storyKey.replaceChildren(mark, label, detail);
        (body.querySelector('.lx-shortcuts')??body).append(storyKey)}
      if (__STUDIO_TITLE__) body.prepend(firstCityCaseCard(() => runLab('risk', true, {space:'scamInbox'}), showCourse))
      if(recapScope())body.append(button('My Study Rhythm', 'ghost', ()=>open('profile',{studyRhythm:true})))
      body.append(button('Review course notes','ghost',()=>open('house',{house:'adaeze'})),advice())
    }
    const showCourse = (id: SkillId, autoplay = false) => {
      if (String(id)==='challenge') {showChallenge();return}
      const extra = LIFE.find(x=>x.id===id)
      if(extra){showExtra(extra);return}
      const course = COURSES.find((item) => item.id === id)
      if (!course) return
      const save = getSave()
      const section = sectionCredentials.find(item => item.required.includes(id))
      const qualifies = () => !!section && getSave() === save && missingSectionLessons(section.id, save.skills)?.length === 0
      if (id === 'marketing') {
        leaveLesson()
        const start = startClip
        startClip = 0
        const loading = para('Opening Marketing & Selling…')
        body.replaceChildren(loading, button('Your path', 'ghost', showList))
        void import('./marketing/studioPlayer.ts').then(({ studio }) => {
          if (!loading.isConnected) return
          const passed = getSave().skills[id]?.passed
          const study=beginStudyLesson(id,()=>{const slot=currentRecapPlayer();return slot?'gd.day.v1.'+slot:null},body)
          if (!passed) track('course_start', { course: id })
          body.replaceChildren(studio({
            start, back: showList, leave: close,
            certificate: passed && section && qualifies() ? () => void openSectionCertificate(section.id) : undefined,
            finish: (answers, missed) => {
              if (answers.length !== course.questions.length || answers.some(i => i < 0)) return
              if (!getSave().skills[id]?.passed) {
                const pay = Math.round(COURSE_CASH * 100 * (answers.length - missed.size) / answers.length) / 100
                const result = submitCourse(id, answers, pay)
                if (!result.ok) { toast('Replay any unfinished decisions.'); return }
                recordLessonDay()
                journeyStep('lesson_complete', { course: id })
                finish('Added to your CV · Can position and share work clearly', result.rankedUp)
              }
              study.finish(answers.length-missed.size,answers.length)
              const verify = import('./certMint.ts').then(m => m.verifyCourse(course, answers)).catch(() => false)
              showList()
              if (section && qualifies()) void openSectionCertificate(section.id, verify)
            },
          }))
          body.closest('.sheet-card')?.scrollTo(0, 0)
        }).catch(() => { loading.textContent = 'Could not load the clips. Check your connection and reopen the track.' })
        return
      }
      const lock = campusLockReason(id)
      if (lock) { const w = worldOf(id); body.replaceChildren(stack(button('← Your topics', 'ghost', showList), courseVisual(id), para(lessonDisplayTitle(id), 'kicker'), para(`🔒 ${lock}.${w ? ` This mission is in ${w.title}.` : ''}`))); return }
      const passed = save.skills[id]?.passed
      const resuming = lessonsTried.has(id)
      const film = filmFor(id)
      if (!film) { showList(); return }
      const study=beginStudyLesson(id,()=>{const slot=currentRecapPlayer();return slot?'gd.day.v1.'+slot:null},body)
      if (!passed) {
        // first: the player has never passed a course and has not opened one before on this device.
        let fresh = !Object.values(save.skills).some((skill) => skill?.passed)
        try {
          if (analyticsReceipt()) {
            if (localStorage.getItem('gd.firstCourseStarted')) fresh = false
            else if (fresh) localStorage.setItem('gd.firstCourseStarted', '1')
          }
        } catch { /* private mode: still log the start */ }
        track('course_start', { course: id, first: fresh })
        if (fresh) trackFunnelOnce('first_course_start', { course: id })
        journeyStep(resuming ? 'lesson_resume' : 'lesson_start', { course: id })
        lessonsTried.add(id)
        lessonNow = { id, card: 0, where: 'lesson' }
      }
      const recordTrack = (i:number,checking:boolean) => {
          if (lessonNow?.id !== id) return
          if (checking && lessonNow.where !== 'check') journeyStep('exercise_start', { course: id })
          lessonNow.card = Math.max(lessonNow.card, i)
          lessonNow.where = checking ? 'check' : 'lesson'
      }
      const finishCourse = (answers:number[],missed:Set<number>) => {
          if(getSave()!==save)return

          const picks = answers.slice(0, course.questions.length)
          if (picks.length !== course.questions.length || picks.some(n => n < 0)) return
          if (passed) {
            study.finish(picks.filter((_,i)=>!missed.has(i)).length,picks.length)
            const verify = import('./certMint.ts').then(m => m.verifyCourse(course, picks)).catch(() => false)
            if (section && qualifies()) void openSectionCertificate(section.id, verify)
            else void verify.then(ok => { if (getSave() === save) toast(ok ? 'Lesson verified on your CV.' : 'Lesson is already on your CV.') })
            return
          }
          const firstPass = !Object.values(getSave().skills).some(x => x?.passed)
          const cents = COURSE_CASH * 100, share = Math.floor(cents / picks.length)
          const pay = picks.reduce((v, _, k) => v + (missed.has(k) ? 0 : k === picks.length - 1 ? cents - share * k : share), 0) / 100
          const before = getSave().ledger
          const outcome: CourseResult = submitCourse(id, picks, pay)
          if (!outcome.ok) { toast(outcome.already ? 'Already on your CV.' : 'Return to the lesson and try again.'); return }
          study.finish(picks.filter((_,i)=>!missed.has(i)).length,picks.length)
          journeyStep('lesson_complete', { course: id }); lessonNow = null
          const days = recordLessonDay()
          const after = getSave().ledger
          const credited = Math.max(0, after-before)
          finish('Filed to your CV.' + (pay ? ' +' + money(pay) + ' practice bonus.' : '') + (credited ? ' Total +'+money(credited)+' in-game. Balance: '+money(after)+'.' : '') + (days > 1 ? ' ' + days + '-day streak.' : ''), outcome.rankedUp)
          const verify = import('./certMint.ts').then(m => m.verifyCourse(course, picks)).catch(() => false)
          if (firstPass) open('profile')
          else showList()
          if (section && qualifies()) void openSectionCertificate(section.id, verify)
      }
      const translated = lang()==='ha' && !!hausaStudy(course)
      // An explicit reading choice belongs to the learner's session, not one
      // particular course. It survives the first-pass CV and city case.
      const studyModeKey = 'gd.studio.studyMode'
      const rememberStudyMode = (mode: 'text' | 'film') => {
        try { sessionStorage.setItem(studyModeKey, mode) } catch { /* private mode */ }
      }
      const prefersTextStudy = () => {
        try { return sessionStorage.getItem(studyModeKey) === 'text' } catch { return false }
      }
      const textButton = () => button(translated?'Karanta darasin Hausa':'Read lesson (text only)', 'ghost', () => { rememberStudyMode('text'); showText() })
      const showText = () => {
        body.replaceChildren(textStudy({course,title:lessonDisplayTitle(id),hausa:translated,back:showList,film:() => { rememberStudyMode('film'); showFilm() },track:recordTrack,finish:finishCourse}))
        body.closest('.sheet-card')?.scrollTo(0,0)
      }
      const showFilm = () => {
      const player = studio(film, {
        back: showList, leave: close, skipOpening: !!passed || resuming, autoplay,
        ask: askZahraKey(id, film.title),
        certificate: passed && section && qualifies() ? () => void openSectionCertificate(section.id) : undefined,
        onward: passed ? () => { const next = nextMission(); if (next && next !== id) showCourse(next); else showList() } : undefined,
        track: recordTrack,
        group: (resume) => {
          const back = () => { body.replaceChildren(textButton(),player); resume() }
          body.replaceChildren(stack(button('‹ Back to clip', 'ghost', back), groupPanel({
            btn: button, para, host: body, title: film.title, link: location.origin + '/watch.html?lesson=' + id,
            questions: course.questions, toast, back, say: () => {},
            nearby: () => { close(); window.dispatchEvent(new CustomEvent('gd:follow', { detail: 'messages' })) },
            players: () => { close(); window.dispatchEvent(new Event('gd:players')) },
          })))
        },
        finish: finishCourse
      })
      body.replaceChildren(textButton(),player)
      }
      const lowData = new URLSearchParams(location.search).get('study')==='1'||(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData
      if (__STUDIO_TITLE__ && id==='internet' && !passed && isEnglish() && isAdultGuestPath() && !isAccountBound() && course.questions.length===3 && !lowData && !prefersTextStudy()) {
        body.replaceChildren(starterMission({course,film,back:showList,backLabel:'‹ Campus',watch:showFilm,track:i=>recordTrack(i,true),finish:finishCourse}))
        body.closest('.sheet-card')?.scrollTo(0,0)
      } else if(translated || lowData || prefersTextStudy())showText();else showFilm()

    }
    if(storyHold){
      const id=storyHold;storyHold=null
      body.replaceChildren(cryptoStoriesCampus(showList,storyId=>{close();void runLab('risk',true,{space:'peopleStories',storyId})},id))
    } else if(memeHold){
      memeHold=false
      const loading=para('Opening meme histories…');body.replaceChildren(loading)
      void import('./memeHistory.ts').then(m=>{if(loading.isConnected)body.replaceChildren(button('← Campus','ghost',showList),m.memeHistoryLibrary())})
    } else if (courseHold) { const c = courseHold; courseHold = null; showCourse(c, autoplayFirstLesson) } else showList()
    const card = frame('Campus', body)
    if (__STUDIO_TITLE__) mountStudyDesk(card, card.firstElementChild as HTMLElement, 'campus', studyNavigate, () => {
      const linked = body.querySelector<HTMLButtonElement>('.st-playground-link')
      if (linked && !linked.hidden) linked.click()
      else studyNavigate('playground')
    })
    if (__STUDIO_TITLE__) card.append(guide)
    return card
  }

  // Trading: Spot, Perps and Convert on one card (exchange.ts). The card repaints its numbers a few times a
  // second while it is open.
  const renderTrade = (symbol: 'unit' | 'meme'): HTMLElement => {
    const ex = renderExchange(symbol, { finish }, initialDesk)
    const loop = () => {
      if (current !== (symbol === 'unit' ? 'trade' : 'trench')) return
      ex.paint()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    const card = frame(symbol === 'unit' ? 'Trade' : 'Trenches desk', stack(ex.el, advice()))
    if (__STUDIO_TITLE__) {
      card.classList.add('studio-trade-sheet')
      const closeButton = card.querySelector<HTMLButtonElement>('.sheet-head button:last-child')
      if (closeButton) { closeButton.textContent = '×'; closeButton.setAttribute('aria-label', 'Close trade'); closeButton.title = 'Close' }
    }
    return card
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

  // Redraw only the open Boutique, after the player's texture worker actually finishes.
  window.addEventListener('gd:player-appearance-ready', () => {
    sheet.querySelector('.bt-shop .outfit-preview')?.dispatchEvent(new Event('gd:portrait-changed'))
    sheet.querySelector('.profile-folio .folio-nameplate')?.dispatchEvent(new Event('gd:portrait-changed'))
  })
  const renderBoutique = (): HTMLElement => {
    const save = getSave()
    const wrap = stack(), fit = document.createElement('div'), customise = stack()
    wrap.classList.add('bt-clothes')
    fit.className = __STUDIO_TITLE__ ? 'bt-fit studio-character-gallery' : 'bt-fit'
    customise.classList.add('bt-customise')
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
    let redrawOutfit = () => {}
    { // Live outfit preview: your own avatar on a light studio backdrop, after every change. Drag sideways to turn
      // it round. Drawn a frame after the panel paints (so the Boutique opens at once), straight into a canvas.
      if (hooks.portrait) {
        const stage = document.createElement('div'); stage.className = 'outfit-stage'
        const cv = document.createElement('canvas'); cv.className = 'outfit-preview'
        cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Your current outfit. Drag to turn.')
        const hint = document.createElement('span'); hint.className = 'outfit-hint'; hint.textContent = 'Drag to turn'
        stage.append(cv); fit.append(stage, hint)
        let yaw = 0, queued = false, dragX: number | null = null
        const draw = () => { queued = false; if (cv.isConnected) hooks.portrait?.(yaw, cv) }
        const later = () => { if (queued) return; queued = true; requestAnimationFrame(() => window.setTimeout(draw, 0)) }
        // Keep the portrait itself as the control rather than repeating three rotate buttons.
        cv.tabIndex = 0
        cv.setAttribute('aria-label', 'Your current outfit. Drag to turn, or use the left and right arrow keys.')
        cv.addEventListener('keydown', (e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
          e.preventDefault(); yaw += e.key === 'ArrowLeft' ? -Math.PI / 6 : Math.PI / 6; later()
        })
        redrawOutfit = later
        later()
        // Rendering immediately helps with geometric edits; async texture/figure changes send a
        // player-only event when they are actually visible rather than repainting for NPCs.
        cv.addEventListener('gd:portrait-changed', later)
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
        const styling = wardrobe.section === 'Style'
        wardrobe = wardrobeView()
        if (styling) wardrobe.section = 'Style'
        setBody(body.id)
        hooks.onBody()
        open('boutique')
      })
      node.setAttribute('aria-pressed', String(save.body === body.id))
      bodies.append(node)
    }
    const chosen = para(wardrobe.caption || 'Your look', 'bt-caption')
    chosen.setAttribute('role', 'status')
    fit.prepend(chosen)
    fit.append(bodies)
    wrap.append(fit)
    customise.append(para(BODIES.find((body) => body.id === save.body)?.blurb ?? '', 'muted'))
    const tints = shadePicker('Outfit colour', [...TINTS, ...SEASON_TINTS], save.tint, tint => {
      setTint(tint.hex)
      // Colour wins so the change is visible: on a complete look it recolours the look's top; otherwise a worn top
      // comes off and the everyday top takes the colour.
      { const w = worn(); if (w.look) tintLook(w.look); else if (w.top) { const cur = PIECES.find((x) => x.id === w.top); if (cur) wear(cur) } }
      hooks.onBody()
      hooks.onStyle()
      open('boutique')
    })
    customise.append(tints)
    // Wardrobe. Two clearly separate rails: FREE (the outfits the figures already wear, and the free pieces) and
    // PREMIUM (the Runway collection and jewellery, paid in in-game dollars). Buying wears it; tapping an owned
    // piece wears or removes it.
    const lady = save.body === 'zuri'
    const mineOf = (pc: Piece) => !pc.for || pc.for === (lady ? 'lady' : 'gent')
    const isOn = (pc: Piece) => pc.slot === 'acc' ? worn().acc.includes(pc.id) : worn()[pc.slot] === pc.id
    const starterChain: Piece = { id: 'boutique-starter-chain', slot: 'acc', label: 'Starter chain', usd: CHAIN_USD, hex: 0xd9b26a, kind: 'necklace', note: `Practice purchase. Resells for ${money(RESELL_USD)}.` }
    const card = (pc: Piece, premium: boolean) => {
      if (pc === starterChain) {
        const node = button('', `ghost ward lux${save.luxury ? ' on' : ''}`, () => pieceDetails(pc, node, () => {
          const r = save.luxury ? sellChain() : buyChain()
          hooks.onStyle()
          finish(r.message)
          open('boutique')
        }, save.luxury ? { label: 'Resell chain', price: RESELL_USD } : undefined))
        node.dataset.piece = pc.id
        node.dataset.price = String(pc.usd)
        node.setAttribute('aria-label', `Starter chain · ${save.luxury ? 'Resell' : money(pc.usd) + ' in play money'}`)
        node.setAttribute('aria-haspopup', 'dialog')
        const art = document.createElement('i'); art.innerHTML = garment('necklace', pc.label, '#d9b26a')
        node.append(art, Object.assign(document.createElement('small'), { textContent: save.luxury ? 'Resell' : money(pc.usd).replace(/\.00$/, '') }))
        return node
      }
      const on = isOn(pc), mine = owns(pc.id)
      const equip = () => {
        if (!owns(pc.id)) { const r = buyWant(pc.label, pc.usd); if (!r.ok) { finish(r.message); return } own(pc.id) }
        wear(pc)
        wardrobe.caption = `${isOn(pc) ? 'Wearing' : 'Removed'} · ${pc.label}`
        saveLookSoon() // other players see the new outfit as this player's picture
        hooks.onBody()
        open('boutique')
      }
      const node = button('', `ghost ward${on ? ' on' : ''}${premium ? ' lux' : ''}`, () => {
        // On small tiles show the full name and exact price before spending play money.
        if (mine) equip()
        else pieceDetails(pc, node, equip)
      })
      node.dataset.piece = pc.id
      node.dataset.price = String(pc.usd)
      node.setAttribute('aria-label', [pc.label, on ? 'Wearing' : mine ? (pc.usd ? 'Owned' : 'Free') : `${money(pc.usd)} in play money`].join(' · '))
      if (mine) node.setAttribute('aria-pressed', String(on))
      else node.setAttribute('aria-haspopup', 'dialog')
      const sw = document.createElement('i'); sw.innerHTML = garment(pc.kind ?? pc.slot, pc.label, `#${pc.hex.toString(16).padStart(6, '0')}`)
      const pr = document.createElement('small'); pr.textContent = on ? 'Wearing' : mine ? (pc.usd ? 'Owned' : '') : money(pc.usd).replace(/\.00$/, '')
      // Clothes are shown on the real figure that wears them (a studio photograph), not as an icon.
      // Jewellery is shown as the piece itself: a studio render of the watch, ring, necklace or earrings.
      const jewelArt = pc.kind && pc.kind !== 'cap' && pc.kind !== 'shades'
      const shot = jewelArt ? null : shotFor(pc, lady)
      if (jewelArt) {
        node.classList.add('photo', 'jewel')
        const photo = itemPic(`jw:${pc.id}`)
        // The shared showroom has no jewellery fallback of its own; retain the original
        // wardrobe SVG until the photograph arrives (or permanently in map mode).
        if (!photo.querySelector('img')) photo.replaceChildren(...Array.from(sw.childNodes))
        sw.replaceChildren(photo)
      } else if (shot) {
        node.classList.add('photo')
        const img = document.createElement('img'); img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'
        const show = (url: string) => { img.src = url; sw.replaceChildren(img) }
        const have = lookShot(shot.key, shot.model, shot.look, shot.frame, (url) => { if (node.isConnected) show(url) }, shot.extras)
        if (have) show(have)
      }
      node.append(sw); if (pr.textContent) node.append(pr)
      node.title = [pc.label, pc.note].filter(Boolean).join(' · ')
      return node
    }
    const collections: Collection[] = []
    const rail = (title: string, list: Piece[], premium: boolean) => {
      if (list.length) collections.push({ title, list, premium })
    }
    const all = PIECES.filter((x) => mineOf(x) && !x.pass)
    const by = (slot: Slot, paid: boolean) => all.filter((x) => x.slot === slot && !x.kind && (x.usd > 0) === paid)
    const passPieces = PIECES.filter((x) => mineOf(x) && x.pass)
    rail('Everyday looks', by('look', false), false)
    rail('Tops & dresses', by('top', false), false)
    rail('Trousers', by('bottom', false), false)
    rail('Shoes', by('shoes', false), false)
    rail('Accessories', all.filter(x => x.slot === 'acc' && !x.usd), false)
    const lux = document.createElement('details'); lux.className = 'bt-extras'
    lux.append(Object.assign(document.createElement('summary'), { textContent: 'Featured bundles & makeup' }))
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
    const premium = [...all, ...passPieces].filter(x => x.usd > 0)
    const premiumRail = (title: string, slot: Slot) => rail(title, premium.filter(x => x.slot === slot), true)
    premiumRail('Everyday looks', 'look')
    premiumRail('Tops & dresses', 'top')
    premiumRail('Trousers', 'bottom')
    premiumRail('Shoes', 'shoes')
    rail('Accessories', [starterChain, ...premium.filter(x => x.slot === 'acc')], true)

    const mo = getMorph()
    const updateLook = (change: Parameters<typeof setMorph>[0]) => {
      setMorph(change)
      hooks.onStyle()
      saveLookSoon()
      redrawOutfit()
    }
    const slider = (label: string, key: 'h' | 'b' | 'f', min: number, max: number) => {
      const row = document.createElement('label'); row.className = 'morph-row'
      const text = document.createElement('span'); text.textContent = label
      const r = document.createElement('input'); r.type = 'range'; r.min = String(min); r.max = String(max); r.step = '0.01'; r.value = String(mo[key] ?? 1)
      r.setAttribute('aria-label', label)
      const value = document.createElement('output'); value.setAttribute('aria-hidden', 'true')
      const paint = () => { value.textContent = Math.round(Number(r.value) * 100) + '%'; r.setAttribute('aria-valuetext', value.textContent) }
      r.oninput = () => { updateLook({ [key]: Number(r.value) }); paint() }
      paint()
      row.append(text, r, value); return row
    }
    const looks = document.createElement('details'); looks.className = 'looks-more'
    const lsum = document.createElement('summary'); lsum.textContent = 'Body, face, hair & skin'; looks.append(lsum)
    const shape = document.createElement('div'); shape.className = 'bt-shape'
    shape.append(slider('Height', 'h', 0.92, 1.08), slider('Build', 'b', 0.9, 1.15), slider('Face width', 'f', 0.88, 1.12))
    looks.append(shape, shadePicker('Hair colour', HAIRS, mo.hair, shade => updateLook({ hair:shade.hex })),
      shadePicker('Skin tone', SKIN_TONES, mo.skin, shade => updateLook({ skin:shade.hex })))
    customise.append(looks)
    if (NFT_COLLECTIONS_ENABLED) {
    customise.append(para('Masks', 'kicker'))
    customise.append(para('The collection names from the city list, worn as masks. Each mesh is a Grind District cut. It is not the licensed artwork.', 'muted'))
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
    customise.append(masks, para(worn?.blurb ?? 'No mask. The face is yours.', 'muted'))
    customise.append(para('Collection skins', 'kicker'))
    const slotRows = Object.entries(skinSlots()).map(([id, slot]) =>
      `${slot!.collection}: ${isLicensed(id as MaskId) ? 'licensed face live' : 'awaiting permission (original placeholder)'}`)
    customise.append(para(slotRows.length ? slotRows.join(' · ') : 'Collection slots load with the city.', 'muted'))
    }
    // Swimwear: free, worn automatically in any pool and swapped back for your clothes when you climb out (main.ts).
    {
      let sw: { kind?: string; color?: number; color2?: number } = {}
      try { sw = JSON.parse(localStorage.getItem('gd.swimwear') ?? '{}') as typeof sw } catch { /* default */ }
      if (sw === null || typeof sw !== 'object' || Array.isArray(sw)) sw = {}
      const section = document.createElement('section'); section.className = 'bt-swim'
      const layout = document.createElement('div'); layout.className = 'bt-swim-layout'
      const sample = document.createElement('div'); sample.className = 'bt-swim-sample'
      const cuts = document.createElement('div'); cuts.className = 'bt-swim-cuts'
      const shades = document.createElement('div'); shades.className = 'tabs swatches'
      const cutChoices: Array<[string, HTMLButtonElement]> = []
      const shadeChoices: Array<[number, HTMLButtonElement]> = []
      const colorHex = (n: number) => '#' + (n & 0xffffff).toString(16).padStart(6, '0')
      const draw = () => {
        const set = sw.kind === 'set'
        const color = typeof sw.color === 'number' ? sw.color : 0x1f6fb2
        const second = typeof sw.color2 === 'number' ? sw.color2 : 0x1c2230
        sample.innerHTML = `<svg viewBox="0 0 64 88" role="img" aria-label="${set ? 'Swim top and leggings preview' : 'Full swimsuit preview'}" stroke="#102522" stroke-width="1.5" stroke-linejoin="round">${set
          ? `<path fill="${colorHex(color)}" d="M20 8 11 12 6 26l12 5 3-8v18h22V23l3 8 12-5-5-14-9-4q-12 14-24 0Z"/><path fill="${colorHex(second)}" d="M21 47h22l5 34H36l-4-20-4 20H16z"/>`
          : `<path fill="${colorHex(color)}" d="m18 9 9 2q1 10 5 10t5-10l9-2v14q-8 11-3 21l8 13-12 18H25L13 57l8-13q5-10-3-21Z"/>`}</svg>`
        for (const [id, b] of cutChoices) {
          const on = (set ? 'set' : 'suit') === id
          b.classList.toggle('primary', on); b.classList.toggle('ghost', !on); b.setAttribute('aria-pressed', String(on))
        }
        for (const [hex, b] of shadeChoices) {
          const on = color === hex
          b.classList.toggle('primary', on); b.classList.toggle('ghost', !on); b.setAttribute('aria-pressed', String(on))
        }
      }
      const keep = (next: typeof sw) => {
        sw = next
        try { localStorage.setItem('gd.swimwear', JSON.stringify(sw)) } catch { /* this visit only */ }
        draw()
        toast('Swimwear saved. You change into it in any pool.')
      }
      for (const [id, label] of [['suit', 'Full swimsuit'], ['set', 'Swim top and leggings']] as const) {
        const b = button(label, 'ghost', () => keep({ ...sw, kind: id }))
        cutChoices.push([id, b]); cuts.append(b)
      }
      for (const [hex, name] of [[0x1f6fb2, 'Ocean'], [0xe0654f, 'Coral'], [0x16181c, 'Black'], [0x169b62, 'Emerald'], [0xf2c230, 'Sunshine'], [0xd9468f, 'Rose']] as const) {
        const b = button('', 'ghost', () => keep({ ...sw, color: hex }))
        b.style.setProperty('background', colorHex(hex), 'important'); b.title = name; b.setAttribute('aria-label', `Swimwear colour ${name}`)
        shadeChoices.push([hex, b]); shades.append(b)
      }
      draw()
      layout.append(sample, cuts)
      section.append(para('Swimwear · free', 'kicker'), layout, shades, para('Worn automatically in pools.', 'muted'))
      customise.append(section)
    }
    wrap.append(browseWardrobe(wardrobe, collections, card, newShootBatch, customise, lux, pc => pc === starterChain ? save.luxury : owns(pc.id)))
    const shop = frame('Boutique', stack(tabs, wrap, liabilities))
    shop.classList.add('bt-shop')
    return shop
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
      else if (v.kind === 'phone' || v.kind === 'laptop') acts.append(deviceButton(v.kind === 'phone' ? 'phone' : 'desktop'))
      else if (WEARABLE.has(v.id)) {
        const on = wornGadgets().includes(v.id)
        acts.append(button(on ? `Take off the ${v.label.toLowerCase()}` : `Wear the ${v.label.toLowerCase()}`, on ? 'ghost' : 'primary', () => { setGadgetWorn(v.id, !on); hooks.onStyle(); finish(on ? `${v.label} off.` : `${v.label} on. You can see it on your character.`); open('gadgets') }))
      } else acts.append(button(`${v.label} · owned`, 'primary', () => finish(`The ${v.label.toLowerCase()} is already yours.`)))
      const existing = itemPic(v.id, v.label, { nameplate: false })
      const showcase = __STUDIO_TITLE__ ? studioDeviceProduct(v.id) : null
      if (showcase) {
        card.classList.add('studio-device-product')
        existing.hidden = true
      }
      card.append(showcase ?? existing, head, para(v.blurb, 'muted'), acts)
      if (showcase) card.append(existing)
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
    const practice = document.createElement('section'); practice.className = 'gadget-card gadget-training'
    const practiceActions = document.createElement('div'); practiceActions.className = 'gadget-acts'
    const launch = button('Try cold wallet', 'ghost', async () => {
      if (launch.disabled) return
      launch.disabled = true
      try {
        const { openWalletTraining } = await import('./walletTrainingEntry.ts')
        if (launch.isConnected) openWalletTraining('cold',() => { if (launch.isConnected) launch.focus() })
      } catch { finish('Training did not open. Try again.') }
      finally { launch.disabled = false }
    })
    practiceActions.append(launch)
    const sample = document.createElement('div'); sample.className = 'gadget-training-sample'
    sample.innerHTML = '<svg viewBox="0 0 96 60" role="img" aria-label="Sample Grind Key training device"><rect x="3" y="8" width="82" height="44" rx="13" fill="#112e27" stroke="#4c8f74" stroke-width="2"/><path d="M85 24h7v12h-7" fill="#929f94"/><rect x="12" y="19" width="40" height="22" rx="5" fill="#cdf4d9"/><path d="m24 30 5 5 10-10" fill="none" stroke="#056248" stroke-width="3"/><circle cx="62" cy="30" r="4" fill="#b8c4b4"/><circle cx="74" cy="30" r="4" fill="#b8c4b4"/></svg>'
    const intro = stack(para('Grind Key · demo device', 'kicker'), para('Free practice. No wallet connection.', 'muted'))
    sample.append(intro)
    practice.append(sample, practiceActions)
    wrap.append(practice)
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
      card.append(itemPic(drone.id, drone.label, { nameplate: false }), head, para(drone.blurb, 'muted'), acts)
      wrap.append(card)
    }
    wrap.append(para('Phones, computers and accessories', 'kicker'))
    for (const v of VEHICLES.filter((x) => x.kind === 'phone' || x.kind === 'laptop' || x.kind === 'accessory')) wrap.append(...shopItem(v, 'gadgets'))
    wrap.append(advice())
    const card = frame('Gadgets', wrap)
    card.classList.add('gadget-display')
    return card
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
    const identity = stack(nameLabel, userLabel)
    identity.className = 'pref-identity'
    const provider = stack(para('Signed in with', 'kicker'), how)
    provider.className = 'pref-provider'
    nameError.setAttribute('role', 'status')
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
        setUiLight(on)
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
          'Your age path, display preferences and independent private practice portfolio stay. To test a genuinely new guest, use a new browser session. This is separate from Delete my account.',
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
              const oldSlot = (await import('./state.ts')).slotKey()
              const ok = await l.deleteAccount()
              if(ok) { (await import('./portfolioEvidence.ts')).deletePracticeEvidence(oldSlot); try { localStorage.removeItem(oldSlot+'.careerAssignments.v1'); localStorage.removeItem(oldSlot+'.financialLadder.v1') } catch {} }
              if (!ok) { toast('Could not delete. Sign in again and retry.'); return }
              toast('Account and data deleted.')
            })
          },
        })
      }))
    } else {
      accountRow.append(button('Sign in', 'ghost', () => { close(); void import('./login.ts').then((l) => l.openLogin()) }))
    }
    soundRow.classList.add('pref-sound')
    notifyRow.classList.add('pref-alerts')
    schedule.classList.add('pref-schedule')
    accountRow.classList.add('pref-login')
    const activeLabel = (group: HTMLElement) => group.querySelector('.primary')?.textContent ?? ''
    const themeRow = settingsRow('Theme', theme, 'quick')
    const language = settingsRow('Language', languagePicker(), 'quick')
    const time = screenTimeBox()
    const appearance = document.createElement('section')
    appearance.className = 'pref-appearance'
    const appearanceTitle = document.createElement('h3')
    appearanceTitle.id = 'pref-appearance-title'
    appearanceTitle.textContent = 'Appearance'
    appearance.setAttribute('aria-labelledby', appearanceTitle.id)
    if (__STUDIO_TITLE__) appearance.append(appearanceTitle, themeRow)
    const weather = button('Seasons & climate', 'ghost pref-climate-launch', () => {
      const restoreClimateSettings = rememberSettings(sheet)
      open('climate-look', { fromClimate: 'settings', restoreClimateSettings })
    })
    const body = stack(
      ...(__STUDIO_TITLE__ ? [time, appearance, language] : [themeRow, language, time]),
      settingsGroup('account', 'Account', [signedIn ? 'Signed in' : 'Guest'],
        identity, nameError, provider, accountRow,
        para('Sign-in stays until you sign out or delete the account. Reset only clears game progress.', 'muted'),
        reset,
        para('Grind is in-game currency only. Nothing on-chain moves here.', 'muted'),
      ),
      settingsGroup('city', 'GN time', [activeLabel(times), 'Map'],
        settingsRow('GN time', times, 'four'),
        para('Choose your GN time. The city stays open in all three.', 'muted'),
        settingsRow('Map', maps),
        ...(__STUDIO_TITLE__ ? [weather] : []),
      ),
      settingsGroup('graphics', 'Graphics', [activeLabel(graphics), 'Performance'],
        settingsRow('Graphics', graphics, 'three'),
        para(({
          low: 'Low: fastest. Plain resolution, 3 street lights, no shadows or effects. Best for mid-range phones.',
          medium: 'Medium: sharper, 4 street lights, soft effects. Shadows on computers.',
          high: 'High: sharpest, every street light and glow, full shadows on computers.',
        } as const)[save.graphics], 'muted'),
        settingsRow('Performance', liteRow, 'three'),
        para(({
          auto: liteOn()
            ? 'Auto chose Light for this device: the city draws at 1x with one street light, fewer far-away people and cars, and no wind in the trees, so it stays smooth.'
            : 'Auto: full detail for this device. If frames run slow it holds a steady pace, then lowers Graphics a step, then switches to Light.',
          on: 'Light: smoothest on any phone or computer. The city draws at 1x with one street light, fewer far-away people and cars, and no wind in the trees.',
          off: 'Full: every detail your Graphics setting allows. Sharpness still eases off a little while frames run long, so the city does not freeze.',
        } as const)[litePref()] + ' Edge smoothing changes after a reload.', 'muted'),
      ),
      settingsGroup('controls', 'Controls', ['Comfort', 'Driving keys'],
        controlsSetting(),
        para('Driving keys', 'kicker'),
        driveAlphaRow(),
        para('How see-through the gas, brake, horn and stick are while you drive, so they cover less of the road.', 'muted'),
        settingsRow('Comfort', comfort),
        para('Keyboard', 'kicker'),
        para('WASD or arrows walk. Shift runs. Drag looks. Scroll zooms. E enters. Q and R turn your body. V switches first and third person in homes and places. M opens the map, H goes home, Enter chats, Esc closes this. On a phone, the camera key at the top right has the same moves.', 'muted'),
      ),
      settingsGroup('sound', 'Sound', ['Music', 'Tour with Zahra'],
        soundRow,
        para('Music starts with your first tap and city sound plays in the streets. Turn either off here.', 'muted'),
      ),
      settingsGroup('voice', 'Voice chat', ['Mic test'], voiceBox),
      settingsGroup('alerts', 'Notifications', [notificationsOn() ? 'On' : 'Off'], notifyRow, schedule),
      settingsGroup('support', 'Support', ['Install app', 'Privacy', 'About'],
        button('Privacy choices', 'ghost', openPrivacySettings),
        installControl('ghost'),
        para('Install from a supported browser. Gameplay and account features require a connection; offline study is not recorded.', 'muted'),
        support,
        ...(NEAR_ENABLED ? [hunt, para('NEAR Hunt is the NEAR hackathon\'s community board. Upvotes and comments need a NEAR mainnet account.', 'muted')] : []),
        button('About this city', 'ghost', () => open('about')),
        founderLinks(),
      ),
    )
    body.classList.add('preferences')
    if (__STUDIO_TITLE__) body.classList.add('studio-preferences')
    const card = frame('Settings', body)
    card.classList.add('glass-sheet', 'settings-glass')
    return card
  }

  const renderSimple = (title: string, nodes: HTMLElement[]): HTMLElement => frame(title, stack(...nodes))
  const guidedDesk = (area: ZahraArea, title: string, nodes: HTMLElement[]): HTMLElement => {
    const body = stack(...nodes)
    body.prepend(createZahraGuide(area, body).el)
    return frame(title, body)
  }

  const travelPicker = () => {
    const by = (() => { try { return localStorage.getItem('gd.travelBy') ?? 'quick' } catch { return 'quick' } })()
    const travelRow = document.createElement('div'); travelRow.className = 'tabs travel-by' + (__STUDIO_TITLE__ ? ' studio-travel-by' : '')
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
        const unit=__STUDIO_TITLE__&&getSave().signedUp?homeUnit(getSave().username):null
        return renderSimple('Your house', [
          ...(unit?[para(unit.label,'kicker'),para('Your own private room. The unit reference identifies your home; inviting someone still uses the existing visit controls.','muted')]:[]),
          para(__STUDIO_TITLE__ ? 'Your furnished starter home has a living area, bedrooms, a kitchen, bathroom, desk and closet.' : 'Front room, a desk, and a closet.'),
          para(claimed ? 'Your free key is claimed. Visit your home whenever you like.' : 'This home is free. Claim your key once to make it yours.'),
          ...(__STUDIO_TITLE__ && hooks.goSpot ? [button('Go home', 'primary', () => hooks.goSpot?.('yours'))] : []),
          ...(!claimed || !__STUDIO_TITLE__ ? [button(claimed ? 'The room is yours' : 'Claim the room', __STUDIO_TITLE__ ? 'ghost' : 'primary', () => {
            const outcome = claimHouse()
            finish(outcome.message)
            open('house', { house: 'yours' })
          })] : []),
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
        return renderSimple('Course notes', [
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
      case 'homes': {
        const save = getSave()
        const unit = isAccountBound() && currentRecapPlayer() && save.signedUp ? homeUnit(save.username) : null
        const realty = renderSimple('Grind Realty', homesNodes({ para, button, finish: (m) => finish(m), reopen: () => open('homes'),
          ...(__STUDIO_TITLE__ ? { starter: { label: unit?.label ?? 'Your city room', claimed: save.houseClaimed, open: () => open('house', {house:'yours'}), goHome: hooks.goSpot ? () => hooks.goSpot?.('yours') : undefined } } : {}) }))
        realty.classList.add('realty-sheet')
        return realty
      }
      case 'market':
        return guidedDesk('market', 'Market hall', marketNodes({ para, button, finish: (m) => finish(m), reopen: () => open('market') }))
      case 'society':
        return renderSimple('Etiquette House', [...masterclassNodes({ para, button, finish: (m) => finish(m) }), ...societyNodes({ para, button, finish: (m) => finish(m) })])
      case 'race':
        return renderSimple('Raceway', raceNodes({ para, button, finish: (m) => finish(m) }))
      case 'cards':
        return guidedDesk('creator', "Collectors' Gallery", cardNodes({ para, button, finish: (m) => finish(m), reopen: () => open('cards') }))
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
        try { cvFirst = !localStorage.getItem(slotKey() + '.cvSeen'); if (Object.values(getSave().skills).some((k) => k?.passed)) localStorage.setItem(slotKey() + '.cvSeen', '1') } catch { /* private mode */ }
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
        const studioPickup = __STUDIO_TITLE__ && !SHOW_GRANT_CAFE
        const water = button('Glass of water · free', 'ghost', () => {
          finish(orderWater().message)
          open('cafe')
        })
        if (studioPickup) {
          water.classList.add('dish-water')
          void import('./menuArt.ts').then((m) => water.prepend(m.dishIcon('water', 32, true)))
        }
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
            void import('./menuArt.ts').then((m) => { const id = m.DISH_FOR_LABEL[it.label]; if (id) pic.append(m.dishIcon(id, studioPickup ? 46 : 64, studioPickup)) })
            return row
          }),
          water,
        ]
        if (studioPickup) {
          const board = document.createElement('details')
          board.className = 'climate-explainer mcg-market-board'
          const label = document.createElement('summary')
          label.textContent = read ? 'Market board · read today' : 'Today’s market board'
          board.append(label, ...boardNodes)
          const sheet = renderSimple('McGrind · Order & pick up', [
            para('Coffee, boba and snacks. Pay with in-game cash.', 'climate-intro'), marketManagerCard(), ...menuNodes, board,
          ])
          sheet.classList.add('climate-compact', 'mcg-pickup-compact')
          return sheet
        }
        return renderSimple(SHOW_GRANT_CAFE ? 'Grind Café ☕' : 'McGrind coffee bar ☕', [
          para(SHOW_GRANT_CAFE ? 'Coffee, a seat by the window, and today’s market talk. Learn to tell news from noise.' : 'Coffee, boba and a bite at the McGrind hatch, and today’s market talk. Learn to tell news from noise.'),
          ...(SHOW_GRANT_CAFE ? [...boardNodes, ...menuNodes] : [...menuNodes, ...boardNodes]),
          marketManagerCard(),
          para('Market talk is not advice. Practice only.', 'muted'),
        ])
      }
      case 'house':
        return renderHouse()
      case 'city': {
        const m = hooks.satMap?.()
        const nodes = districtMapNodes(button, {
          city: m ? { url: m.url, limit: m.limit, pins: m.pins.filter(p=>!/graduation/i.test(p.title)).map(p=>p.id==='art-gallery'?{...p,title:'NFT Art Gallery'}:p), me: m.me } : undefined,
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
        const visitNFTGallery = () => { close(); window.dispatchEvent(new CustomEvent('gd:home', {detail:{op:'enter',id:'gallery',viewing:true}})) }
        shortcuts.append(button('NFT Art Gallery', 'ghost', visitNFTGallery))
        shortcuts.append(button('Players & home invites', 'ghost', () => {close();window.dispatchEvent(new Event('gd:players'))}))
        shortcuts.append(button('Park', 'ghost', () => hooks.goFar?.('park')))
        shortcuts.append(button('City overview · 3D', 'ghost', () => window.dispatchEvent(new Event('gd:city-overview'))))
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
        const searchGroup=document.createElement('div'); searchGroup.className='map-search-group'; searchGroup.append(tools,shortcuts)
        const entry = (text: string, tip: string, go: () => void) => { const row = document.createElement('div'); row.className = 'map-entry'; const name = button(text, 'ghost', go); name.title = tip; row.append(name); return row }
        // Which way from the plaza (north is -z, east is +x), in the guide's own words.
        const compass = (x: number, z: number) => Math.hypot(x, z) < 14 ? 'Center' : ['North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'][((Math.round(Math.atan2(x, -z) / (Math.PI / 4)) % 8) + 8) % 8]!
        const placeRows = () => [
          entry('Grind Art Gallery · NFT art, collections, glass lift', 'Enter the free three-floor waterfront NFT museum', visitNFTGallery),
          entry('Players · online, friends, home invites', 'Find online players and invite them to your home', () => {close();window.dispatchEvent(new Event('gd:players'))}),
          ...GUIDE.filter(stop=>!/graduation/i.test(stop.title)).map((stop) => entry(`${stop.title} · ${stop.where}`, stop.text, () => hooks.travel?.(stop.title, false))),
          ...[...(m?.pins ?? []), ...(m?.more ?? [])].filter((pin) => pin.id && !/graduation/i.test(pin.title) && pin.id!=='art-gallery').map((pin) => pin.id!.startsWith('metro-')
            ? entry(`${pin.title.replace('Metro · ', '')} · Metro stop, ${compass(pin.x, pin.z).toLowerCase()}`, pin.title, () => hooks.goSpot?.(pin.id!))
            : entry(`${pin.title} · ${compass(pin.x, pin.z)}`, pin.title, () => hooks.goSpot?.(pin.id!))),
          ...farPlaceRows(button, (p) => hooks.goFar?.(p.area, p.at, p.title)),
        ]
        const card = renderSimple('City map', [
          ...(document.body.classList.contains('city-guided')
            ? [button('Go to Campus', 'primary', () => hooks.travel?.('Campus', false))]
            : []),
          ...travelPicker(),
          searchGroup, nodes[0]!, nodes[1]!, empty,
        ])
        card.classList.add('city-map-sheet')
        shortcuts.setAttribute('aria-label', 'Popular places')
        filterPlaces()
        return card
      }
      case 'diploma':
        return renderSimple('Graduation 🎓', diplomaNodes({ para, button }, () => { close(); window.dispatchEvent(new CustomEvent('gd:home', { detail: { op: 'enter', id: 'grad', viewing: true } })) }))
      case 'climate-look': {
        const card = renderSimple('Seasons & climate', climateNodes({ para, button }, close, () => {
          if (fromClimate === 'settings') open('settings', { restoreClimateSettings })
          else open('climate')
        }))
        card.classList.add('climate-compact')
        return card
      }
      case 'climate': {
        // The Carbon desk: what a carbon credit is, the three questions a good one answers, and a practice pledge
        // to one of three projects, each explained with the check to make.
        const pledged = getSave().dailies.climate
        const ABOUT: Record<string, [string, string]> = {
          mangrove: ['Mangrove forests on the coast lock carbon in their roots and mud, and shield the shore from storms.', 'Check: is the forest really protected, and who counts it?'],
          stoves: ['Cleaner cookstoves burn less wood and charcoal, so homes breathe cleaner air and fewer trees are cut.', 'Check: are the stoves used every day, or left in a cupboard?'],
          trees: ['Trees planted along the roads take in carbon as they grow and cool the street.', 'Check: will they still be standing in twenty years?'],
        }
        const creditDetails = document.createElement('details')
        creditDetails.className = 'climate-explainer'
        const creditTitle = document.createElement('summary')
        creditTitle.textContent = 'How carbon credits work'
        creditDetails.append(creditTitle,
          para('A carbon credit represents one tonne of carbon dioxide kept out of the air or removed from it. Companies can buy credits to balance emissions they haven’t cut.'),
          para('Ask what was cut, who measured it, and whether it would have happened without the money.'))
        const projects = PROJECTS.map((project) => {
          const [what, check] = ABOUT[project.id] ?? ['', '']
          const action = button(pledged ? 'Pledged today' : `Pledge ${money(CLIMATE_USD)}`, pledged ? 'ghost' : 'primary', () => {
            const outcome = pledge(project.name)
            finish(outcome.message, outcome.rankedUp)
            open('climate')
          })
          const blurb = document.createElement('small'); blurb.textContent = what
          const prompt = document.createElement('small'); prompt.className = 'co2-check'; prompt.textContent = check
          if (__STUDIO_TITLE__) {
            const details = document.createElement('details')
            details.className = 'climate-explainer carbon-project'
            details.setAttribute('name', 'carbon-project')
            const title = document.createElement('summary'); title.textContent = project.name
            if (pledged) (action as HTMLButtonElement).disabled = true
            details.append(title, blurb, prompt, action)
            return details
          }
          const legacy = document.createElement('div'); legacy.className = 'co2-card'
          const title = document.createElement('strong'); title.textContent = project.name
          legacy.append(title, blurb, prompt, action)
          return legacy
        })
        if (__STUDIO_TITLE__) {
          const mentor = document.createElement('details')
          mentor.className = 'climate-explainer'
          const mentorTitle = document.createElement('summary'); mentorTitle.textContent = 'Ask Zahra'
          const mentorBody = stack(advice())
          const projectList = stack(...projects)
          projectList.classList.add('carbon-projects')
          mentorBody.prepend(createZahraGuide('climate', mentorBody).el)
          mentor.append(mentorTitle, mentorBody)
          const card = renderSimple('Carbon Desk', [
            para('Explore what changes our climate and how to protect the places we live.', 'climate-intro'),
            button('Seasons & climate', 'primary climate-launch', () => open('climate-look', { fromClimate: 'climate' })),
            para(pledged ? 'Practice pledge made today' : `Practice pledge · ${money(CLIMATE_USD)} in-game`, 'kicker carbon-pledge-label'),
            projectList, creditDetails, mentor,
          ])
          card.classList.add('climate-compact', 'carbon-desk-compact')
          return card
        }
        return guidedDesk('climate', 'Carbon desk', [
          para('Learn how carbon credits work, then make a practice pledge.', 'kicker'),
          para('A carbon credit is a certificate that says one tonne of carbon dioxide was kept out of the air, or taken out of it. Companies buy them to balance pollution they cannot cut yet.'),
          para('A good credit answers three questions: what was cut, who measured it, and would it have happened anyway without the money? A nice logo answers none of them.'),
          para(pledged ? 'You made today’s pledge. Come back tomorrow for another.' : `Pick a project. A practice pledge costs ${money(CLIMATE_USD)} of in-game cash, adds reputation and goes on your portfolio. It does not buy a real credit.`, 'muted'),
          ...projects, advice(),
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
        return guidedDesk('community', 'Influencer row · bounty board', [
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
        return guidedDesk('community', 'Conference centre', [
          para('Grind District Summit · venue, event registration and approved organizer access.'),
          button('Summit registration & hosting', 'primary', () => { void import('./summitDesk.ts').then(m => m.openSummitDesk()) }),
          para('In-game practice programme · fictional events and NPC hosts. Doors open two hours before each one; join to earn in-game cash and reputation.'),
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
          para('Practise with the room:', 'muted'),
          button('Practise in a simulated Space', 'primary', () => { void import('./liveRooms.ts').then((m) => m.openSpacesRoom()) }),
          button('Practise a mock interview', 'ghost', () => { void import('./liveRooms.ts').then((m) => m.openInterviewRoom()) }),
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
          online.textContent = n > 0 ? `${n} AI agent${n === 1 ? ' is' : 's are'} in the city right now (${reg} registered). Each one wears an AI agent label.` : `No registered agents are in the city right now (${reg} registered). Builders can bring one in from the title screen: Agents.`
        }).catch(() => { online.textContent = 'Registered robots wear a clear AI agent label. The Agents page on the title screen shows how.' })
        return guidedDesk('robot', __STUDIO_TITLE__ ? 'AI agent safety notice' : 'Unit 4', [
          para(__STUDIO_TITLE__ ? 'Unit 4 is a training example, not a roaming resident. Real registered agents use dedicated humanoid robot avatars.' : 'I am Unit 4, the city’s labelled agent. I greet new arrivals and explain how agents work here.', 'kicker'),
          online,
          para(__STUDIO_TITLE__ ? 'Example label: AI agent · Haven. A human avatar is not an agent. Only registered or linked AI agents use the robot skins.' : 'This is an agent. The label says so. Agents attach to robots, not to people.'),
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
      case 'about': {
        const card = frame('About Grind District', aboutCity({
          campus: () => open('learn'),
          lab: () => { void runLab('risk', true) },
          map: () => open('city'),
          cv: () => open('profile'),
        }))
        card.classList.add('about-city')
        return card
      }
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
    const returningToProfile = panel === 'profile' && previous !== 'profile' ? profileReturn : null
    if (previous === 'profile' && ['settings', 'house', 'homes', 'dealer'].includes(panel)) {
      const focus = document.activeElement?.closest<HTMLElement>('[data-profile-section]')
      profileReturn = { scroll: sheet.scrollTop, cardScroll: sheet.querySelector<HTMLElement>('.profile-folio')?.scrollTop ?? 0, section: focus?.dataset.profileSection }
    } else if (panel === 'profile' || (previous !== panel && !['settings','house','homes','dealer','climate-look'].includes(panel))) {
      profileReturn = null
    }
    if(previous==='learn')leaveLesson()
    const refocus = previous !== panel || sheet.contains(document.activeElement)
    if (!previous) sheetReturnFocus = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null
    const restoreSettings = panel !== 'settings' ? undefined
      : previous === panel ? rememberSettings(sheet)
      : previous === 'climate-look' ? extra?.restoreClimateSettings : undefined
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
    storyHold = extra?.storyId ?? null
    memeHold = !!extra?.memeHistory
    initialDesk = extra?.desk ?? 'spot'
    startClip = extra?.startClip ?? 0
    fromClimate = extra?.fromClimate ?? 'climate'
    restoreClimateSettings = panel === 'climate-look' ? extra?.restoreClimateSettings : undefined
    autoplayFirstLesson = __STUDIO_TITLE__ && panel === 'learn' && extra?.course === 'internet' && extra.autoplayFirstLesson === true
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
    if (__STUDIO_TITLE__ && panel === 'profile' && extra?.studioCertificates) {
      mountStudyDesk(drawn, drawn.firstElementChild as HTMLElement, 'certificates')
      const disclosure = drawn.querySelector<HTMLDetailsElement>('details[data-profile-section=cv]')
      const layout=drawn.querySelector<HTMLElement>('.folio-layout')
      // Certificates are their own focused workspace, not a squeezed dashboard
      // nested inside the Profile's two-column layout. The original Profile is still available.
      if (disclosure&&layout) {
        drawn.classList.add('studio-certificates')
        const title=drawn.querySelector('#sheet-title');if(title)title.textContent='Certificates'
        disclosure.open=true
        layout.replaceChildren(disclosure,button('Open my profile','ghost',()=>open('profile')))
      }
    }
    sheet.replaceChildren(drawn)
    if(panel==='profile'&&extra?.studyRhythm){const rhythm=drawn.querySelector<HTMLDetailsElement>('details[data-profile-section="study-rhythm"]');if(rhythm){const parent=rhythm.parentElement?.closest<HTMLDetailsElement>('details.pfold-group');if(parent)parent.open=true;rhythm.open=true;requestAnimationFrame(()=>rhythm.scrollIntoView({block:'nearest'}))}}
    // Visiting a place can earn its collectible card (cards.ts).
    if (previous !== panel) window.setTimeout(() => { try { checkCards(panel) } catch { /* cards are optional */ } }, 300)
    if (refocus) {
      const closeButton = sheet.querySelector('.studio-study-head > button:last-child') ?? sheet.querySelector('.sheet-head > button:last-child') ?? sheetKeys()[0]
      // preventScroll: focusing must not force a scroll-into-view layout while the panel is still settling.
      if (closeButton instanceof HTMLElement) closeButton.focus({ preventScroll: true })
    }
    sheet.scrollTop = 0
    if (returningToProfile) {
      const section = returningToProfile.section
        ? [...drawn.querySelectorAll<HTMLDetailsElement>('details[data-profile-section]')].find(d => d.dataset.profileSection === returningToProfile.section) : null
      if (section) {
        const parent = section.parentElement?.closest<HTMLDetailsElement>('details.pfold-group')
        if (parent) parent.open = true
        section.open = true
      }
      requestAnimationFrame(() => {
        if (current !== 'profile') return
        sheet.scrollTop = returningToProfile.scroll
        drawn.scrollTop = returningToProfile.cardScroll
        section?.querySelector<HTMLElement>('summary')?.focus({preventScroll:true})
      })
    }
    restoreSettings?.(drawn)
    if (restoreSettings && previous === 'climate-look') {
      drawn.querySelector<HTMLButtonElement>('.pref-climate-launch')?.focus({ preventScroll: true })
    }
  }

  if (__STUDIO_TITLE__) window.addEventListener('gd:studio-study', event => {
    const page = (event as CustomEvent<StudyPage>).detail
    if (page === 'campus') { if (current !== 'learn') { if (current) close(); open('learn') } }
    else if (page === 'certificates') { if (current) close(); open('profile', { studioCertificates:true }) }
    else if (page === 'playground' || page === 'trading') {
      if (current) close()
      void runLab('risk', true, page === 'trading' ? { space:'trading' } : undefined)
    }
  })

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast('Copied.')
    } catch {
      toast('Copy was blocked. Select the text instead.')
    }
  }

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && current && !anotherModalOpen()) {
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
