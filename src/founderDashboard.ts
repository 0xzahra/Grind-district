import { accessToken, CLAIMED_KEY } from './login.ts'
import './founderDashboard.css'

const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19h16M6 16v-4m6 4V8m6 8V5M4 4v15"/></svg>'
let generation = 0
let listening = false
async function request(op: string) {
  const token = await accessToken()
  if (!token) return null
  const response = await fetch('/api/track?op=' + op, { headers: { authorization: 'Bearer ' + token }, cache: 'no-store' })
  return response.ok ? await response.json() : null
}
function allowed() {
  if (!localStorage.getItem(CLAIMED_KEY)) return Promise.resolve(false)
  return request('founder-access').then(x => x?.allowed === true).catch(() => false)
}
export async function mountFounderShortcut(closeMenu: () => void = () => {}) {
  if (!listening) {
    listening = true
    window.addEventListener('gd-auth-changed', () => {
      document.getElementById('nav-founder')?.remove()
      document.getElementById('studio-founder')?.remove()
      document.getElementById('studio-hud-dock')?.classList.remove('has-founder')
      document.getElementById('founder-dashboard')?.remove()
      void mountFounderShortcut(closeMenu)
    })
  }
  const thisRequest = ++generation
  if (!await allowed() || thisRequest !== generation || !localStorage.getItem(CLAIMED_KEY)) return
  const profile = document.getElementById('nav-profile')
  const dock = document.getElementById('studio-hud-dock')
  const add = (after: Element | null, position: string, classname: string, markup: string) => {
    if (!after || document.getElementById(position)) return
    const b = document.createElement('button')
    b.type = 'button'; b.id = position; b.className = classname; b.setAttribute('aria-label', 'Private founder dashboard')
    b.innerHTML = markup
    b.onclick = () => { closeMenu(); void openDashboard() }
    after.after(b)
  }
  add(profile, 'nav-founder', 'cc-item', '<span class="cc-circle">' + icon + '</span><span class="cc-label">Admin</span>')
  if (dock?.lastElementChild) {
    add(dock.lastElementChild, 'studio-founder', '', icon + '<span>Admin</span>')
    dock.classList.add('has-founder')
  }
}
async function openDashboard() {
  if (document.getElementById('founder-dashboard')) return
  const dlg = document.createElement('dialog')
  dlg.id = 'founder-dashboard'
  const header = document.createElement('header')
  const label = document.createElement('div')
  label.innerHTML = '<small>PRIVATE · READ ONLY</small><h2>Founder dashboard</h2>'
  const close = document.createElement('button')
  close.type = 'button'; close.textContent = 'Close'; close.onclick = () => dlg.close()
  header.append(label, close)
  const body = document.createElement('section'); body.textContent = 'Checking your account…'
  dlg.append(header, body); document.body.append(dlg)
  dlg.addEventListener('close', () => dlg.remove(), { once: true })
  dlg.showModal()
  const data = await request('founder-summary').catch(() => null)
  if (!dlg.isConnected) return
  body.replaceChildren()
  if (!data) { body.textContent = 'Founder access or analytics are unavailable. Sign in with your verified founder account and try again.'; return }
  const heading = (s: string) => { const h = document.createElement('h3'); h.textContent = s; body.append(h) }
  const cards = (values: [string, unknown][], percent = false) => {
    const grid = document.createElement('div'); grid.className = 'founder-cards'
    for (const [k,v] of values) {
      const card = document.createElement('div'), val = document.createElement('strong'), name = document.createElement('small')
      val.textContent = typeof v === 'number' && Number.isFinite(v) ? v.toLocaleString() + (percent ? '%' : '') : 'Not measured'
      name.textContent = k; card.append(val, name); grid.append(card)
    }
    body.append(grid)
  }
  heading('City totals')
  const t = data.totals ?? {}
  cards([['Measured browsers',t.visitors],['Registered accounts',t.accounts],['Learners',t.learners],['Lessons passed',t.lessons],['Certificates issued',t.certificates],['Base mints',t.baseMints]])
  const j = data.journey ?? {}
  heading(data.preview ? 'Retention · available on production' : 'Returning browsers · 14-day window')
  cards([['Day 1',j.retention?.d1],['Day 7',j.retention?.d7],['Day 30',j.retention?.d30]],true)
  heading('First-session journey')
  for (const s of Array.isArray(j.steps) ? j.steps : []) {
    const row = document.createElement('div'); row.className = 'founder-step'
    const title = document.createElement('span'); title.textContent = String(s.label)
    const count = document.createElement('b'); count.textContent = typeof s.reached === 'number' ? s.reached.toLocaleString() : s.reached === '<5' ? '<5' : '—'
    const bar = document.createElement('progress'); bar.max = 100; bar.value = Math.max(0, Math.min(100, Number(s.pct) || 0)); bar.setAttribute('aria-label', String(s.label))
    row.append(title,count); if (typeof s.pct === 'number') row.append(bar); body.append(row)
  }
  const note = document.createElement('p'); note.textContent = 'Counts distinguish browsers, game accounts and issued certificates. Retention requires eligible cohorts; missing values are not zero.'; body.append(note)
}
