const PLACES = {
  campus: ['Campus', 50, 26, 'Start a short lesson with Zahra or explore a different topic.'],
  mcgrind: ['McGrind', 23, 42, 'Visit the kitchen to see the available shift or stop for a bite.'],
  gallery: ['Chain Gallery', 25, 81, 'Explore the Chain Atlas and compare what different chains are used for.'],
  bounties: ['Influencer row', 77, 51, 'Look for the bounty board and try a practice task.'],
}
const STEPS = [
  { tab: 'Start', mode: 'City orientation', title: 'Find your feet in Grind District', intro: 'Learn to walk, look around and visit a place before you head into the live city.', details: ['In the game, choose Enter the City and follow the age-path prompt. The adult guest path opens the full city; younger visitors have separate Campus paths.', 'You don’t need a wallet or an account to start. This board is just for practice.'] },
  { tab: 'Move', mode: 'Move and look', title: 'Walk, turn and look around', intro: 'Try the direction buttons or focus the board and use the arrow keys. Then drag on the practice map to turn your view.', details: ['Phone: move with the on-screen stick. Drag the right side of the view to look; pinch to zoom, or open the camera controls at the top right.', 'Computer: W A S D or arrows to walk, Shift to run, drag to look, and scroll to zoom. C toggles mouse look.'] },
  { tab: 'Map', mode: 'Find a place', title: 'Use the map to pick a destination', intro: 'Open the practice map and choose a named place. The highlighted pin shows where you’re headed.', details: ['In the real city, tap the minimap or choose Map in the menu. On desktop, M opens it.', 'Select a place on the map, or use Search places to find Campus, McGrind or another spot.'] },
  { tab: 'Doors', mode: 'Enter and return', title: 'Enter a location, then get back out', intro: 'Use the practice action near the marked door. Then use the exit to return to the street.', details: ['In the real city, get close enough for the action prompt. Tap the mint action button or press E to enter or interact.', 'To leave an interior, go back to its exit and use the same action. If you only opened a panel, use Close or press Esc.'] },
  { tab: 'Explore', mode: 'City activities', title: 'Pick what you want to do next', intro: 'Choose a location to see one example. You don’t have to start at Campus every time.', details: ['Try a shift at McGrind, read the Chain Atlas, or look for practice tasks at Influencer row.', 'Head to Trade for simulated market exercises, or use the menu to explore Careers or the Builders Hub. Trades never pay out real money.'] },
  { tab: 'Campus', mode: 'Campus topics', title: 'Find the right topic at Campus', intro: 'Campus covers more than the first lesson. Choose a topic below to see a few examples.', details: ['Use Learn in the city menu or visit Campus. Lessons open along the path as you progress.', 'Your guest progress is on this device. After a pass, Profile shows what you’ve completed on your CV. Saving it to an account is optional.'] },
  { tab: 'Play', mode: 'Ready to enter', title: 'Your first route is ready', intro: 'Enter the real city as a guest. Start from the Plaza, open the map, and visit one spot you’re curious about.', details: ['Try the map if you get lost. If your browser can’t run the 3D scene, it opens the existing overhead map instead.', 'This practice board hasn’t earned or saved anything in the real game.'] },
]
const TOPICS = {
  Foundations: 'Begin with the internet and how money works, then explore Web 1, Web 2 and Web 3.',
  Safety: 'Learn to spot warning signs and understand wallets and custody.',
  Blockchains: 'Explore how blocks and chains work, then what layers and applications are used for.',
  Careers: 'Explore the Earning Map, community, content, builder paths and life skills.',
}

const $ = id => document.getElementById(id)
const board = $('board'), controls = $('controls'), status = $('status')
const tabs = $('steps'), title = $('title')
let step = 0, x = 50, y = 68, look = 0, zoom = 1, destination = 'campus', inside = false, mapOpen = false
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
const keys = { ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft:[-1,0], ArrowRight:[1,0], KeyW:[0,-1], KeyS:[0,1], KeyA:[-1,0], KeyD:[1,0] }
const near = () => Math.hypot(x - PLACES[destination][1], y - PLACES[destination][2]) < 14
function say(message) { status.textContent = message }
function paint() {
  board.style.setProperty('--px', x + '%'); board.style.setProperty('--py', y + '%')
  board.style.setProperty('--look', look + 'deg'); board.style.setProperty('--zoom', String(zoom))
  board.dataset.inside = String(inside)
  $('room-name').textContent = PLACES[destination][0]
  board.querySelectorAll('[data-pin]').forEach(pin => {
    pin.dataset.goal = String(pin.dataset.pin === destination && step >= 1 && step <= 4)
  })
}
function move(dx, dy) {
  if (step !== 1 && step !== 3 || inside) return
  x = clamp(x + dx * 14, 10, 90); y = clamp(y + dy * 14, 11, 88)
  paint()
  const dir = dy < 0 ? 'north' : dy > 0 ? 'south' : dx < 0 ? 'west' : 'east'
  say(near() ? 'You reached the ' + PLACES[destination][0] + ' door.' : 'Moved ' + dir + '. Head toward the highlighted place.')
}
function turn(amount) {
  look = (look + amount + 360) % 360
  paint()
  say('You changed your camera direction. Moving the camera doesn’t move your player.')
}
function action() {
  if (step !== 3) return
  const name = PLACES[destination][0]
  if (inside) {
    inside = false; say('You left ' + name + ' and returned to the street.')
  } else if (near()) {
    inside = true; say('You entered ' + name + '. ' + PLACES[destination][3])
  } else {
    say('You’re not at the door yet. Go to the highlighted pin first.'); return
  }
  paint()
  controls.querySelector('[data-action]').textContent = inside ? 'Use exit' : 'Enter location'
}
function button(label, fn) {
  const b = document.createElement('button')
  b.type = 'button'; b.textContent = label; b.onclick = fn
  return b
}
function directionButtons() {
  const entries = [
    ['↑ North', 0, -1], ['← West', -1, 0], ['↓ South', 0, 1], ['→ East', 1, 0],
  ]
  return entries.map(([label, dx, dy]) => button(label, () => move(dx, dy)))
}
function places() {
  return Object.entries(PLACES).map(([id, place]) => {
    const b = button(place[0], () => {
      destination = id; x = place[1]; y = place[2] + 7
      controls.querySelectorAll('[data-place]').forEach(k => k.setAttribute('aria-pressed', String(k === b)))
      say(step === 2 ? 'Route selected: ' + place[0] + '. The practice board puts you by its door.' : place[3])
      paint()
    })
    b.dataset.place = id
    b.setAttribute('aria-pressed', String(destination === id))
    return b
  })
}
function showControls() {
  controls.replaceChildren()
  if (step === 1) {
    controls.append(...directionButtons(), button('Look left', () => turn(-45)), button('Look right', () => turn(45)),
      button('Zoom', () => { zoom = zoom === 1 ? 1.33 : 1; paint(); say(zoom > 1 ? 'Camera zoomed in.' : 'Camera zoomed out.') }))
  } else if (step === 2) {
    const open = button(mapOpen ? 'Hide map places' : 'Open map places', () => {
      mapOpen = !mapOpen; showControls()
      controls.firstElementChild.focus()
      say(mapOpen ? 'Choose a place to set your practice route.' : 'Map choices closed.')
    })
    open.setAttribute('aria-expanded', String(mapOpen)); controls.append(open)
    if (mapOpen) controls.append(...places())
  } else if (step === 3) {
    const act = button(inside ? 'Use exit' : 'Enter location', action)
    act.dataset.action = ''
    controls.append(act, ...directionButtons())
  } else if (step === 4) controls.append(...places())
  else if (step === 5) controls.append(...Object.entries(TOPICS).map(([name, sample]) => button(name, () => say(name + ': ' + sample))))
}
function show(index, focus = false) {
  step = clamp(index, 0, STEPS.length - 1)
  const info = STEPS[step]
  $('kicker').textContent = 'CITY FIELD GUIDE · ' + (step + 1) + ' / ' + STEPS.length
  title.textContent = info.title; $('intro').textContent = info.intro; $('board-mode').textContent = info.mode
  $('details').replaceChildren(...info.details.map(copy => {
    const li = document.createElement('li'); li.textContent = copy; return li
  }))
  ;[...tabs.children].forEach((a, i) => i === step ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'))
  $('back').disabled = step === 0
  $('next').hidden = step === STEPS.length - 1
  $('play').hidden = !$('next').hidden
  board.dataset.look = String(step === 1)
  inside = false
  if (step === 0 || step === 1) { x = 50; y = 68; destination = 'campus'; zoom = 1; look = 0 }
  if (step === 3 && !near()) { x = PLACES[destination][1]; y = PLACES[destination][2] + 7 }
  say([
    'You’re at the Plaza, the city centre.',
    'Try walking toward the Campus pin, or move the camera.',
    'Pick a place to rehearse using the map.',
    'You’re by the ' + PLACES[destination][0] + ' door. Try entering it.',
    'Choose a place to see what you can do there.',
    'Pick a group of lessons to read a few examples.',
    'Try your route in the real city.',
  ][step])
  showControls(); paint()
  if (focus) {
    title.focus({preventScroll:true})
    if (matchMedia('(max-width:740px)').matches) board.closest('.stage').scrollIntoView({block:'start'})
  }
}
function select(index) {
  show(index, true)
  history.replaceState(null, '', step ? '#' + (step + 1) : location.pathname + location.search)
}
STEPS.forEach(({tab}, i) => {
  const a = document.createElement('a'); a.href = '#' + (i + 1); a.textContent = (i + 1) + ' ' + tab
  a.onclick = event => { event.preventDefault(); select(i) }
  tabs.append(a)
})
$('next').onclick = () => select(step + 1)
$('back').onclick = () => select(step - 1)
board.addEventListener('keydown', event => {
  if (event.ctrlKey || event.altKey || event.metaKey) return
  if ((step === 1 || step === 3) && Object.hasOwn(keys,event.code)) {
    event.preventDefault(); move(...keys[event.code])
  } else if (step === 3 && event.code === 'KeyE') {
    event.preventDefault(); action()
  }
})
let drag = null
board.addEventListener('pointerdown', event => {
  if (step !== 1 || event.button !== 0 || drag) return
  drag = { id: event.pointerId, x: event.clientX }
  try { board.setPointerCapture(event.pointerId) } catch { /* pointer ended before capture */ }
})
board.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId || step !== 1) return
  const dx = event.clientX - drag.x
  if (Math.abs(dx) < 5) return
  drag.x = event.clientX
  turn(Math.round(dx))
})
for (const name of ['pointerup','pointercancel','lostpointercapture']) board.addEventListener(name, event => {
  if (drag?.id === event.pointerId) drag = null
})
const hashStep = () => (Number.parseInt(location.hash.slice(1), 10) || 1) - 1
addEventListener('hashchange', () => show(hashStep()))
show(hashStep())

// Preserve direct links to individual control exercises.
const guide = document.getElementById('practice')
if (guide) {
  const openGuide = () => {
    if (location.hash === '#practice' || /^#[1-7]$/.test(location.hash)) {
      guide.open = true
      guide.scrollIntoView({block:'start'})
    }
  }
  addEventListener('hashchange', openGuide)
  openGuide()
}
