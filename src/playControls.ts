import './playControls.css'

// Route preference only. Never use this to grant permissions, rewards or account access.
type Path = 'junior' | 'teen' | 'city'
function pathKey() {
  try {
    const id = localStorage.getItem('gd.privy.userId')
    const near = localStorage.getItem('gd.near.account')
    return id ? 'gd.path.' + id : near ? 'gd.path.near:' + near : null
  } catch { return null }
}
const GUEST_PATH = 'gd.guest.path'
let guestPath: Path | null = null
// Fall back only in this tab if the signed-in choice cannot be written to device storage.
let accountPath: { key: string; path: Path } | undefined
function savedPath(key: string | null): Path | null {
  if (!key && guestPath) return guestPath
  if (key && accountPath?.key === key) return accountPath.path
  try {
    const path = key ? localStorage.getItem(key) : sessionStorage.getItem(GUEST_PATH)
    return path === 'junior' || path === 'teen' || path === 'city' ? path : null
  } catch { return null }
}
export const hasGuestPath = () => !pathKey() && !!savedPath(null)
function remember(key: string | null, path: Path) {
  if (!key) guestPath = path
  try {
    if (key) { localStorage.setItem(key, path); accountPath = undefined }
    else sessionStorage.setItem(GUEST_PATH, path)
  } catch {
    // A quota-limited tab may still be able to read an older choice.
    if (key) accountPath = { key, path }
    else try { sessionStorage.removeItem(GUEST_PATH) } catch { /* storage blocked */ }
  }
  window.dispatchEvent(new Event('gd:path-changed'))
}
// Never read a guest's session preference as an account choice. Only an
// explicit adult choice in the current page can travel with immediate signup.
function endGuestVisit() {
  guestPath = null
  try { sessionStorage.removeItem(GUEST_PATH) } catch { /* private browsing */ }
}
if (pathKey()) endGuestVisit()
window.addEventListener('gd-auth-changed', () => {
  const key = pathKey()
  if (accountPath?.key !== key) accountPath = undefined
  if (guestPath === 'city' && key && !savedPath(key)) remember(key, 'city')
  endGuestVisit()
})
window.addEventListener('storage', e => {
  if (!e.key || e.key === 'gd.privy.userId' || e.key === 'gd.near.account') {
    if (accountPath?.key !== pathKey()) accountPath = undefined
    endGuestVisit()
  }
})

let choosing: Promise<Path | null> | undefined
function selectAge(change = false, current?: Path): Promise<Path | null> {
  if (choosing) return choosing
  const key = pathKey()
  const saved = change ? null : savedPath(key)
  if (saved === 'city') return Promise.resolve('city')
  choosing = openPath(key, saved, current).finally(() => { choosing = undefined })
  return choosing
}

// All existing entry and sign-in checks still resolve true only for the full city.
export const chooseAge = (change = false): Promise<boolean> =>
  selectAge(change).then(path => path === 'city')

export async function changeAgeFromTitle(): Promise<void> {
  if (await chooseAge(true)) window.dispatchEvent(new Event('gd-enter-city'))
}

let changingFromYouth: Promise<boolean> | undefined
function changeYouthPath(current: 'junior' | 'teen'): Promise<boolean> {
  if (changingFromYouth) return changingFromYouth
  changingFromYouth = (async () => {
    // Wait until any prior route picker has fully closed. Cancellation leaves the suspended youth activity intact.
    if (choosing) await choosing
    document.querySelector<HTMLElement>('#play')?.focus({ preventScroll: true })
    const next = await selectAge(true, current)
    if (next === 'city') window.dispatchEvent(new Event('gd-enter-city'))
    return next !== null && next !== current
  })().finally(() => { changingFromYouth = undefined })
  return changingFromYouth
}

type YouthCampus = (teen: boolean, options: { changePath: () => Promise<boolean> }) => void
function openYouth(campus: YouthCampus, teen: boolean): void {
  campus(teen, { changePath: () => changeYouthPath(teen ? 'teen' : 'junior') })
}
async function openPath(key: string | null, saved: Path | null, current?: Path): Promise<Path | null> {
  if (saved && saved !== 'city') {
    try {
      const { juniorCampus } = await import('./juniorCampus.ts')
      if (pathKey() !== key) return null
      openYouth(juniorCampus, saved === 'teen')
      return saved
    } catch { /* Offer a retry if the Campus chunk could not load. */ }
  }
  return new Promise<Path | null>(resolve => {
    let selected: Path | null = null
    const card = document.createElement('dialog')
    card.id = 'age-choice'
    card.setAttribute('aria-labelledby','age-label')
    card.innerHTML = '<small class="age-kicker">GRIND DISTRICT</small><h2 id="age-label">How old are you?</h2><p id="age-note"></p><p class="age-status" role="status"></p>'
    const note = card.querySelector<HTMLElement>('#age-note')!
    const status = card.querySelector<HTMLElement>('.age-status')!
    card.setAttribute('aria-describedby', note.id)
    note.textContent = key ? 'We’ll remember this path for your account on this device. Change it under More.' : 'Choose a path for this visit. No birthday needed.'
    const routes: HTMLButtonElement[] = []
    let loading = false
    const action = (path: Path, label: string, detail: string, run: () => void) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'age-route'
      const name = document.createElement('span')
      name.id = `age-route-${path}`
      name.className = 'age-route-name'
      name.textContent = label
      const description = document.createElement('span')
      description.id = `age-route-detail-${path}`
      description.className = 'age-route-detail'
      description.textContent = detail
      b.setAttribute('aria-labelledby', name.id)
      b.setAttribute('aria-describedby', description.id)
      b.append(name, description)
      b.onclick = run
      routes.push(b)
      card.append(b)
    }
    const trail = async (path: 'junior' | 'teen') => {
      if (loading) return
      if (path === current) {
        card.close()
        return
      }
      loading = true
      try {
        status.textContent = 'Opening Campus…'
        routes.forEach(b => { b.disabled = true })
        const { juniorCampus } = await import('./juniorCampus.ts')
        if (!card.open) return
        if (pathKey() !== key) { card.close(); return }
        openYouth(juniorCampus, path === 'teen')
        remember(key, path)
        selected = path
        card.close()
      } catch {
        if (card.open) status.textContent = 'Could not load Campus. Check your connection and try again.'
      } finally {
        loading = false
        routes.forEach(b => { b.disabled = false })
      }
    }
    action('junior', 'Under 13 · Junior Campus', 'Help Ada return a lost bag and keep private details safe.', () => void trail('junior'))
    action('teen', '13–17 · Teen Campus', 'Check a suspicious meetup message and write a safer club update.', () => void trail('teen'))
    action('city', '18+ · Full city', 'Enter the 3D city, take a Web3 lesson and build your game CV.', () => {
      if (loading) return
      if (key === pathKey()) {
        remember(key, 'city')
        selected = 'city'
      }
      card.close()
    })
    const back = document.createElement('button')
    back.type = 'button'
    back.className = 'age-back'
    back.textContent = 'Back'
    back.onclick = () => card.close()
    card.append(back)
    card.onclose = () => { card.remove(); resolve(key === pathKey() ? selected : null) }
    document.body.append(card)
    card.showModal()
  })
}

let transparency=10
function apply(){
  document.documentElement.style.setProperty('--hud-opacity',String(1-transparency/100))
}
try {
  const saved=localStorage.getItem('gd.hudTransparency')
  if(saved&&Number.isFinite(+saved))transparency=Math.max(0,Math.min(70,+saved))
} catch { /* Private browsing */ }
apply()
export function controlsSetting(){
  const label=document.createElement('label')
  label.className='control-setting'
  const title=document.createElement('strong'), slider=document.createElement('input')
  slider.type='range';slider.max='70';slider.min='0';slider.step='5';slider.value=String(transparency)
  const update=()=>{title.textContent='Button transparency · '+transparency+'%';slider.setAttribute('aria-valuetext',transparency+' percent')}
  slider.oninput=()=>{
    transparency=Number(slider.value);apply();update()
    try{localStorage.setItem('gd.hudTransparency',slider.value)}catch{/* session only */}
  }
  update()
  label.append(title,slider)
  return label
}

/** Panel preference shared by the title screen and Settings. City lighting is independent. */
export function setUiLight(light:boolean) {
  if (light) document.documentElement.dataset.ui='light'
  else delete document.documentElement.dataset.ui
  try { localStorage.setItem('gd.ui', light?'light':'dark') } catch { /* session only */ }
}
