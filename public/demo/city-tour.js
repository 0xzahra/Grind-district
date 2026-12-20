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
    ['enter', [20,710,147,44], 'Enter', 'Enter as a guest',
      'A free Web3 learning game. Start the first lesson without an account or wallet.',
      'The opening view over Campus, with Enter the City highlighted.'],
    ['path', [39,368,312,172], 'Pick a path', 'Choose your path',
      'Pick your age group in the game. This replay follows the full city. Younger players start in Junior or Teen Campus.',
      'The age picker offers Junior Campus, Teen Campus and the full city.'],
    ['walk', [258,712,116,116], 'Walk', 'Find Campus',
      'Follow the gold beam to Campus or tap Lessons beside the online count. Drag the stick to walk and swipe elsewhere to turn.',
      'A player faces Grind Ring and the gold Campus beam in the 3D plaza.'],
    ['lesson', [21,686,348,44], 'Zahra', 'Learn it',
      'Start with “What the internet is.” Watch a short clip and put the idea to work in a decision.',
      'The first Campus lesson shows an illustration, captions and a compact playback dock.'],
    ['mentor', null, '', 'Ask Zahra for a clue',
      'Tap Zahra’s portrait for help without leaving the lesson. Open Try a skill to compare an everyday example and a technical one.',
      'Zahra’s lesson guide is open and shows examples for the first internet lesson.'],
    ['practice', null, '', 'Try it in the Playground',
      'In Trading & DeFi, open Chart Lab and reveal trades one at a time. The prices are simulated so you can see how a candle forms.',
      'Chart Lab shows a simulated price chart as a candlestick forms.'],
    ['creator', null, '', 'Try making something',
      'In the NFT Creator Launchpad, make a collection and preview an item before a simulated mint. Fees use play money, not a real wallet.',
      'A sample item and its simulated mint fee are shown in the Creator Marketplace.'],
    ['proof', null, '', 'Earn your first certificate',
      'A passed lesson appears on your in-game CV. Some courses also require a practical check. Optional Playground drills don’t issue certificates by themselves.',
      'An example guest certificate from the first Campus lesson, with an optional free account prompt.'],
    ['cv', null, '', 'Prove it',
      'Guests keep their CV on this device. After signing up and verifying an eligible completion, share your certificate or optionally mint it on Base.',
      'A sample guest learning record in the in-game CV, showing the completed internet lesson.'],
  ]
  // Preserve links people shared from the old navigation-first replay.
  const legacy = ['enter','path','walk','walk','walk','walk','lesson','proof','cv','cv','practice','walk','practice']
  const chapterAt = {enter:'enter',path:'enter',walk:'enter',lesson:'lesson',mentor:'lesson',
    practice:'practice',creator:'practice',proof:'proof',cv:'proof'}

  const find = id => root.querySelector('#' + id)
  const phone = find('phone'), screen = find('screen'), spot = find('spot')
  const back = find('back'), next = find('next'), auto = find('auto')
  const last = steps.length - 1
  const bars = steps.map(() => find('progress').appendChild(document.createElement('span')))
  const chapters = Array.from(root.querySelectorAll('[data-demo-step]'))
  root.querySelector('.replay-chapters').hidden = false
  root.querySelector('.controls').hidden = false
  const wide = matchMedia('(min-width: 820px)')
  // Coordinates of the corresponding controls in the native 1366 × 768 captures.
  const desktopBoxes = {
    enter: [87, 489, 147, 44], path: [497, 449, 372, 77],
    walk: [1138, 9, 151, 54], lesson: [525, 583, 800, 44],
  }
  const source = n => '/demo/replay-' + (wide.matches ? 'wide-' : '') + steps[n][0] + '.webp'
  const activeBox = n => wide.matches ? desktopBoxes[steps[n][0]] : steps[n][1]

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
    const hash = location.hash.slice(1)
    const target = /^\d+$/.test(hash) ? legacy[Number(hash) - 1] : hash
    show(Math.max(0, steps.findIndex(([id]) => id === target)), false)
  }
  function show(n, sync = true) {
    if (n < 0 || n > last) return
    index = n
    const [file, , mobileLabel, heading, body, alt] = steps[n]
    const box = activeBox(n)
    const [sceneWidth, sceneHeight] = wide.matches ? [1366, 768] : [390, 844]
    const label = wide.matches && file === 'walk' ? 'Start your first lesson' : mobileLabel
    root.dataset.layout = wide.matches ? 'desktop' : 'phone'
    const done = n === last
    if (done) pause()
    const hadFocus = document.activeElement === spot || document.activeElement === auto
    if (screen.getAttribute('src') !== source(n)) {
      spot.hidden = true
      find('missing').hidden = true
      screen.src = source(n)
    }
    screen.alt = wide.matches ? 'Desktop game screen: ' + (file === 'enter' ? 'The Campus group photo and Enter the City button.' : alt) : alt
    phone.dataset.view = file
    find('count').textContent = (n + 1) + ' of ' + steps.length
    find('heading').textContent = heading
    find('body').textContent = wide.matches && file === 'walk'
      ? 'Follow the gold beam to Campus or select the lesson button. Use WASD or the arrow keys to walk and drag to look around.' : body
    find('stamp').hidden = file !== 'proof' && file !== 'cv'
    for (const chapter of chapters) {
      if (chapter.dataset.demoStep === chapterAt[file]) chapter.setAttribute('aria-current','step')
      else chapter.removeAttribute('aria-current')
    }
    bars.forEach((bar, i) => bar.className = i < n ? 'past' : i === n ? 'active' : '')
    back.disabled = !n
    next.textContent = done ? 'Watch again' : 'Next →'
    auto.hidden = done
    if (box) {
      const [x,y,w,h] = box
      spot.style.left = (x / sceneWidth * 100) + '%'
      spot.style.top = (y / sceneHeight * 100) + '%'
      spot.style.width = (w / sceneWidth * 100) + '%'
      spot.style.height = (h / sceneHeight * 100) + '%'
      spot.dataset.vertical = wide.matches && y < 65 ? 'below' : 'above'
      spot.dataset.side = x + w / 2 > sceneWidth * .74 ? 'right' : 'mid'
      spot.firstElementChild.textContent = label
      spot.setAttribute('aria-label',label + ': next demo step')
    }
    spot.hidden = !box || !screen.complete || !screen.naturalWidth
    if (hadFocus && (done || (spot.hidden && document.activeElement !== auto))) next.focus({preventScroll:true})
    if (sync) {
      try { history.replaceState(null, '', '#' + file) } catch { /* optional deep link */ }
    }
    if (!done) { const preload = new Image(); preload.src = source(n + 1) }
    schedule()
  }
  function move(delta) { pause(); show(index + delta) }
  screen.onload = () => {
    spot.hidden = !activeBox(index)
    find('missing').hidden = true
    schedule()
  }
  screen.onerror = () => { pause(); spot.hidden = true; find('missing').hidden = false }
  for (const chapter of chapters) chapter.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.shiftKey || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    pause()
    show(steps.findIndex(([id]) => id === chapter.dataset.demoStep))
  })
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
  wide.addEventListener('change', () => show(index, false))
  fromHash()
  if (screen.complete && !screen.naturalWidth) screen.onerror()
}
