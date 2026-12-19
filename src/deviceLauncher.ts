// Owned gadgets open views of the existing city controls. No separate app state or purchase flow.
import { lang, t, type LangId } from './i18n.ts'
import { setUiLight } from './playControls.ts'
import { musicOn, setMusic, musicVolume, setMusicVolume } from './music.ts'
import { VEHICLES } from './logic.ts'
import { getSave, subscribe } from './state.ts'
import './deviceLauncher.css'

type Device = 'phone' | 'desktop'
const layouts = ['phone', 'desktop'] as const
const ownedLayouts = (): Device[] => {
  const owned = getSave().ownedVehicles
  return layouts.filter(layout => VEHICLES.some(item =>
    item.kind === (layout === 'phone' ? 'phone' : 'laptop') && owned.includes(item.id)))
}
type Copy = [phone: string, desktop: string, search: string, empty: string, wallet: string, needs: string, playground: string, gallery: string]
const en: Copy = ['Phone', 'Desktop', 'Search apps', 'No apps found', 'Wallet', 'Needs', 'Playground', 'Gallery']
const words: Record<LangId, Copy> = {
  'en-GB': en, 'en-US': en,
  ar: ['الهاتف', 'سطح المكتب', 'بحث في التطبيقات', 'لا توجد تطبيقات', 'المحفظة', 'الاحتياجات', 'ساحة التدريب', 'المعرض'],
  he: ['טלפון', 'שולחן עבודה', 'חיפוש יישומים', 'לא נמצאו יישומים', 'ארנק', 'צרכים', 'מגרש תרגול', 'גלריה'],
  zh: ['手机', '桌面', '搜索应用', '未找到应用', '钱包', '需求', '练习场', '相册'],
  es: ['Teléfono', 'Escritorio', 'Buscar apps', 'No se encontraron apps', 'Cartera', 'Necesidades', 'Prácticas', 'Galería'],
  ha: ['Waya', 'Kwamfuta', 'Nemo manhaja', 'Ba a sami manhaja ba', 'Jaka', 'Bukatun yau', 'Filin atisaye', 'Hotuna'],
  sw: ['Simu', 'Kompyuta', 'Tafuta programu', 'Hakuna programu', 'Pochi', 'Mahitaji', 'Mazoezi', 'Picha'],
  ja: ['スマホ', 'デスクトップ', 'アプリを検索', 'アプリが見つかりません', 'ウォレット', 'ニーズ', '練習場', 'ギャラリー'],
  ko: ['휴대폰', '데스크톱', '앱 검색', '앱을 찾을 수 없음', '지갑', '필요 사항', '실습실', '갤러리'],
  tr: ['Telefon', 'Masaüstü', 'Uygulama ara', 'Uygulama bulunamadı', 'Cüzdan', 'İhtiyaçlar', 'Alıştırma', 'Galeri'],
  fr: ['Téléphone', 'Bureau', 'Chercher une appli', 'Aucune appli trouvée', 'Portefeuille', 'Besoins', 'Exercices', 'Galerie'],
  pt: ['Telefone', 'Computador', 'Buscar apps', 'Nenhum app encontrado', 'Carteira', 'Necessidades', 'Prática', 'Galeria'],
  hi: ['फ़ोन', 'डेस्कटॉप', 'ऐप खोजें', 'कोई ऐप नहीं मिला', 'वॉलेट', 'ज़रूरतें', 'अभ्यास', 'गैलरी'],
  yo: ['Fóònù', 'Kọ̀ǹpútà', 'Wá ohun èlò', 'Kò sí ohun èlò', 'Àpamọ́', 'Àwọn àìní', 'Ìdánwò', 'Àwòrán'],
  ig: ['Ekwentị', 'Kọmputa', 'Chọọ ngwa', 'Ahụghị ngwa', 'Akpa ego', 'Mkpa', 'Ebe mmụta', 'Foto'],
  fuv: ['Telefon', 'Ordinatir', 'Yiylo jaaɓnirgal', 'Jaaɓnirgal yiytaaka', 'Saaku', 'Katojje', 'Feere ɗembe', 'Nate'],
}

const outlines = {
  phone: 'M8 2.5h8a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2ZM10 18.5h4',
  desktop: 'M4 16V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10M2 17h20l-1 2a2 2 0 0 1-2 1H5a2 2 0 0 1-2-1Z',
  close: 'm6 6 12 12M6 18 18 6',
  controls: 'M3 7h8m5 0h5M3 17h4m5 0h9M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
  theme: 'M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z',
  music: 'M9 17V5l11-2v12M9 17a3 2 0 1 1-6 0 3 2 0 0 1 6 0Zm11-2a3 2 0 1 1-6 0 3 2 0 0 1 6 0Z',
  search: 'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0ZM15.5 15.5l5 5',
  needs: 'M2 12h5l2-5 4.5 10 2-5H22M5 9a7 7 0 0 1 14 0M5 15a7 7 0 0 0 14 0',
  playground: 'M12 3 2 8l10 5 10-5-10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
  wallet: 'M3 7 17 3v4M5 7h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7ZM21 12h-6v4h6',
}
function icon(kind: keyof typeof outlines) {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path')
  svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('aria-hidden', 'true')
  path.setAttribute('d', outlines[kind]); svg.append(path)
  return svg
}
function node<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') {
  const el = document.createElement(tag)
  el.className = cls
  if (text) el.textContent = text
  return el
}
function key(cls: string, fn: () => void) {
  const button = node('button', cls)
  button.type = 'button'
  button.onclick = fn
  return button
}

// Only actual menu destinations plus the existing Gallery key. The overhead fallback
// wires a smaller set. Never surface hidden actions, retired buttons, or sub-actions.
const apps = [
  ['cc-msg', 'jade'], ['cc-bell', 'amber'], ['cc-quests', 'blue'], ['cc-needs', 'rose'],
  ['cc-status', 'ink'], ['nav-chains', 'violet'], ['cc-radar', 'jade'], ['nav-hub', 'blue'],
  ['nav-extras', 'rose'], ['nav-quiz', 'blue'], ['nav-players', 'violet'], ['go-home', 'amber'],
  ['nav-boutique', 'jade'], ['shot', 'amber'], ['cc-keys', 'ink'], ['nav-settings', 'blue'],
  ['cc-career', 'jade'], ['cc-playground', 'violet'], ['nav-profile', 'blue'], ['nav-city', 'rose'],
] as const
const dockIds = new Set(['cc-career', 'cc-playground', 'nav-profile', 'nav-city'])
const flatIds = new Set([...dockIds, 'nav-settings', 'cc-status', 'nav-boutique', 'shot'])

function source(id: string) {
  if (document.body.classList.contains('flat') && !flatIds.has(id)) return
  const el = document.getElementById(id)
  if (el instanceof HTMLButtonElement && !el.matches(':disabled') && !el.closest('[hidden],[aria-disabled="true"]')) return el
}

function showDevice(layout: Device, beforeLaunch?: () => void) {
  if (!ownedLayouts().includes(layout) || document.querySelector('.gd-device[open]')) return
  const [phone, desktop, search, none, wallet, needs, playground, gallery] = words[lang()]
  const names: Record<string, string> = { 'cc-status': wallet, 'cc-needs': needs, 'cc-playground': playground, shot: gallery }
  const dialog = node('dialog', 'gd-device')
  const header = node('div', 'gd-device-bar')
  const brand = node('span', 'gd-device-brand')
  const shrimp = node('img')
  shrimp.src = '/brand/shrimp-new.png'; shrimp.alt = ''; shrimp.width = 20; shrimp.height = 20
  brand.append(shrimp, node('strong', '', 'Grind District'))
  const status = node('div', 'gd-device-status')
  const clock = node('time')
  const shortDate = node('span')
  status.append(shortDate, clock)
  const sensor = node('span', 'gd-device-sensor')
  sensor.setAttribute('aria-hidden', 'true')
  const toggleControls = key('gd-device-controls', () => showControls(controls.hidden === true))
  toggleControls.setAttribute('aria-label', t('Control centre'))
  toggleControls.setAttribute('aria-expanded', 'false')
  toggleControls.setAttribute('aria-controls', 'gd-quick-controls')
  toggleControls.title = t('Control centre')
  toggleControls.append(icon('controls'))
  const swap = key('gd-device-switch', () => {
    const next = layout === 'phone' ? 'desktop' : 'phone'
    if (ownedLayouts().includes(next)) display(next)
  })
  const close = key('gd-device-close', () => dialog.close())
  close.setAttribute('aria-label', t('Close')); close.append(icon('close'))
  header.append(brand, status, swap, sensor, toggleControls, close)
  const body = node('div', 'gd-device-body')
  const widget = node('div', 'gd-device-widget')
  const date = node('span', 'gd-device-date')
  const day = node('span', 'gd-device-day')
  const city = node('strong', 'gd-device-city', 'Grind District')
  const firstDay = new Intl.DateTimeFormat(lang(), { day: 'numeric' })
  const displayDate = new Intl.DateTimeFormat(lang(), { weekday: 'short', month: 'short', day: 'numeric' })
  const displayTime = new Intl.DateTimeFormat(lang(), { hour: 'numeric', minute: '2-digit' })
  const paintTime = () => {
    const now = new Date()
    const localTime = displayTime.formatToParts(now).filter(part => part.type !== 'dayPeriod').map(part => part.value).join('').trim()
    clock.textContent = localTime
    shortDate.textContent = date.textContent = displayDate.format(now)
    day.textContent = firstDay.format(now)
  }
  paintTime()
  widget.append(day, city, date)
  const find = node('label', 'gd-device-find')
  const input = node('input')
  input.type = 'search'; input.placeholder = search; input.autocomplete = 'off'; input.enterKeyHint = 'go'
  input.setAttribute('aria-label', search)
  find.append(icon('search'), input)
  const grid = node('div', 'gd-device-grid'), dock = node('div', 'gd-device-dock')
  const empty = node('div', 'gd-device-empty', none)
  empty.setAttribute('role', 'status')
  const controls = node('section', 'gd-device-quick')
  controls.id = 'gd-quick-controls'; controls.hidden = true
  const controlsHeading = node('h2', '', t('Control centre'))
  controls.setAttribute('aria-label', t('Control centre'))
  const tiles = node('div', 'gd-device-tiles')
  const volume = node('label', 'gd-device-volume')
  const volumeText = node('span', '', t('Music volume'))
  const level = node('input')
  const levelValue = node('output')
  level.type = 'range'; level.min = '0'; level.max = '100'
  level.value = String(musicVolume()); levelValue.value = level.value + '%'
  level.oninput = () => { setMusicVolume(Number(level.value)); levelValue.value = level.value + '%' }
  volume.append(volumeText, levelValue, level)
  const themeBtn = key('gd-device-tile', () => {
    setUiLight(document.documentElement.dataset.ui !== 'light')
    syncControls()
  })
  const themeValue = node('small')
  themeBtn.append(icon('theme'), node('strong', '', t('Theme')), themeValue)
  const note = node('p', 'gd-device-note')
  note.hidden = true; note.setAttribute('role', 'status')
  const musicBtn = key('gd-device-tile', () => {
    if (musicBtn.getAttribute('aria-busy') === 'true') return
    musicBtn.setAttribute('aria-busy', 'true')
    void setMusic(!musicOn()).then(ok => {
      musicBtn.removeAttribute('aria-busy')
      syncControls()
      note.textContent = ok ? '' : t('This browser blocked the music. Tap again.')
      note.hidden = ok
    })
  })
  const musicValue = node('strong')
  musicBtn.append(icon('music'), musicValue)
  function syncControls() {
    const light = document.documentElement.dataset.ui === 'light'
    themeBtn.setAttribute('aria-pressed', String(light))
    themeValue.textContent = t(light ? 'Light' : 'Dark')
    musicBtn.setAttribute('aria-pressed', String(musicOn()))
    musicValue.textContent = t(musicOn() ? 'Music on' : 'Music off')
  }
  tiles.append(themeBtn, musicBtn)
  controls.append(controlsHeading, tiles, volume, note)
  function showControls(show: boolean, restoreFocus = true) {
    toggleControls.setAttribute('aria-expanded', String(show))
    dialog.toggleAttribute('data-controls', show)
    controls.hidden = !show
    body.hidden = show
    if (show) { syncControls(); themeBtn.focus({ preventScroll: true }) }
    else if (restoreFocus) toggleControls.focus({ preventScroll: true })
  }
  const buttons: HTMLButtonElement[] = []
  const badgeUpdates: (() => void)[] = []
  const badges = new MutationObserver(() => badgeUpdates.forEach(update => update()))
  for (const [id, tint] of apps) {
    const target = source(id)
    if (!target) continue
    const label = names[id] || target.querySelector('.cc-label,.cc-btn-label')?.textContent?.trim()
    if (!label) continue
    const app = key('gd-device-app', () => {
      // Re-check availability at activation; the underlying menu remains in charge.
      if (!source(id)) { app.disabled = true; return }
      dialog.close()
      beforeLaunch?.()
      const live = source(id)
      if (live && !live.closest('[inert]')) live.click()
    })
    app.dataset.app = id
    app.setAttribute('aria-label', label); app.title = label
    const tile = node('span', 'gd-device-icon')
    tile.dataset.tint = tint
    const glyph = id === 'cc-needs' ? icon('needs') : id === 'cc-playground' ? icon('playground') :
      id === 'cc-status' ? icon('wallet') : target.querySelector('svg')?.cloneNode(true)
    if (!glyph) continue
    tile.append(glyph)
    // Reuse only public numeric counters or an unread dot. No message previews or balances.
    if (['cc-msg','cc-bell','cc-quests','cc-radar','nav-players'].includes(id)) {
      const syncBadge = () => {
        const n = target.querySelector('.cc-live:not([hidden]),.cc-badge:not([hidden])')?.textContent || ''
        if (/^[1-9]\d?\+?$/.test(n)) tile.dataset.badge = n
        else if (target.classList.contains('has-unread')) tile.dataset.badge = ''
        else delete tile.dataset.badge
      }
      syncBadge()
      badgeUpdates.push(syncBadge)
      badges.observe(target, { childList: true, subtree: true, attributeFilter: ['hidden','class'] })
    }
    app.append(tile, node('span', 'gd-device-label', label))
    buttons.push(app)
    ;(dockIds.has(id) ? dock : grid).append(app)
  }
  function filter() {
    const query = input.value.trim().toLocaleLowerCase(lang())
    dialog.toggleAttribute('data-searching', !!query || document.activeElement === input)
    for (const button of buttons) button.hidden = !button.textContent?.toLocaleLowerCase(lang()).includes(query)
    dock.hidden = !dock.querySelector('button:not([hidden])')
    grid.hidden = !grid.querySelector('button:not([hidden])')
    empty.hidden = !dock.hidden || !grid.hidden
    body.scrollTop = 0
  }
  function display(next: Device) {
    layout = next
    dialog.dataset.device = next
    const destination = next === 'phone' ? desktop : phone
    dialog.setAttribute('aria-label', next === 'phone' ? phone : desktop)
    swap.setAttribute('aria-label', destination); swap.title = destination
    swap.replaceChildren(icon(next === 'phone' ? 'desktop' : 'phone'), node('span', '', destination))
    body.scrollTop = 0
  }
  input.oninput = filter
  input.onfocus = filter
  input.onblur = () => { if (!input.value) dialog.removeAttribute('data-searching') }
  dialog.addEventListener('keydown', event => {
    event.stopPropagation() // Don't move the player, open chat or close the underlying menu.
    if (event.isComposing) return
    if (event.key === 'Escape') {
      event.preventDefault()
      if (!controls.hidden) showControls(false)
      else if (input.value) { input.value = ''; filter(); input.focus() } else dialog.close()
    } else if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      if (!controls.hidden) showControls(false, false)
      input.focus({ preventScroll: true })
    } else if (event.key === 'Enter' && event.target === input) {
      event.preventDefault()
      buttons.find(b => !b.hidden && !b.disabled)?.click()
    }
  })
  body.append(widget, find, grid, empty, dock)
  dialog.append(header, body, controls)
  display(layout); filter()
  document.body.append(dialog); dialog.showModal()
  const timer = window.setInterval(paintTime, 15_000)
  function syncOwnership() {
    const owned = ownedLayouts()
    if (!owned.includes(layout)) { dialog.close(); return }
    swap.hidden = owned.length < 2
  }
  const stopWatching = subscribe(syncOwnership)
  syncOwnership()
  dialog.onclose = () => { stopWatching(); badges.disconnect(); window.clearInterval(timer); dialog.remove() }
}

export function mountDeviceLaunchers(closeShop: () => void) {
  const essentials = document.querySelector('#nav .cc-quad')
  if (essentials && !document.querySelector('.gd-device-row')) {
    const row = node('div', 'gd-device-row')
    row.onclick = event => event.stopPropagation()
    row.onkeydown = event => { if (event.key !== 'Escape') event.stopPropagation() }
    let rendered = ''
    function paint() {
      const owned = ownedLayouts()
      const locale = lang()
      const keyForRow = [locale, ...owned].join(':')
      if (keyForRow === rendered) return
      rendered = keyForRow
      const active = row.contains(document.activeElement)
      const activeLayout = (document.activeElement as HTMLElement | null)?.dataset.launch
      const [phone, desktop] = words[locale]
      row.hidden = !owned.length
      row.replaceChildren()
      for (const type of owned) {
        const button = key('', () => showDevice(type))
        button.dataset.launch = type
        button.setAttribute('aria-haspopup', 'dialog')
        button.append(icon(type), type === 'phone' ? phone : desktop)
        row.append(button)
      }
      if (active) {
        const same = [...row.querySelectorAll('button')].find(b => b.dataset.launch === activeLayout)
        ;(same ?? row.querySelector('button') ?? document.getElementById('rail-toggle'))?.focus()
      }
    }
    paint(); essentials.after(row)
    subscribe(paint)
    window.addEventListener('gd:lang', paint)
  }
  // The shop stays open on cancel. On launch, give the destination its normal
  // Control Centre context, including its existing Back and permission checks.
  return (type: Device) => {
    const button = key('primary', () => showDevice(type, () => {
      closeShop()
      if (document.body.classList.contains('rail-shut') && !document.body.classList.contains('flat')) {
        document.getElementById('rail-toggle')?.click()
      }
    }))
    button.setAttribute('aria-haspopup', 'dialog')
    button.dataset.launch = type
    button.textContent = t('Open') + ' · ' + words[lang()][type === 'phone' ? 0 : 1]
    return button
  }
}
