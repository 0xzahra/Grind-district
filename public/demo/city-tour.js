// An interactive replay of real game screens, not a session. No accounts,
// wallet, saves, orders, telemetry or gameplay state are created here.
try {
  const ui = localStorage.getItem('gd.ui')
  if (ui === 'light' || (!ui && matchMedia('(prefers-color-scheme: light)').matches)) {
    document.documentElement.dataset.ui = 'light'
  }
} catch { /* storage is optional */ }

const replay = document.querySelector('[data-replay]')
if (replay) startReplay(replay)

function startReplay(root) {
  // Hotspot coordinates are in the 390 x 844 CSS pixels of the source phone.
  // The age choices are a single neutral target; no age response is recorded.
  const steps = [
    ['enter', [14,589,147,44], 'Tap here', 'Enter as a guest',
      'Start at the Campus welcome. In the game, Enter the City starts a visit without a wallet or account.',
      'The Campus group photo on the current welcome, with Enter the City highlighted.'],
    ['path', [41,368,308,168], 'Age paths', 'Choose your path',
      'Choose your own age group when you play. Younger players start at Junior or Teen Campus. This replay follows the adult city route.',
      'The age picker shows Junior Campus, Teen Campus and the full city.'],
    ['walk', [258,712,116,116], 'Walk', 'Find your feet',
      'Drag the stick to walk and swipe anywhere else to look around. On a computer, use W A S D and drag to turn.',
      'A player facing Grind Ring in the plaza with a round stick at the bottom right.'],
    ['walk', [330,656,44,44], 'Menu', 'Open the city menu',
      'Follow the gold beam to Campus, or tap the three lines above the stick to find a shortcut.',
      'The three-line Menu sits above the stick next to Gallery. Camera sits on the stick’s upper-left curve.'],
    ['menu', [199,96,74,62], 'Map', 'See the district',
      'Tap Map in the top row. You can search for a place by name or pick a pin to plan your trip.',
      'The player menu shows Map between Alerts and Home.'],
    ['map', [171,452,58,45], 'Campus', 'Head to Campus',
      'Campus is just north of the fountain. Tap its pin for travel options. In the game you can also tap Lessons beside Online for the next unlocked lesson.',
      'City map with Campus at the top of the central plaza.'],
    ['campus', [199,751,170,44], 'Play clip', 'Try your first lesson',
      'In What the internet is, play Zahra’s captioned clip or read the explanation, then answer the checks. Some courses also ask you to pass a practice task.',
      'Zahra demonstrates how the internet works in the Campus lesson, with timed captions and a Play clip button.'],
    ['proof', [46,276,175,44], 'See sign-up', 'Keep your work',
      'After you pass, the certificate goes on your guest CV on this device. Choose Create free account to save it, or Not now to keep playing.',
      'Example guest certificate and the Make this permanent prompt.'],
    ['signup', [80,315,230,36], 'Game ID', 'Pick a public Game ID',
      'In the game, choose a username with 3 to 20 letters, numbers or underscores. This example won’t ask you for any details.',
      'Example sign-up dialog with a blank Game ID field.'],
    ['signup', [80,400,230,227], 'Options', 'Finish signing up',
      'Choose an available sign-in method and follow its prompts. Returning players can use Sign in on the welcome screen to load their own account.',
      'Example provider options, including email verification by code.'],
    ['explore', [25,709,340,79], 'Trading floor', 'Choose another stop',
      'Back in the menu, try the featured activity or find the Trading floor on the map. You can also work a shift at McGrind.',
      'The city menu features the Trading floor and an in-game balance.'],
    ['travel', [35,513,320,50], 'Walk there', 'Take the free route',
      'For a longer trip, Walk there follows the streets for you. Move the stick at any time to take over. A cab costs play money.',
      'The travel panel offers two rides and a free walking route.'],
    ['floor', null, '', 'Your turn to play',
      'This is the Trading floor. Play free to practise with play money. The replay didn’t save progress or place a trade.',
      'The player stands among the desks and charts inside the 3D Trading floor.'],
  ]

  const find = id => root.querySelector('#' + id)
  const phone = find('phone'), screen = find('screen'), spot = find('spot')
  const back = find('back'), next = find('next'), auto = find('auto')
  const last = steps.length - 1
  const bars = steps.map(() => find('progress').appendChild(document.createElement('span')))
  const source = n => '/demo/replay-' + steps[n][0] + '.webp'
  let index = 0, timer, playing = false, origin
  function pause() {
    playing = false
    clearTimeout(timer)
    auto.textContent = 'Watch'
    auto.setAttribute('aria-pressed','false')
  }
  function schedule() {
    clearTimeout(timer)
    if (playing && index < last && screen.complete && screen.naturalWidth) {
      timer = setTimeout(() => show(index + 1), 7200)
    }
  }
  function fromHash() {
    pause()
    show(Math.max(0, Math.min(last, (Number.parseInt(location.hash.slice(1), 10) || 1) - 1)), false)
  }
  function show(n, sync = true) {
    if (n < 0 || n > last) return
    index = n
    const [file, box, label, heading, body, alt] = steps[n]
    const done = n === last
    if (done) pause()
    const hadFocus = document.activeElement === spot || document.activeElement === auto
    if (screen.getAttribute('src') !== source(n)) {
      spot.hidden = true
      find('missing').hidden = true
      screen.src = source(n)
    }
    screen.alt = alt
    phone.dataset.view = file
    find('count').textContent = (n + 1) + ' of ' + steps.length
    find('heading').textContent = heading
    find('body').textContent = body
    find('stamp').hidden = file !== 'proof'
    bars.forEach((bar, i) => bar.className = i < n ? 'past' : i === n ? 'active' : '')
    back.disabled = !n
    next.textContent = done ? 'Watch again' : 'Next →'
    auto.hidden = done
    if (box) {
      const [x,y,w,h] = box
      spot.style.left = (x / 390 * 100) + '%'
      spot.style.top = (y / 844 * 100) + '%'
      spot.style.width = (w / 390 * 100) + '%'
      spot.style.height = (h / 844 * 100) + '%'
      spot.dataset.side = x + w / 2 > 290 ? 'right' : 'mid'
      spot.firstElementChild.textContent = label
      spot.setAttribute('aria-label',label + ': next demo step')
    }
    spot.hidden = !box || !screen.complete || !screen.naturalWidth
    if (hadFocus && (done || (spot.hidden && document.activeElement !== auto))) next.focus({preventScroll:true})
    if (sync) {
      try { history.replaceState(null, '', '#' + (n + 1)) } catch { /* optional deep link */ }
    }
    if (!done) { const preload = new Image(); preload.src = source(n + 1) }
    schedule()
  }
  function move(delta) { pause(); show(index + delta) }
  screen.onload = () => {
    spot.hidden = !steps[index][1]
    find('missing').hidden = true
    schedule()
  }
  screen.onerror = () => { pause(); spot.hidden = true; find('missing').hidden = false }
  back.onclick = () => move(-1)
  next.onclick = () => move(index === last ? -last : 1)
  spot.onclick = () => move(1)
  auto.onclick = () => {
    if (playing) return pause()
    playing = true
    auto.textContent = 'Pause'
    auto.setAttribute('aria-pressed','true')
    schedule()
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })
  addEventListener('hashchange', fromHash)
  addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented) return
    if (event.key === 'ArrowRight') move(1)
    else if (event.key === 'ArrowLeft') move(-1)
    else if (event.key === ' ' && !event.target.closest('a,button,summary,input,textarea,select')) move(1)
    else return
    event.preventDefault()
  })
  phone.addEventListener('touchstart', event => {origin = event.touches.length === 1 ? event.touches[0] : null}, {passive:true})
  phone.addEventListener('touchcancel', () => {origin = null})
  phone.addEventListener('touchend', event => {
    if (!origin) return
    const dx = event.changedTouches[0].clientX - origin.clientX
    const dy = event.changedTouches[0].clientY - origin.clientY
    origin = null
    if (Math.abs(dx) > 36 && Math.abs(dx) > 1.3 * Math.abs(dy)) {
      event.preventDefault()
      move(dx < 0 ? 1 : -1)
    }
  }, {passive:false})
  fromHash()
  if (screen.complete && !screen.naturalWidth) screen.onerror()
}
