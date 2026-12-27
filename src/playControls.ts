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
function savedPath(key: string | null): Path | null {
  if (!key && guestPath) return guestPath
  try {
    const path = key ? localStorage.getItem(key) : sessionStorage.getItem(GUEST_PATH)
    return path === 'junior' || path === 'teen' || path === 'city' ? path : null
  } catch { return null }
}
export const hasGuestPath = () => !pathKey() && !!savedPath(null)
/** Only the explicitly selected adult guest path can enter the first interactive mission. */
export const isAdultGuestPath = () => !pathKey() && savedPath(null) === 'city'
function remember(key: string | null, path: Path) {
  if (!key) guestPath = path
  try {
    if (key) localStorage.setItem(key, path)
    else sessionStorage.setItem(GUEST_PATH, path)
  } catch {
    // A quota-limited tab may still be able to read an older choice.
    if (!key) try { sessionStorage.removeItem(GUEST_PATH) } catch { /* storage blocked */ }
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
  if (guestPath === 'city' && key && !savedPath(key)) remember(key, 'city')
  endGuestVisit()
})
window.addEventListener('storage', e => {
  if (!e.key || e.key === 'gd.privy.userId' || e.key === 'gd.near.account') endGuestVisit()
})

let choosing: Promise<boolean> | undefined
export function chooseAge(change = false): Promise<boolean> {
  if (choosing) return choosing
  const key = pathKey()
  const saved = change ? null : savedPath(key)
  if (saved === 'city') return Promise.resolve(true)
  choosing = openPath(key, saved).finally(() => { choosing = undefined })
  return choosing
}
async function openPath(key: string | null, saved: Path | null): Promise<boolean> {
  if (saved && saved !== 'city') {
    try {
      const { juniorCampus } = await import('./juniorCampus.ts')
      if (pathKey() === key) juniorCampus(saved === 'teen')
      return false
    } catch { /* Offer a retry if the Campus chunk could not load. */ }
  }
  return new Promise<boolean>(resolve => {
    let enter = false
    const card = document.createElement('dialog')
    card.id = 'age-choice'
    if (__STUDIO_TITLE__) card.classList.add('studio-age-choice')
    card.setAttribute('aria-labelledby','age-label')
    card.innerHTML = '<small>GRIND DISTRICT</small><h2 id="age-label">How old are you?</h2><p></p>'
    const note = card.querySelector('p')!
    note.id = 'age-note'
    card.setAttribute('aria-describedby', note.id)
    note.textContent = key ? 'We’ll remember this path for your account on this device. Change it under More.' : 'Choose a path for this visit. No birthday needed.'
    const action = (label: string, run: () => void, back = false) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      if (__STUDIO_TITLE__) b.classList.add(back?'studio-age-back':'studio-age-path')
      b.onclick = run
      card.append(b)
    }
    const trail = async (path: 'junior' | 'teen') => {
      try {
        const { juniorCampus } = await import('./juniorCampus.ts')
        if (!card.open || pathKey() !== key) return
        juniorCampus(path === 'teen')
        remember(key, path)
        card.close()
      } catch { note.textContent = 'Could not load Campus. Check your connection and try again.' }
    }
    action('Under 13 · Junior Campus', () => void trail('junior'))
    action('13–17 · Teen Campus', () => void trail('teen'))
    action('18+ · Full city', () => {
      if (key === pathKey()) {
        remember(key, 'city')
        enter = true
      }
      card.close()
    })
    action('Back', () => card.close(), true)
    card.onclose = () => { card.remove(); resolve(enter && key === pathKey()) }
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
