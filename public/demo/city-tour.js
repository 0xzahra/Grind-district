// An interactive replay of real game screens, not a session. No accounts,
// wallet, saves, orders, telemetry or gameplay state are created here.
try {
  const ui = localStorage.getItem('gd.ui')
  if (ui === 'light' || (!ui && matchMedia('(prefers-color-scheme: light)').matches)) {
    document.documentElement.dataset.ui = 'light'
  }
} catch { /* storage is optional */ }

const studio = document.documentElement.dataset.studioPreview === 'true' ||
  location.hostname === 'grind-district-git-studio-redesign-zahra-projects.vercel.app'
if (studio) {
  document.documentElement.dataset.studioPreview = 'true'
  document.querySelectorAll('[data-studio-only]').forEach(node => { node.hidden = false })
  document.querySelectorAll('[data-studio-legacy]').forEach(node => { node.hidden = true })
  document.querySelectorAll('img[data-studio-src]').forEach(img => {
    img.src = img.dataset.studioSrc
    if (img.dataset.studioAlt) img.alt = img.dataset.studioAlt
  })
}

const replay = document.querySelector('[data-replay]')
if (replay) startReplay(replay)

function startReplay(root) {
  // Hotspot coordinates are in the 390 x 844 CSS pixels of the source phone.
  // The age choices are a single neutral target; no age response is recorded.
  const steps = [
    ['enter', [20,710,147,44], 'Enter', 'Enter the 3D learning city',
      'A free 3D learning city in your browser. Start the first lesson without an account.',
      'The opening view over Campus, with Enter the City highlighted.'],
    ['path', [39,368,312,172], 'Pick a path', 'Choose your path',
      'Pick your age group in the game. This replay follows the full city. Younger players start in Junior or Teen Campus.',
      'The age picker offers Junior Campus, Teen Campus and the full city.'],
    ['walk', [258,712,116,116], 'Walk', 'Find Campus',
      'Follow the gold beam to Campus or tap Lessons beside the online count. Drag the stick to walk and swipe elsewhere to turn.',
      'The view faces Grind Ring and the gold Campus beam in the 3D plaza.'],
    ['lesson', [21,686,348,44], 'Zahra', 'Learn it',
      'Start with “What the internet is.” Watch a short clip and put the idea to work in a decision.',
      'The first Campus lesson shows an illustration, captions and a compact playback dock.'],
    ['mentor', null, '', 'Watch Zahra teach',
      'Play a short preview from Campus. Zahra explains what the internet is and what a server does.',
      'Zahra’s Campus lesson preview.'],
    ['practice', null, '', 'Try it in the Playground',
      'Spot the hammer and bullish engulfing, then start Bar Replay to reveal the same candles one at a time. This short preview uses simulated prices.',
      'Chart Lab shows a simulated price chart as a candlestick forms.'],
    ['scam', null, '', 'Spot the scam in Scam Inbox',
      'Open Playground and choose Scam Inbox. Read three fictional case files, such as a familiar name sending an odd invite, and pick the safer response. New cases open on later days, and clearing the inbox gives you a shareable 1200 x 630 score card to download as a PNG or copy as text. The score shown is a sample result.',
      'The Scam Inbox completion screen with a sample shareable score card and the Download Score Card and Copy Share Text buttons.'],
    ['market', null, '', 'Compare an order book and liquidity pool',
      'Open Playground, then Trading, then Spot, then Order book vs liquidity pool. Preview market and limit fills, compare spread and depth, and try a simulated market-maker replay. The market catalog also lets you look up assets and supported chart history. Market Evidence and Token Research are fictional exercises. No real orders or funds.',
      'Actual WebGL browser capture of the order book practice ticket and simulated fill receipt.'],
    ['creator', null, '', 'Try making something',
      'In the practice marketplace, browse sample collections, try a play-money buy, list or offer, or make a practice collection in Studio / Create. Everything uses play money.',
      'The practice marketplace shows the District print market collection and sample items.'],
    ['wallet', null, '', 'Practice with real market prices',
      'Try a practice wallet with simulated balances across several networks, with reference prices and 24-hour changes from a public market data source. Nothing is sent or purchased in this replay.',
      'Actual practice wallet interface showing simulated balances and reference market prices.'],
    ['arcade', null, '', 'Explore Grind Immersion',
      'Choose Orbit Run or Reef Drift in the free park arcade. District Explorer is a third first-person city experience: choose a landmark, walk and turn, then return to your original player position.',
      'Actual District Explorer first-person city capture of the Campus neighborhood.'],
    ['summit', null, '', 'Visit the expanded Conference Centre',
      'Open the City map and find Conference. The existing venue now has 1,008 modeled seats, a stage, workshop and registration lobby. Try the scripted Conference Space practice. Real summit registration and streaming remain closed.',
      'Actual game-engine capture of the expanded Summit auditorium.'],
    ['proof', null, '', 'See how certificates work',
      'Each passed lesson adds to your in-game CV. Earn a certificate by finishing the required lessons in a section and its final check if there is one. Optional Playground drills do not award certificates on their own.',
      'An example of the in-game certificate screen, not an award for the first lesson.'],
    ['cv', null, '', 'Prove it',
      'Guests keep their CV on this device. After signing in and verifying an eligible completion, you can share your certificate. Your CV records what you learned, not a payment or a purchase.',
      'A sample guest learning record in the in-game CV, showing the completed internet lesson.'],
  ]
  // Preserve links people shared from the old navigation-first replay.
  const legacy = ['enter','path','walk','walk','walk','walk','lesson','proof','cv','cv','practice','walk','practice']
  const chapterAt = {enter:'enter',path:'enter',walk:'enter',lesson:'lesson',mentor:'lesson',
    practice:'practice',scam:'scam',market:'market',creator:'practice',wallet:'wallet',arcade:'arcade',summit:'summit',proof:'proof',cv:'proof'}

  const find = id => root.querySelector('#' + id)
  const phone = find('phone'), screen = find('screen'), spot = find('spot'), firstLesson = find('spot-lesson')
  const preview = find('mentor-preview'), film = find('mentor-film'), fallback = find('mentor-fallback')
  const lab = mountPreviewChart(find, () => pause())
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
  // For the Studio title only, measured from the two actual capture viewports.
  const studioOpen = () => wide.matches
    ? { size: [1280,800], city: [76.8,682,162.5,54], image: '/screens/studio/editorial-opening-desktop.webp' }
    : { size: [390,844], city: [20,716,162.5,52], image: '/screens/studio/editorial-opening-phone.webp' }
  const currentOpening = n => studio && steps[n][0] === 'enter'
  // These screens were captured at the same sizes as the Studio opening. Keep the
  // original replay intact on production; only Studio builds choose this set.
  const studioScene = n => ['wallet','arcade','market','summit','scam'].includes(steps[n][0]) || (studio && ['path','walk','lesson','creator','proof','cv'].includes(steps[n][0]))
  const source = n => {
    if (currentOpening(n)) return studioOpen().image
    if (studio && steps[n][0] === 'walk') return '/screens/studio/clear-walk-' + (wide.matches ? 'desktop' : 'phone') + '.webp'
    if (steps[n][0] === 'scam') return '/screens/studio/scam-score-' + (wide.matches ? 'desktop' : 'phone') + '.webp'
    if (steps[n][0] === 'market') return '/screens/studio/market-venues-' + (wide.matches ? 'desktop' : 'phone') + '.webp'
    if (steps[n][0] === 'summit') return '/screens/studio/summit-auditorium-1280.jpg'
    if (steps[n][0] === 'arcade') return '/screens/studio/explorer-' + (wide.matches ? 'plaza-desktop' : 'campus-phone') + '.webp'
    if (studioScene(n)) return '/screens/studio/replay-' + steps[n][0] + '-' + (wide.matches ? 'desktop' : 'phone') + '.webp'
    return '/demo/replay-' + (wide.matches ? 'wide-' : '') + steps[n][0] + '.webp'
  }
  const activeBox = n => currentOpening(n) ? studioOpen().city : studioScene(n) ? null : wide.matches ? desktopBoxes[steps[n][0]] : steps[n][1]

  let index = 0, timer, playing = false, origin
  function pause() {
    playing = false
    clearTimeout(timer)
    auto.textContent = 'Watch'
    auto.setAttribute('aria-pressed','false')
  }
  function schedule() {
    clearTimeout(timer)
    if (playing && index < last && (['mentor','practice'].includes(steps[index][0]) || (screen.complete && screen.naturalWidth))) {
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
    const studioTitle = currentOpening(n)
    const [sceneWidth, sceneHeight] = file === 'summit' ? [1280,800] : studioTitle || studioScene(n) ? studioOpen().size : wide.matches ? [1366, 768] : [390, 844]
    const studioSample = studio && ['creator','proof','cv'].includes(file)
    const sampleAlt = {
      creator: 'The Studio game’s practice marketplace with sample collections.',
      proof: 'An example guest who finished The Internet is invited to sign in to request its section certificate.',
      cv: 'An example guest CV records one lesson pass and an Internet section still in progress.',
    }
    const label = studioTitle ? 'Enter the City' : wide.matches && file === 'walk' ? 'Start your first lesson' : mobileLabel
    root.dataset.layout = wide.matches ? 'desktop' : 'phone'
    const done = n === last
    if (done) pause()
    const hadFocus = document.activeElement === spot || document.activeElement === firstLesson || document.activeElement === auto
    const mentor = file === 'mentor', chart = file === 'practice'
    preview.hidden = !mentor
    lab.show(chart)
    screen.hidden = mentor || chart
    if (mentor && !film.hasAttribute('src')) {
      if (studio) {
        const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection
        const saveData = connection?.saveData || /^(slow-)?2g$|^3g$/.test(connection?.effectiveType || '')
        film.src = fallback.href = saveData ? '/demo/campus-studio-masterclass-portrait-mentor-intro.mp4' : '/demo/campus-studio-masterclass-hd-mentor-intro.mp4'
        film.poster = '/campus/films/masterclass-mentor-intro.webp'
      } else {
        film.src = film.canPlayType('video/mp4; codecs="avc1.42E01E, mp4a.40.2"') ? '/demo/campus-mentor-intro.mp4' : '/demo/mentor-preview.webm'
      }
    }
    if (!mentor && !film.paused) film.pause()
    if (!mentor && !chart && screen.getAttribute('src') !== source(n)) {
      spot.hidden = firstLesson.hidden = true
      find('missing').hidden = true
      screen.src = source(n)
    }
    screen.alt = studioSample ? sampleAlt[file] : studioTitle ? 'Studio opening screen with the headline Learn real digital skills by playing and the Enter the City button.' : wide.matches ? 'Desktop game screen: ' + (file === 'enter' ? 'The Campus group photo and Enter the City button.' : alt) : alt
    phone.dataset.view = file
    phone.style.setProperty('--capture-ratio', `${sceneWidth} / ${sceneHeight}`)
    find('count').textContent = (n + 1) + ' of ' + steps.length
    find('heading').textContent = heading
    const studioWalk = wide.matches
      ? 'Use WASD or the arrow keys, drag to look around, and follow the gold beam to Campus.'
      : 'Drag the joystick to walk or drag its handle to move it. Follow the gold beam or tap Campus in the bottom dock.'
    find('body').textContent = studio && file === 'walk' ? studioWalk : studioTitle ? 'Tap Enter the City to explore the free 3D learning city, or open More to try the first lesson as a guest.' : studio && mentor ? 'Watch Zahra’s 10-second Studio lesson, in 1080p HD on a fast connection. Data Saver uses the standard video.' : wide.matches && file === 'walk'
      ? 'Follow the gold beam to Campus or select the lesson button. Use WASD or the arrow keys to walk and drag to look around.' : body
    find('stamp').hidden = !studioSample && !['proof','cv','wallet','arcade','market','summit'].includes(file)
    find('stamp').textContent = file === 'scam' ? 'Practice only · sample score' : file === 'market' ? 'Practice only · simulated fill' : file === 'wallet' ? 'Practice only · captured prices' : file === 'summit' ? 'Venue only · registration closed' : file === 'arcade' ? 'Actual engine capture' : studioSample ? 'Game UI · sample progress' : 'Example only'
    for (const chapter of chapters) {
      if (chapter.dataset.demoStep === chapterAt[file]) chapter.setAttribute('aria-current','step')
      else chapter.removeAttribute('aria-current')
    }
    bars.forEach((bar, i) => bar.className = i < n ? 'past' : i === n ? 'active' : '')
    back.disabled = !n
    next.textContent = done ? 'Watch again' : 'Next'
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
    if (studioTitle && studioOpen().lesson) {
      const [x, y, w, h] = studioOpen().lesson
      Object.assign(firstLesson.style, { left: x / sceneWidth * 100 + '%', top: y / sceneHeight * 100 + '%',
        width: w / sceneWidth * 100 + '%', height: h / sceneHeight * 100 + '%' })
    }
    firstLesson.hidden = true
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
    firstLesson.hidden = true
    find('missing').hidden = true
    schedule()
  }
  screen.onerror = () => { if (['mentor','practice'].includes(steps[index][0])) return; pause(); spot.hidden = firstLesson.hidden = true; find('missing').hidden = false }
  film.addEventListener('play', pause)
  film.addEventListener('error', () => {
    if (studio && film.getAttribute('src') === '/demo/campus-studio-masterclass-hd-mentor-intro.mp4') {
      film.src = fallback.href = '/demo/campus-studio-masterclass-portrait-mentor-intro.mp4'
      film.load()
      return
    }
    if (studio && film.getAttribute('src') === '/demo/campus-studio-masterclass-portrait-mentor-intro.mp4') {
      film.src = fallback.href = '/demo/campus-mentor-studio-preview.mp4'
      film.load()
      return
    }
    fallback.hidden = false
  })
  for (const chapter of chapters) chapter.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.shiftKey || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    pause()
    show(steps.findIndex(([id]) => id === chapter.dataset.demoStep))
  })
  back.onclick = () => move(-1)
  next.onclick = () => move(index === last ? -last : 1)
  spot.onclick = () => move(1)
  firstLesson.onclick = () => { pause(); show(steps.findIndex(([id]) => id === 'lesson')) }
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
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.defaultPrevented || event.target.closest?.('video,#chart-preview')) return
    if (event.key === 'ArrowRight') move(1)
    else if (event.key === 'ArrowLeft') move(-1)
    else if (event.key === ' ' && !event.target.closest('a,button,video,summary,input,textarea,select')) move(1)
    else return
    event.preventDefault()
  })
  phone.addEventListener('touchstart', event => {if (event.target.closest('video,#chart-preview')) return; origin = event.touches.length === 1 ? event.touches[0] : null}, {passive:true})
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

function mountPreviewChart(find, pauseTour) {
  // A short fixed lesson, not an exchange quote: [open, high, low, close].
  const candles = [
    [113,116,109,111],[111,113,106,108],[108,110,104,105],[105,107,100,103],
    [103,106,96,105],[105,108,102,107],[107,110,104,105],[104,112,103,111],
    [111,115,109,114],[114,116,110,112],[112,119,111,118],[118,121,115,120],
    [120,121,116,117],[117,123,116,122],[122,126,120,125],
  ]
  const patterns = new Map([[4,'Hammer'],[7,'Bullish engulfing']])
  const root = find('chart-preview'), svg = find('demo-candles'), label = find('demo-candle-name'), status = find('demo-replay-status')
  const start = find('demo-replay-start'), play = find('demo-replay-play'), step = find('demo-replay-step'), full = find('demo-replay-full')
  let n=candles.length, replay=false, ticker=0
  const x=i=>22+i*23,y=price=>188-(price-95)*4.8
  const add=(tag,attrs,text='')=>{
    const e=document.createElementNS('http://www.w3.org/2000/svg',tag)
    for(const [name,value] of Object.entries(attrs))e.setAttribute(name,String(value))
    if(text)e.textContent=text
    svg.append(e);return e
  }
  function inspect(i) {
    pauseTour()
    const [o,h,l,c]=candles[i]
    label.textContent=(patterns.get(i)??(c>=o?'Bullish candle':'Bearish candle'))+' · Open '+o+' · Close '+c+' · Range '+l+'–'+h
  }
  function draw() {
    svg.replaceChildren()
    for(const tick of [100,105,110,115,120,125]){
      add('line',{x1:8,x2:365,y1:y(tick),y2:y(tick),stroke:'#d7e2db'})
      add('text',{x:372,y:y(tick)+3,fill:'#486457','font-size':10},String(tick))
    }
    for(let i=0;i<n;i++){
      const [o,h,l,c]=candles[i],mark=patterns.get(i),color=c>=o?'#0b8759':'#b83843'
      add('line',{x1:x(i),x2:x(i),y1:y(h),y2:y(l),stroke:color,'stroke-width':2})
      add('rect',{x:x(i)-4.7,y:Math.min(y(o),y(c)),width:9.4,height:Math.max(2,Math.abs(y(o)-y(c))),fill:color,rx:1.5})
      if(mark){
        add('circle',{cx:x(i),cy:y(h)-7,r:3.6,fill:'#907126'})
        const tx=x(i)+(i===4?-21:7),ty=i===4?203:76
        add('path',{d:'M'+x(i)+' '+(y(h)-11)+' L'+x(i)+' '+(ty+(i===4?-12:6)),stroke:'#907126','stroke-width':1,fill:'none'})
        add('text',{x:tx,y:ty,fill:'#57401f','font-size':12,'font-weight':750},mark)
      }
      const hit=add('rect',{x:x(i)-11,y:12,width:22,height:192,fill:'transparent','data-candle':i})
      hit.addEventListener('pointerdown',()=>inspect(i))
    }
    status.textContent=replay ? n+' of '+candles.length+' bars'+(n===candles.length?' · Replay complete':'') : ''
    start.hidden=replay;play.hidden=step.hidden=full.hidden=!replay
    play.disabled=step.disabled=n===candles.length
    root.dataset.visibleBars=String(n)
  }
  function stop(){
    clearInterval(ticker);ticker=0;play.textContent='Play'
  }
  function reset(){
    stop();n=candles.length;replay=false;label.textContent='Tap any candle to inspect it.';draw()
  }
  function advance(){
    if(n>=candles.length)return
    n++;draw()
    if(patterns.has(n-1))inspect(n-1)
    if(n===candles.length)stop()
  }
  start.onclick=()=>{pauseTour();n=4;replay=true;label.textContent='Play or step to reveal the next candle.';draw();play.focus({preventScroll:true})}
  play.onclick=()=>{pauseTour();if(ticker)return stop();play.textContent='Pause';advance();if(n<candles.length)ticker=setInterval(advance,820)}
  step.onclick=()=>{pauseTour();stop();advance()}
  full.onclick=()=>{reset();start.focus({preventScroll:true})}
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  return {show(on){if(root.hidden===!on)return;root.hidden=!on;reset()}}
}

// An explicit Discover campaign follows the player into the real game.
{const q=new URLSearchParams(location.search),src=q.get('src')||'';
 if(/^discover(?:-[a-z0-9._-]{1,15})?$/.test(src)){
  document.querySelectorAll('a[href^="/?"]').forEach(a=>{
   const link=new URL(a.getAttribute('href'),location.origin);
   link.searchParams.set('src',src);a.href=link.pathname+link.search+link.hash;
  });
 }
}
