// Chapter One: the first-visit entry screen. It sits over the title poster (a real render of the city) and gives
// the player one plain choice: play as a guest, or sign in. No forms, no wallet prompt. Cheap CSS and a few
// listeners only. Shown once (gd.entrySeen); "Replay intro" on the title card brings it back.
import './entry.css'

const SEEN = 'gd.entrySeen'
const TITLE = 'GRIND DISTRICT'

function seen(): boolean { try { return localStorage.getItem(SEEN) === '1' } catch { return false } }
function mark(): void { try { localStorage.setItem(SEEN, '1') } catch { /* private mode */ } }

export function mountEntry(opts: { enter: () => void; signedIn: () => boolean }): void {
  const menu = document.getElementById('menu')
  if (!menu) return
  const q = new URLSearchParams(location.search)
  // Links that deep-link into the title card (sign-in return, AI page, class quiz) skip the intro.
  const deep = q.has('privy_oauth_code') || q.has('ai') || q.has('quiz') || q.has('classquiz') || location.hash.startsWith('#profile=')

  const root = document.createElement('section')
  root.id = 'entry'
  root.hidden = true
  root.setAttribute('aria-label', 'Chapter One')
  root.innerHTML = `
    <div class="en-shade" aria-hidden="true"></div>
    <div class="en-card">
      <p class="en-label">Chapter One</p>
      <h1 class="en-title" aria-label="Grind District"><span class="en-word" aria-hidden="true"></span><span class="en-word" aria-hidden="true"></span></h1>
      <p class="en-line">Live in a city, learn Web3 by doing, and walk out with a CV and a certificate to show for it.</p>
      <div class="en-actions">
        <button type="button" class="en-play">Play as guest</button>
        <button type="button" class="en-signin">Sign in</button>
      </div>
      <p class="en-foot">Builders: AI agents · MCP · onchain tools are inside.</p>
    </div>
    <aside class="en-cert" aria-label="Preview of your CV and first certificate">
      <span class="en-badge">Preview</span>
      <div class="en-cv"><b>Sample CV</b><span>Alex Rivera · Wallet basics, Level 1</span><span>Earned 250 Demo Cash</span></div>
      <div class="en-cc"><small>Your first certificate</small><b>Web3 Foundations</b><i aria-hidden="true"></i></div>
    </aside>`
  menu.appendChild(root)

  // Letters: two words, each letter its own span, thrown to a random spot until touched.
  const words = root.querySelectorAll<HTMLElement>('.en-word')
  const letters: HTMLElement[] = []
  TITLE.split(' ').forEach((w, i) => {
    for (const ch of w) {
      const s = document.createElement('span')
      s.className = 'en-l'
      s.textContent = ch
      words[i].appendChild(s)
      letters.push(s)
    }
  })
  const scatter = () => {
    for (const l of letters) {
      l.classList.remove('on')
      l.style.setProperty('--x', `${Math.round((Math.random() - 0.5) * 90)}px`)
      l.style.setProperty('--y', `${Math.round((Math.random() - 0.5) * 70)}px`)
      l.style.setProperty('--r', `${Math.round((Math.random() - 0.5) * 100)}deg`)
    }
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let timer = 0
  const assemble = () => { window.clearTimeout(timer); letters.forEach((l, i) => window.setTimeout(() => l.classList.add('on'), reduce ? 0 : i * 45)) }
  letters.forEach((l) => l.addEventListener('pointerenter', () => l.classList.add('on')))
  root.querySelector('.en-title')?.addEventListener('pointerdown', () => {
    if (letters.every((l) => l.classList.contains('on')) && !reduce) { scatter(); timer = window.setTimeout(assemble, 650) } else assemble()
  })

  let on = false
  const show = () => {
    on = true
    root.hidden = false
    menu.classList.add('entry-on')
    scatter()
    if (reduce) assemble(); else timer = window.setTimeout(assemble, 1500)
    root.querySelector<HTMLButtonElement>('.en-play')?.focus({ preventScroll: true })
  }
  const hide = () => {
    on = false
    window.clearTimeout(timer)
    mark()
    root.hidden = true
    menu.classList.remove('entry-on')
  }
  root.querySelector('.en-play')?.addEventListener('click', () => { hide(); opts.enter() })
  root.querySelector('.en-signin')?.addEventListener('click', () => {
    hide()
    // Hands over to the title card's own Sign in (Privy: email, passkey and the rest).
    document.querySelector<HTMLButtonElement>('#menu-signin')?.click()
  })
  window.addEventListener('keydown', (e) => { if (on && e.key === 'Escape') hide() })

  // "Replay intro" on the title card, beside How it works / Class quiz.
  const guide = document.querySelector('.menu-guide')
  if (guide) {
    const sep = document.createElement('span'); sep.setAttribute('aria-hidden', 'true'); sep.textContent = ' · '
    const a = document.createElement('a'); a.href = '#'; a.id = 'menu-replay'; a.textContent = 'Replay intro'
    a.addEventListener('click', (e) => { e.preventDefault(); show() })
    guide.append(sep, a)
  }

  if (!seen() && !deep && !opts.signedIn()) show()
  else if (!seen()) mark()
}
