import './studioStudyDesk.css'

export type StudyPage = 'campus' | 'playground' | 'trading' | 'certificates'
const pages: [StudyPage, string, string][] = [
  ['campus','Campus','M3 9l9-5 9 5v1H3V9Zm2 11h14M7 11v6m5-6v6m5-6v6M4 18h16'],
  ['playground','Playground','M3 19h18M5 19l13-12v12M5 14l13-10 2 2L7 17'],
  ['trading','Trading Lab','M4 5v15h16M7 15l4-4 3 2 5-6m-5 0h5v5'],
  ['certificates','Certificates','M6 3h12v13H6zM9 7h6m-6 3h6m-7 6v5l4-2 4 2v-5'],
]
const preference = 'gd.studio.studyTone'
let tone: 'light'|'dark' = 'light'
try { tone = localStorage.getItem(preference) === 'dark' ? 'dark' : 'light' } catch { /* private storage */ }

const control = (label: string) => {
  const el = document.createElement('button')
  el.type = 'button'
  el.textContent = label
  return el
}

export function studyNavigate(page: StudyPage): void {
  window.dispatchEvent(new CustomEvent<StudyPage>('gd:studio-study', { detail:page }))
}

export function mountStudyDesk(host: HTMLElement, header: HTMLElement, start: StudyPage, go = studyNavigate, practice?: () => void) {
  host.classList.add('studio-study-desk')
  header.classList.add('studio-study-head')
  const rail = document.createElement('nav')
  rail.className = 'studio-study-rail'
  rail.setAttribute('aria-label', 'Learning workspace')
  const mark = document.createElement('img')
  mark.src = '/brand/logo-new.webp'
  mark.alt = 'Grind District'
  mark.width = 109
  mark.height = 67
  const kicker = document.createElement('span')
  kicker.className = 'studio-study-kicker'
  kicker.textContent = 'Learning workspace'
  rail.append(mark, kicker)
  const keys = new Map<StudyPage, HTMLButtonElement>()
  for (const [page, label, d] of pages) {
    const button = control(label)
    const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    icon.setAttribute('viewBox','0 0 24 24'); icon.setAttribute('aria-hidden','true')
    const path = document.createElementNS(icon.namespaceURI,'path'); path.setAttribute('d',d)
    icon.append(path); button.prepend(icon)
    button.addEventListener('click', () => go(page))
    keys.set(page,button); rail.append(button)
  }
  const tag = document.createElement('small')
  tag.textContent = 'Learn by playing.'
  rail.append(tag)
  const toggle = document.createElement('div')
  toggle.className = 'studio-study-toggle'
  toggle.setAttribute('role','group')
  toggle.setAttribute('aria-label','Learning workspace appearance')
  const themes = [control('Light'),control('Dark')]
  const paint = () => {
    document.querySelectorAll<HTMLElement>('.studio-study-desk').forEach(node => {
      node.dataset.studyTone = tone
      node.querySelectorAll('button[data-study-tone]').forEach(key => key.setAttribute('aria-pressed', String(key.getAttribute('data-study-tone') === tone)))
    })
    host.dataset.studyTone = tone
    themes.forEach(key => key.setAttribute('aria-pressed',String(key.dataset.studyTone === tone)))
  }
  themes.forEach((button,i) => {
    const value = i ? 'dark' : 'light'
    button.dataset.studyTone = value
    button.title = value === 'light' ? 'Use light study workspace' : 'Use dark study workspace'
    const icon = document.createElementNS('http://www.w3.org/2000/svg','svg')
    icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true')
    const path=document.createElementNS(icon.namespaceURI,'path')
    path.setAttribute('d',value === 'light'
      ? 'M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M19.07 4.93l-1.42 1.42M6.35 17.65l-1.42 1.42M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z'
      : 'M20.5 14.5A8.7 8.7 0 0 1 9.5 3.5 9 9 0 1 0 20.5 14.5z')
    icon.append(path);button.prepend(icon)
    button.onclick = () => { tone = value; try { localStorage.setItem(preference,value) } catch { /* session only */ } paint() }
    toggle.append(button)
  })
  header.lastElementChild?.before(toggle)
  host.prepend(rail)
  if (practice) {
    const foot = document.createElement('footer'); foot.className = 'studio-study-foot'
    const label = document.createElement('span'); label.textContent = 'Practice only · Play money'
    const action = control('Practice in Playground'); action.onclick = practice
    foot.append(label,action); host.append(foot)
  }
  const view = (page: StudyPage) => {
    for (const [id,key] of keys) {
      if (id === page) key.setAttribute('aria-current','page')
      else key.removeAttribute('aria-current')
    }
  }
  view(start); paint()
  return view
}
