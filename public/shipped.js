// Build notes fill gaps before and between the player announcements. Keep
// these dated milestones out of the in-game notification and push feeds.
const milestones = [
  // 31 October is documented as the start of development, not a launch date.
  ['2026-10-31', 'Work begins on Grind District', 'The first build already had rooms you could walk into: a Campus lecture hall, the trading floor and a creator studio.'], // dce56525, fbf5866d
  ['2026-11-01', 'The city gets a map', 'A bird’s-eye view marked your position and let you tap a pin to find a place.'], // bdafaa26
  ['2026-11-02', 'A gold marker points the way', 'New players could follow the marker to the Learning Hall and open their first course at the door.'], // 735d9632
  ['2026-11-07', 'Courses meet careers', 'The career screen brought job paths and their courses together, with a way to start or review a lesson.'], // 91a5917d, 6ece575f
  ['2026-11-08', 'A better view indoors', 'Walls between you and your character moved out of view so the camera could keep its distance.'], // febe77a0
  ['2026-11-09', 'Wind in the trees', 'Leaves began to sway above sandy ground. Wind and birds joined the city soundtrack.'], // 97461972
  ['2026-11-10', 'Six worlds take shape on Campus', 'The new learning path introduced missions and practical checks, with the Earning Map in World 5.'], // 261de842
  ['2026-11-11', 'A certificate worth sharing', 'Course certificates took on a cream and gold design with the city logo, a time stamp and a page of their own.'], // 6a72ce06
  ['2026-11-12', 'A place to practise peer-to-peer trades', 'The trading floor added a simulated escrow desk where you could practise buying from a merchant without risking real money.'], // 24c738dc
  ['2026-11-13', 'Zahra welcomes new players', 'A short tour introduced the controls, Campus and the jobs you could try around the city.'], // 65a80d7d
  ['2026-11-14', 'From the raceway to the bay', 'Players could drive through the streets, race at Grind Raceway or take a boat onto the water.'], // 394ef411
  ['2026-11-16', 'A journal for your day in the city', 'Lessons, jobs and visits came together on a single card you could share.'], // 5fe4ab99
  ['2026-11-18', 'Your character takes the leap', 'The cliff climb and skydive began using your own character and clothes.'], // dca99824
  ['2026-11-21', 'Return to the same city', 'Ground textures, shadows and reflections came back when you reopened a minimised browser.'], // be573ae9
  ['2026-11-29', 'A clearer sign-in message', 'If a wallet sign-in failed, the game began showing the reason the wallet gave.'], // 6a20eabf
  ['2026-12-06', 'A new look for Life Skills', 'All ten lessons got their own illustrations. The Career button in the menu became Learn.'], // ac42dab2, 85dae134
]

// Public archive entries only. These do not create game notifications, email or phone alerts.
const releaseNotes = [
  ["2026-12-19","Multichain Wallet and Token Studio","Practise with six demo networks in Playground Wallet, or try an approval that needs more than one signer in Multisig. In Token Studio, build a mock supply and allocation, read a short coding example or rehearse a launch. All in-game simulation; nothing is sent or deployed to a real chain."],
  ["2026-12-19","More practice in Trading & DeFi","Chart Lab can load market candles where available, replay bars and show volume, patterns and indicators. Spot and Perps have separate practice desks. In DeFi, try adding or removing liquidity, staking, lending and borrowing with play money."],
  ["2026-12-19","A clearer path between lessons and practice","Selected Campus lessons link to the matching Playground activity and back. Explore the reorganized practice desks, including Hot and Cold Wallet and the NFT Marketplace."],
  ["2026-12-19","One activity card and a private Diary","Open Profile → My card for one picture with your avatar and the day’s activity. In Diary, choose a recorded day and download that day’s PDF. The Balance panel has more room and tighter controls. Screen time is visible again in Settings for signed-in players."],
  ["2026-12-19","Tidier city controls and Gadgets","The four-way Camera shortcut follows the joystick’s upper-left curve between Gallery and Mentor. Gallery and Menu stay in place. Gadget pictures no longer repeat the item name. Control center shows only device layouts you own. Drag the round Zahra Mentor button to move it, or tap for tips."],
  ["2026-12-19","New Campus openings and wallet decisions","The 49 Campus lessons now have a new first visual for eligible English learners. Try mock decisions in Wallet safety & seed phrases and Custody. The Blockchain trilemma lesson now uses its correct name."],
  ["2026-12-19","Four captioned Zahra lessons","Watch Red flags everywhere, P2P and OTC sharks, Spotting scams & rug pulls, and Three ways in: Money, Skills, Time. Sign in to download these four for offline study. The scam inbox has a mentor opening clip."],
  ["2026-12-19","A Campus photo and a clearer welcome","The opening now shows the Campus group photo and the headline “Take your first Web3 class for free inside a game,” with a shorter line about lessons, play money and your in-game CV. The full Campus photo is a little bigger and the welcome text takes up less room on phone and PC. Shared links still show the overhead city."],
]

const $ = id => document.getElementById(id)
const element = (type, text, cls) => {
  const node = document.createElement(type)
  if (text != null) node.textContent = text
  if (cls) node.className = cls
  return node
}
// These are calendar dates, never timestamps. UTC keeps a reader's device
// zone from moving an update to the previous day.
const validDate = value => {
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return false
  const d = new Date(value + 'T00:00:00Z')
  return Number.isFinite(+d) && d.toISOString().slice(0, 10) === value
}
const format = (day, options) => new Date(day + 'T00:00:00Z')
  .toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' })
const full = day => format(day, { day: 'numeric', month: 'long', year: 'numeric' })
const brief = (day, year = true) => format(day, { day: 'numeric', month: 'short', year: year ? 'numeric' : undefined })
const quantity = (n, singular, plural = singular + 's') => n + ' ' + (n === 1 ? singular : plural)

function groupNotes(updates) {
  const groups = new Map()
  const add = (date, entry) => {
    if (!groups.has(date)) groups.set(date, [])
    groups.get(date).push(entry)
  }
  for (const [date, title, body] of milestones) add(date, { title, body, milestone: true })
  // IDs in the original feed omit the year; u1115b is a second batch
  // from the same day. Prefer an explicit date for new notes.
  let year = 2026, previousMonth = 0
  for (const entry of updates) {
    let date = entry.date
    if (!validDate(date)) {
      const m = /^u(\d\d)(\d\d)[a-z]*-/i.exec(entry.id)
      if (!m) { add('', entry); continue }
      if (previousMonth === 12 && Number(m[1]) === 1) year++
      date = String(year) + '-' + m[1] + '-' + m[2]
    }
    if (!validDate(date)) { add('', entry); continue }
    year = Number(date.slice(0, 4))
    previousMonth = Number(date.slice(5, 7))
    add(date, entry)
  }
  for (const [date, title, body] of releaseNotes) add(date, { title, body })
  for (const entries of groups.values()) entries.reverse()
  return groups
}

function issue(date, entries, open) {
  const block = element('details', null, 'issue')
  block.open = open
  const summary = element('summary')
  const day = element(date ? 'time' : 'span', date ? full(date) : 'Undated notes')
  if (date) day.dateTime = date
  const label = entries.every(e => e.milestone) ? 'Build note' : quantity(entries.length, 'update')
  summary.append(day, element('span', label, 'badge'))
  block.append(summary)
  const render = () => {
    if (!block.open || block.childElementCount > 1) return
    const notes = element('div', null, 'notes')
    const more = element('div')
    more.id = 'more-' + (date || 'undated')
    more.hidden = true
    entries.forEach((entry, i) => {
      const article = element('article', null, 'item')
      article.append(element('h3', entry.title), element('p', entry.body))
      ;(i < 2 ? notes : more).append(article)
    })
    if (entries.length > 2) {
      const message = 'Show ' + (entries.length - 2) + ' more'
      const show = element('button', message, 'expand')
      show.type = 'button'
      show.setAttribute('aria-expanded', 'false')
      show.setAttribute('aria-controls', more.id)
      show.onclick = () => {
        more.hidden = !more.hidden
        show.setAttribute('aria-expanded', String(!more.hidden))
        show.textContent = more.hidden ? message : 'Show less'
      }
      notes.append(show, more)
    }
    block.append(notes)
  }
  block.addEventListener('toggle', render)
  render()
  return block
}

function start(groups) {
  const dates = [...groups.keys()].sort().reverse()
  const dated = dates.filter(Boolean)
  const first = dated.at(-1), latest = dated[0]
  let startDay, endDay, month, share
  for (const input of [$('from'), $('to')]) {
    input.min = first
    input.max = latest
    input.addEventListener('input', () => { $('range-error').hidden = true })
  }
  const inBounds = date => validDate(date) && date >= first && date <= latest

  function calendar(next) {
    month = next
    const [y, m] = month.split('-').map(Number)
    $('month').textContent = format(month + '-01', { month: 'long', year: 'numeric' })
    $('prev').disabled = month <= first.slice(0, 7)
    $('next-month').disabled = month >= latest.slice(0, 7)
    const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7
    const length = new Date(Date.UTC(y, m, 0)).getUTCDate()
    $('days').replaceChildren()
    for (let i = 1; i <= length; i++) {
      const date = month + '-' + String(i).padStart(2, '0')
      const day = element('button', i)
      day.type = 'button'
      if (i === 1) day.style.gridColumnStart = String(offset + 1)
      day.disabled = !groups.has(date)
      const count = groups.get(date)?.length || 0
      day.setAttribute('aria-label', full(date) + ', ' + quantity(count, 'entry', 'entries'))
      if (startDay === date && endDay === date) day.setAttribute('aria-pressed', 'true')
      else if ((startDay !== first || endDay !== latest) && date >= startDay && date <= endDay) day.className = 'inside'
      day.onclick = () => select(date, date)
      $('days').append(day)
    }
  }

  function moveMonth(by) {
    const [y, m] = month.split('-').map(Number)
    calendar(new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7))
    if (document.activeElement === document.body) $(by < 0 ? 'next-month' : 'prev').focus()
  }
  $('prev').onclick = () => moveMonth(-1)
  $('next-month').onclick = () => moveMonth(1)

  function select(from, to, interactive = true) {
    startDay = from
    endDay = to
    const all = from === first && to === latest
    const one = from === to
    const visible = all ? dates : dated.filter(day => day >= from && day <= to)
    $('range-error').hidden = true
    $('from').value = from
    $('to').value = to
    $('all').hidden = all
    $('picker').open = false
    $('span').textContent = one ? brief(from) : brief(from, from.slice(0,4) !== to.slice(0,4)) + ' – ' + brief(to)
    $('count').textContent = quantity(visible.length, 'date') + ' · ' + quantity(visible.reduce((n, d) => n + groups.get(d).length, 0), 'entry', 'entries')
    $('list').replaceChildren(...visible.map((d, i) => issue(d, groups.get(d), i === 0)))
    if (!visible.length) {
      const empty = element('p', 'No notes in this range. Pick a marked day in the calendar or show all dates.', 'empty')
      $('list').append(empty)
    }
    calendar(to.slice(0, 7))
    // Share only archive filters. Never pass through unrelated query parameters.
    share = new URL('/shipped.html?src=shipped', location.origin)
    const current = new URL(location.href)
    for (const key of ['date', 'from', 'to']) current.searchParams.delete(key)
    const filters = all ? {} : one ? { date: from } : { from, to }
    for (const [key, value] of Object.entries(filters)) {
      current.searchParams.set(key, value)
      share.searchParams.set(key, value)
    }
    if (interactive) {
      if (current.href !== location.href) history.pushState(null, '', current)
      $('picker').querySelector('summary').focus({ preventScroll: true })
      $('picker').scrollIntoView({ block: 'nearest' })
    }
  }

  function readLocation() {
    const q = new URLSearchParams(location.search)
    const day = q.get('date'), from = q.get('from') || first, to = q.get('to') || latest
    if (inBounds(day)) select(day, day, false)
    else if (inBounds(from) && inBounds(to) && from <= to) select(from, to, false)
    else select(first, latest, false)
  }

  $('range').onsubmit = event => {
    event.preventDefault()
    const from = $('from').value, to = $('to').value
    if (from > to) {
      $('range-error').textContent = 'Choose an end date on or after the start date.'
      $('range-error').hidden = false
      $('to').focus()
      return
    }
    select(from, to)
  }
  $('all').onclick = $('reset').onclick = () => select(first, latest)
  $('first').onclick = () => select(first, first)
  $('latest').onclick = () => select(latest, latest)
  let copied
  $('copy').onclick = async () => {
    try {
      await navigator.clipboard.writeText(share.href)
      const label = $('copy').querySelector('span')
      label.textContent = 'Copied'
      clearTimeout(copied)
      copied = setTimeout(() => { label.textContent = 'Copy link' }, 1800)
    } catch { prompt('Copy this link', share.href) }
  }
  window.addEventListener('popstate', readLocation)
  readLocation()
  $('archive').hidden = false
}

fetch('/updates.json', { cache: 'no-cache' })
  .then(response => { if (!response.ok) throw new Error('Feed unavailable'); return response.json() })
  .then(data => {
    if (!Array.isArray(data.updates) || !data.updates.length) throw new Error('Empty feed')
    start(groupNotes(data.updates))
  })
  .catch(() => {
    const error = element('p', 'Could not load the archive. Check your connection and try again.', 'err')
    error.setAttribute('role', 'alert')
    const retry = element('button', 'Try again', 'btn')
    retry.type = 'button'
    retry.onclick = () => location.reload()
    $('list').replaceChildren(error, retry)
  })
