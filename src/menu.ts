import { COURSES } from './courses.ts'
import { step as journeyStep } from './journey.ts'
import { GUIDE } from './guide.ts'
import { lessonDisplayTitle } from './lessonDisplayTitle.ts'
import { signUp } from './state.ts'

type Page = 'how' | 'city' | 'courses' | 'credits' | 'agents'

function must<T extends Element>(selector: string): T {
  const node = document.querySelector<T>(selector)
  if (!node) throw new Error(`Missing ${selector}`)
  return node
}

function copy(text: string): HTMLParagraphElement {
  const node = document.createElement('p')
  node.textContent = text
  return node
}

function list(items: Array<{ title: string; text: string }>): HTMLUListElement {
  const node = document.createElement('ul')
  node.className = 'menu-list'
  for (const item of items) {
    const row = document.createElement('li')
    const title = document.createElement('strong')
    title.textContent = item.title
    const detail = document.createElement('span')
    detail.textContent = item.text
    row.append(title, detail)
    node.append(row)
  }
  return node
}


const MCP_URL = new URL('/mcp', location.origin).href
/** Public connection information is independent of optional robot registration. */
function mcpCard(): HTMLElement {
  const card = document.createElement('section')
  card.className = 'mcp-card'
  const kick = document.createElement('p')
  kick.className = 'mcp-kick'
  kick.textContent = 'MCP server'
  const h = document.createElement('h3')
  h.textContent = 'Connect your AI assistant'
  const p = copy('Use a client that supports remote MCP over Streamable HTTP. Read public lessons, city events and market data without signing in.')
  const row = (label: string, value: string) => {
    const r = document.createElement('div')
    r.className = 'mcp-row'
    const code = document.createElement('code')
    code.dataset.noI18n = ''
    code.dir = 'ltr'
    code.tabIndex = 0
    code.textContent = value
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'mcp-copy'
    b.textContent = 'Copy'
    b.setAttribute('aria-label', `Copy ${label.toLowerCase()}`)
    const status = document.createElement('span')
    status.className = 'mcp-copy-status'
    status.role = 'status'
    let reset = 0
    b.onclick = async () => {
      try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable')
        await navigator.clipboard.writeText(value)
        b.textContent = 'Copied'
        status.textContent = `${label} copied.`
      } catch {
        code.focus({ preventScroll: true })
        const range = document.createRange()
        range.selectNodeContents(code)
        const selection = window.getSelection()
        if (selection) { selection.removeAllRanges(); selection.addRange(range) }
        status.textContent = 'Use your device’s Copy command.'
      }
      window.clearTimeout(reset)
      reset = window.setTimeout(() => { b.textContent = 'Copy'; status.textContent = '' }, 3000)
    }
    const l = document.createElement('small')
    l.textContent = label
    r.append(l, code, b, status)
    return r
  }
  const setup = document.createElement('details')
  setup.className = 'mcp-client-setup'
  const heading = document.createElement('summary')
  heading.textContent = 'Claude Code setup'
  setup.append(heading, row('Terminal command', `claude mcp add --transport http grind-district ${MCP_URL}`))
  const more = document.createElement('a')
  more.className = 'mcp-more'
  more.href = '/mcp'
  more.textContent = 'Connection guide and tools'
  card.append(kick, h, p, row('Server address', MCP_URL), setup, more)
  return card
}

function pageBody(page: Page): { title: string; body: HTMLElement } {
  const body = document.createElement('div')
  body.className = 'menu-copy'
  switch (page) {
    case 'how':
      body.append(
        copy('Move: WASD or arrows (Shift runs), or the Move stick on a phone. Drag to look, scroll or pinch to zoom. E or the Enter button opens a door.'),
        copy('Climb: shrimp, crab, fish, dolphin, shark, whale. You rank up by learning and showing up, not by balance.'),
        copy('Courses and CV: pass courses in the learning hall to earn certificates. Pass three and your CV page unlocks to share.'),
        copy('Boutique: open it from the menu to try on bodies, shirts and accessories.'),
      )
      return { title: 'How to play', body }
    case 'city':
      body.append(
        copy('One shared city. No tribe. No continent. Walk any of it.'),
        list(GUIDE.map((stop) => ({ title: `${stop.title} · ${stop.where}`, text: stop.text }))),
      )
      return { title: 'The city', body }
    case 'courses':
      body.append(
        copy('Each course is a short reading and four exercises. Miss one and the hall tells you which idea to reread. A pass files itself. There is nothing to buy.'),
        list(COURSES.map((course) => ({
          title: `${lessonDisplayTitle(course.id)} · ${course.minutes}`,
          text: course.paragraphs[0] ?? '',
        }))),
      )
      return { title: 'Courses', body }
    case 'credits':
      body.append(
        copy('Grind District is made by Zahra.'),
        copy('Signup asks for a name, a username, and a body. The gentleman has blonde hair, glasses, and a grey suit. The lady has long hair and a fitted dress. Both are original. The boutique can change the body later.'),
        // NFT disabled: copy('Masks in the boutique use the names CryptoPunks, Bored Apes, Pudgy Penguins, Azuki, Nodemonkes, and DeGods. The shapes are Grind District cuts, not the licensed artwork.'),
        copy('The city does not run on Solana, and it does not ask for a wallet. A Solidity file in the repository uses the extension .sol. That extension means Solidity, an EVM record. It is not a Solana program, it is not deployed, and the practice ledger is not it.'),
        copy('Market Velocity is the theme. It loops at three minutes and stays paused until you press play.'),
      )
      return { title: 'Credits', body }
    case 'agents': {
      // The MCP card is all most people need. Linking your own robot agent to your account (a claim code) is
      // optional, so it waits folded away underneath.
      const more = document.createElement('details'); more.className = 'mcp-more-box'
      const sum = document.createElement('summary'); sum.textContent = 'Link a robot to your account'
      const slot = document.createElement('div')
      slot.textContent = 'Loading agents…'
      more.append(sum, copy('Optional. Sign in here only to link a robot to your player account. In-city robot actions use the agent’s own credential.'), slot)
      body.append(mcpCard(), more)
      void import('./agent.ts').then((a) => { slot.replaceWith(a.agentJoinForm()) }).catch(() => { slot.textContent = 'Could not load Agents.' })
      return { title: 'AI agents · MCP', body }
    }
    default: {
      const neverPage: never = page
      return neverPage
    }
  }
}

export function hasAccountSession(): boolean {
  try {
    return !!(localStorage.getItem('gd.privy.username') || localStorage.getItem('gd.privy.userId') || localStorage.getItem('gd.near.account'))
  } catch {
    return false
  }
}

export function mountMenu(enter: () => void): void {
  const panel = must<HTMLElement>('#menu-panel')
  const page = must<HTMLElement>('#menu-page')
  const signup = must<HTMLElement>('#menu-signup')
  const title = must<HTMLHeadingElement>('#menu-page-title')
  const slot = must<HTMLElement>('#menu-page-body')
  const play = must<HTMLButtonElement>('#play')
  const form = must<HTMLFormElement>('#signup-form')
  const nameInput = must<HTMLInputElement>('#signup-name')
  const error = must<HTMLParagraphElement>('#signup-error')
  const note = must<HTMLParagraphElement>('#menu-note')
  const account = must<HTMLElement>('#menu-account')
  const profileName = must<HTMLElement>('#menu-profile-name')
  profileName.textContent = ''

  const show = (next: Page) => {
    const built = pageBody(next)
    title.textContent = built.title
    slot.replaceChildren(built.body)
    panel.hidden = false
    signup.hidden = true
    account.hidden = true
    page.hidden = false
    page.parentElement?.classList.add('menu-long') // a long page scrolls inside the card instead of running off screen
    page.parentElement?.scrollTo?.(0, 0)
  }

  const back = () => {
    page.hidden = true
    signup.hidden = true
    account.hidden = true
    slot.replaceChildren()
    page.parentElement?.classList.remove('menu-long')
    panel.hidden = true
    play.focus({ preventScroll: true })
  }

  const showAccount = () => {
    panel.hidden = false
    page.hidden = true
    signup.hidden = true
    account.hidden = false
    must<HTMLButtonElement>('#account-existing').focus()
  }

  /** Enter the 3D district only with a real account session (Privy or NEAR). */
  const enterIfSignedIn = () => {
    if (!hasAccountSession()) {
      note.textContent = 'Sign in to enter the district.'
      void import('./login.ts').then((m) => m.openLogin('', 'signin'))
      return
    }
    enter()
  }

  const openAuth = (mode: 'signup' | 'signin') => {
    journeyStep('auth_open', { mode })
    note.textContent = ''
    void import('./login.ts')
      .then((m) => m.openLogin('', mode))
      .catch((e: unknown) => {
        note.textContent = `Could not open ${mode === 'signup' ? 'sign up' : 'sign in'}. Check your connection and try again.`
        console.error('[grind] openLogin failed', e)
      })
  }
  // pointerup + click with debounce: some mobile WebViews swallow click after a full-screen WebGL canvas paints.
  const bindTap = (sel: string, fn: () => void) => {
    const el = must<HTMLButtonElement>(sel)
    let last = 0
    const run = () => {
      const now = Date.now()
      if (now - last < 450) return
      last = now
      fn()
    }
    el.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch' || e.pointerType === 'pen') run()
    })
    el.addEventListener('click', () => run())
  }
  bindTap('.en-signin', () => { void import('./playControls.ts').then(async m=>{if(await m.chooseAge())openAuth('signin')}) })

  must('#account-existing').addEventListener('click', () => { void import('./login.ts').then((m) => m.openLogin('', 'signin')) })
  must('#account-new').addEventListener('click', () => { void import('./login.ts').then((m) => m.openLogin('', 'signup')) })
  must('#account-back').addEventListener('click', back)
  must('#menu-profile').addEventListener('click', () => {
    if (hasAccountSession()) enterIfSignedIn()
    else showAccount()
  })
  if (location.search.includes('privy_oauth_code')) void import('./login.ts').then((m) => m.resumeOAuth())
  window.addEventListener('gd:agents', () => {
    show('agents')
    must<HTMLButtonElement>('#menu-back-top').focus({ preventScroll: true })
  })
  must('#menu-back-top').addEventListener('click', back) // a long page (Agents) keeps a way back at the top
  // Back from the MCP help page (/mcp links here with ?ai=1): open straight on the AI agents · MCP card.
  if (new URLSearchParams(location.search).get('ai') === '1') show('agents')
  // Class quizzes opened by a teacher’s QR code.
  void import('./teach.ts').then((m) => m.bootFromUrl()).catch(() => {})
  must('#signup-back').addEventListener('click', back)

  // Body picker is no longer a guest door. Keep the form for rare post-auth use; never enter without a session.
  form.addEventListener('submit', (event) => {
    event.preventDefault()
    if (!hasAccountSession()) {
      error.hidden = false
      error.textContent = 'Sign in first.'
      return
    }
    const picked = new FormData(form).get('body')
    const body = picked === 'zuri' ? 'zuri' : picked === 'player' ? 'player' : null
    if (!body) {
      error.hidden = false
      error.textContent = 'Pick a body.'
      return
    }
    const outcome = signUp(nameInput.value, '', body)
    if (!outcome.ok) {
      error.hidden = false
      error.textContent = outcome.error
      return
    }
    enterIfSignedIn()
  })

  window.addEventListener('keydown', (event) => {
    const menu = document.querySelector('#menu')
    if (!(menu instanceof HTMLElement) || menu.hidden || event.repeat) return
    if (event.key === 'Escape' && (!page.hidden || !signup.hidden || !account.hidden)) {
      event.preventDefault()
      back()
      return
    }
    // Leave keyboard input on links, disclosure controls, the language picker and dialogs to the browser.
    if (!panel.hidden || event.defaultPrevented || event.target !== document.body) return
    if (event.key !== 'Enter' && event.key !== ' ') return
    if (document.querySelector('dialog[open], [aria-modal="true"]:not([hidden])')) return
    event.preventDefault()
    play.click()
  })
}

/** Reuses the actual city buttons, not simulated clicks or duplicate routes. */
export function mountTacticalDeck(nav: HTMLElement, routes: { trade(): void; credentials(): void }) {
  const grid = nav.querySelector<HTMLElement>('.cc-grid')
  if (!grid) return null
  const sections = [
    ['Live', 'City activity', ['cc-learn','cc-streak','cc-quick-choices','cc-scam-resume','cc-quests','cc-radar','nav-city','go-home','cc-bell','cc-msg','cc-memes']],
    ['Learn', 'Campus briefing', ['cc-career','nav-quiz','nav-extras','nav-hub']],
    ['Trade', 'Practice only · Play money', ['cc-playground','deck-trade','nav-chains','cc-status']],
    ['ID & Gear', 'Player record and equipment', ['deck-cv','nav-profile','nav-boutique','nav-players','cc-keys','nav-settings','deck-needs']],
  ] as const
  const elements = (id: string) => document.getElementById(id)
  const make = (tag: 'div' | 'span' | 'section' | 'p' | 'button' | 'i', cls: string, value = '') => {
    const n = document.createElement(tag)
    n.className = cls
    n.textContent = value
    return n
  }
  const tool = (id: string, label: string, go: () => void) => {
    const b = document.createElement('button')
    b.type = 'button'; b.id = id; b.className = 'deck-route'
    b.textContent = label; b.onclick = go
    grid.append(b)
  }
  tool('deck-trade', 'Trading Floor', routes.trade)
  tool('deck-cv', 'CV & Certificates', routes.credentials)
  tool('deck-needs', 'Maslow Needs', () => elements('cc-needs')?.click())
  const heading = nav.querySelector<HTMLElement>('.cc-heading')!
  heading.querySelector('h2')!.textContent = 'GRIND.OS // v2.6'
  const close = elements('cc-dismiss')!
  close.replaceChildren(make('span', 'deck-key', '[ESC]'), make('span', '', 'Close'))
  const tablist = make('div','deck-tabs')
  tablist.setAttribute('role','tablist'); tablist.setAttribute('aria-label','GrindOS sections')
  const sheets = sections.map(([name, title, ids], i) => {
    const tab = document.createElement('button')
    tab.type = 'button'; tab.id = 'deck-tab-'+i; tab.role = 'tab'
    tab.append(make('span','deck-key','[0'+(i+1)+']'),make('span','',name))
    const panel = make('section','deck-panel')
    panel.id = 'deck-panel-'+i; panel.role = 'tabpanel'; panel.setAttribute('aria-labelledby',tab.id)
    tab.setAttribute('aria-controls',panel.id)
    panel.append(make('p','deck-sector',title))
    for(const id of ids) {
      const item = elements(id)
      if (!item) continue // Playground is also mounted lazily; see its own insertion hook.
      item.classList.add('deck-command')
      panel.append(item)
    }
    tablist.append(tab); grid.append(panel)
    return {tab,panel}
  })
  const telemetry = make('span','deck-balance','')
  telemetry.dir = 'ltr'
  const ring = make('span','deck-needs')
  ring.setAttribute('aria-label','Maslow Needs'); ring.setAttribute('role','img')
  for(let i=0;i<6;i++)ring.append(make('i','deck-meter'))
  heading.after(tablist)
  heading.insertBefore(telemetry,close)
  heading.insertBefore(ring,close)
  const select = (index:number, focus = false) => {
    sheets.forEach(({tab,panel},i)=>{
      tab.setAttribute('aria-selected',String(i===index)); tab.tabIndex=i===index?0:-1
      panel.hidden=i!==index
    })
    if(focus)sheets[index]?.tab.focus()
  }
  sheets.forEach(({tab},i)=>{
    tab.onclick=()=>select(i)
    tab.onkeydown=(event)=>{
      const to = event.key==='ArrowRight' ? (i+1)%4 : event.key==='ArrowLeft' ? (i+3)%4 : event.key==='Home' ? 0 : event.key==='End' ? 3 : -1
      if(to>=0){event.preventDefault();event.stopPropagation();select(to,true)}
    }
  })
  grid.querySelector('.cc-quad')?.setAttribute('hidden','')
  grid.querySelectorAll('.cc-cat').forEach(e=>e.setAttribute('hidden',''))
  nav.classList.add('tactical-deck')
  select(0)
  return { telemetry, ring }
}
