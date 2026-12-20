// Birthdays, zodiac readings and holidays.
// - Birthday (month and day only, no year) is kept on this device beside the save slot, not inside the save.
//   The day before, a reminder; on the day, the city celebrates (confetti, a greeting) and gives a $25 in-game
//   gift once a year.
// - Zodiac sign from the birthday with a short daily reading, for fun.
// - Days the city marks: world days and crypto history (religious days stay off, the owner's call on 3 Dec).
import { earnCash, getSave, slotKey } from './state.ts'
import { addStrings, lang, t } from './i18n.ts'
import './profileSnapshot.css'

type MD = { m: number; d: number }
const BDAY = () => `${slotKey()}.birthday`
const read = (k: string) => { try { return localStorage.getItem(k) } catch { return null } }
const write = (k: string, v: string) => { try { localStorage.setItem(k, v) } catch { /* session only */ } }
export function getBirthday(): MD | null {
  const m = /^(\d{2})-(\d{2})$/.exec(read(BDAY()) ?? '')
  return m ? { m: Number(m[1]), d: Number(m[2]) } : null
}
export function setBirthday(b: MD | null): void {
  if (!b) { try { localStorage.removeItem(BDAY()) } catch { /* */ } return }
  write(BDAY(), `${String(b.m).padStart(2, '0')}-${String(b.d).padStart(2, '0')}`)
}

// ---------- Zodiac ----------
const SIGNS = [
  { name: 'Capricorn', sym: '♑', from: [12, 22], trait: 'Patient and practical: you build things that last.' },
  { name: 'Aquarius', sym: '♒', from: [1, 20], trait: 'Original and community-minded: you see what others miss.' },
  { name: 'Pisces', sym: '♓', from: [2, 19], trait: 'Kind and imaginative: you learn by feeling it out.' },
  { name: 'Aries', sym: '♈', from: [3, 21], trait: 'Bold and quick to start: first through the door.' },
  { name: 'Taurus', sym: '♉', from: [4, 20], trait: 'Steady and loyal: you hold through the noise.' },
  { name: 'Gemini', sym: '♊', from: [5, 21], trait: 'Curious and quick: you learn two things at once.' },
  { name: 'Cancer', sym: '♋', from: [6, 21], trait: 'Caring and protective: you look after your people.' },
  { name: 'Leo', sym: '♌', from: [7, 23], trait: 'Warm and confident: the room lights up when you speak.' },
  { name: 'Virgo', sym: '♍', from: [8, 23], trait: 'Careful and exact: you read the small print.' },
  { name: 'Libra', sym: '♎', from: [9, 23], trait: 'Fair and social: you bring people together.' },
  { name: 'Scorpio', sym: '♏', from: [10, 23], trait: 'Focused and deep: you see through a scam.' },
  { name: 'Sagittarius', sym: '♐', from: [11, 22], trait: 'Free and adventurous: you love a new path.' },
] as const
export function zodiac(b: MD): (typeof SIGNS)[number] {
  // The last sign whose start is on or before the date (Capricorn wraps the year).
  let hit: (typeof SIGNS)[number] = SIGNS[0]
  for (const s of SIGNS.slice(1)) if (b.m > s.from[0] || (b.m === s.from[0] && b.d >= s.from[1])) hit = s
  if (b.m === 12 && b.d >= 22) hit = SIGNS[0]
  return hit
}
const READINGS = [
  'A good day to finish one lesson you started.',
  'Check the address twice before you send anything.',
  'Someone in the plaza could use a hello. Greet them.',
  'Patience pays. Skip the impulsive trade today.',
  'Write down one thing you learned and share it.',
  'Your streak loves consistency. Show up, even for five minutes.',
  'A message to a friend could open a door.',
  'Visit a building you have not tried yet. Curiosity is your edge.',
  'Review your books: assets in, liabilities out.',
  'Rest is part of the grind. Take a seat at the café.',
  'Your CV grows one pass at a time.',
  'Trust, but verify. Read before you sign.',
  'Help a newcomer today; teaching is learning twice.',
  'Small, steady steps beat one big leap.',
]
export function readingFor(signIndex: number, day = new Date()): string {
  const start = new Date(day.getFullYear(), 0, 0)
  const doy = Math.floor((day.getTime() - start.getTime()) / 86_400_000)
  return READINGS[(doy * 7 + signIndex * 3) % READINGS.length]!
}

// ---------- Holidays ----------
export type Holiday = { name: string; kind: 'world' | 'web3' | 'islam'; emoji: string; greet: string }
// The days the city marks (owner, 3 Dec: no religion, keep it to Web3 and fun): a few world days everyone shares
// and the big dates in crypto history. Fixed dates, so they read the same in every country.
const DAYS: Array<{ m: number; d: number; name: string; kind: Holiday['kind']; emoji: string; greet: string }> = [
  { m: 1, d: 1, name: "New Year's Day", kind: 'world', emoji: '🎉', greet: 'Happy New Year!' },
  { m: 1, d: 3, name: 'Bitcoin Genesis Day', kind: 'web3', emoji: '₿', greet: "Bitcoin's first block was mined on this day in 2009." },
  { m: 3, d: 8, name: "International Women's Day", kind: 'world', emoji: '💜', greet: "Happy International Women's Day!" },
  { m: 4, d: 22, name: 'Earth Day', kind: 'world', emoji: '🌍', greet: 'Happy Earth Day!' },
  { m: 5, d: 22, name: 'Bitcoin Pizza Day', kind: 'web3', emoji: '🍕', greet: 'On this day in 2010, 10,000 BTC bought two pizzas.' },
  { m: 7, d: 30, name: "Ethereum's birthday", kind: 'web3', emoji: '⟠', greet: 'Ethereum went live on this day in 2015.' },
  { m: 8, d: 12, name: 'International Youth Day', kind: 'world', emoji: '✨', greet: 'Happy International Youth Day!' },
  { m: 10, d: 31, name: 'Bitcoin White Paper Day', kind: 'web3', emoji: '📄', greet: 'The Bitcoin white paper came out on this day in 2008.' },
]
function cityDays(d: Date): Holiday[] {
  const m = d.getMonth() + 1, day = d.getDate()
  return DAYS.filter((x) => x.m === m && x.d === day).map(({ name, kind, emoji, greet }) => ({ name, kind, emoji, greet }))
}
let hijriFmt: Intl.DateTimeFormat | null | undefined
function hijri(d: Date): { m: number; d: number } | null {
  if (hijriFmt === undefined) { try { hijriFmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { day: 'numeric', month: 'numeric', year: 'numeric' }) } catch { hijriFmt = null } }
  if (!hijriFmt) return null
  try { const p = hijriFmt.formatToParts(d); const g = (k: string) => Number(p.find((x) => x.type === k)?.value); const m = g('month'), dd = g('day'); return m && dd ? { m, d: dd } : null } catch { return null }
}
const WITH_FAITH_DAYS = false as boolean
const ISLAMIC: Array<{ m: number; d: number; name: string; emoji: string; greet: string }> = [
  { m: 1, d: 1, name: 'Islamic New Year', emoji: '🌙', greet: 'Happy Hijri New Year!' },
  { m: 1, d: 10, name: 'Ashura', emoji: '🌙', greet: 'A blessed Ashura to all who observe it.' },
  { m: 3, d: 12, name: 'Mawlid an-Nabi', emoji: '🌙', greet: 'Mawlid an-Nabi, observed by many Muslims today.' },
  { m: 7, d: 27, name: "Isra and Mi'raj", emoji: '✨', greet: "A blessed Isra and Mi'raj." },
  { m: 9, d: 1, name: 'Ramadan begins', emoji: '🌙', greet: 'Ramadan Mubarak!' },
  { m: 9, d: 27, name: 'Laylat al-Qadr', emoji: '✨', greet: 'Laylat al-Qadr: a night of prayer for many.' },
  { m: 10, d: 1, name: 'Eid al-Fitr', emoji: '🌙', greet: 'Eid Mubarak!' },
  { m: 12, d: 9, name: 'Day of Arafah', emoji: '🕋', greet: 'A blessed Day of Arafah.' },
  { m: 12, d: 10, name: 'Eid al-Adha', emoji: '🌙', greet: 'Eid al-Adha Mubarak!' },
]
export function holidaysOn(d: Date): Holiday[] {
  const out = cityDays(d)
  const h = hijri(d)
  // Religious days are off with the places of worship (the owner's call, 3 Dec).
  if (h && WITH_FAITH_DAYS) for (const e of ISLAMIC) if (e.m === h.m && e.d === h.d) out.push({ name: e.name, kind: 'islam', emoji: e.emoji, greet: e.greet })
  return out
}
export function upcoming(days = 120, from = new Date()): Array<{ date: Date; h: Holiday }> {
  const out: Array<{ date: Date; h: Holiday }> = []
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate())
  for (let i = 0; i <= days; i++) { for (const h of holidaysOn(d)) out.push({ date: new Date(d), h }); d.setDate(d.getDate() + 1) }
  return out
}

// ---------- Celebrations ----------
/** A short burst of confetti over the city (no canvas work after it ends). */
export function confetti(symbols = ['🎉', '🎊', '✨']): void {
  if (matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  // Never in a place of prayer (the masjid, the Barakah Club with its prayer corner).
  if (document.body.classList.contains('in-prayer-space')) return
  const box = document.createElement('div')
  box.className = 'confetti'
  box.setAttribute('aria-hidden', 'true')
  const colors = ['#1af38f', '#f2c14e', '#ff7a90', '#7ab8ff', '#ffffff']
  for (let i = 0; i < 70; i++) {
    const p = document.createElement('i')
    const emoji = i % 7 === 0
    if (emoji) p.textContent = symbols[i % symbols.length]!
    else p.style.background = colors[i % colors.length]!
    p.className = emoji ? 'emoji' : ''
    p.style.left = `${Math.random() * 100}%`
    p.style.animationDelay = `${Math.random() * 0.9}s`
    p.style.animationDuration = `${2.6 + Math.random() * 1.8}s`
    p.style.setProperty('--x', `${(Math.random() - 0.5) * 160}px`)
    p.style.setProperty('--r', `${Math.random() * 720 - 360}deg`)
    box.append(p)
  }
  document.body.append(box)
  window.setTimeout(() => box.remove(), 5200)
}
const today = () => new Date().toLocaleDateString('en-CA')
/** Run once when the player enters the city: birthday and holiday greetings (each once a day). */
export function celebrateToday(toast: (m: string) => void, note?: (title: string, body: string, key: string) => void): void {
  const now = new Date()
  const b = getBirthday()
  const name = getSave().name || 'friend'
  const once = (k: string) => { const key = `${slotKey()}.cal.${k}`; if (read(key) === today()) return false; write(key, today()); return true }
  if (b && b.m === now.getMonth() + 1 && b.d === now.getDate() && once('bday')) {
    confetti(['🎂', '🎉', '🎈'])
    toast(`${t('Happy birthday')}, ${name}! 🎂 The whole district is celebrating you today.`)
    const giftKey = `${slotKey()}.cal.gift`
    if (read(giftKey) !== String(now.getFullYear())) { write(giftKey, String(now.getFullYear())); earnCash(25, 'Birthday gift', 'A gift from the city on your birthday (once a year).') }
    note?.('Happy birthday! 🎂', `Have a great day, ${name}. Your $25 birthday gift is in your balance.`, `bday:${now.getFullYear()}`)
  } else if (b) {
    const tmr = new Date(now); tmr.setDate(now.getDate() + 1)
    if (b.m === tmr.getMonth() + 1 && b.d === tmr.getDate() && once('bday-eve')) {
      toast('Tomorrow is your birthday! 🎂 Come back for a surprise.')
      note?.('Birthday tomorrow 🎂', 'The city has something for you tomorrow.', `bday-eve:${now.getFullYear()}`)
    }
  }
  const hs = holidaysOn(now)
  if (hs.length && once('holiday')) {
    const h = hs[0]!
    window.setTimeout(() => {
      confetti([h.emoji, '✨'])
      toast(`${h.emoji} ${h.greet}`)
    }, b ? 6000 : 0)
    for (const x of hs) note?.(`${x.emoji} ${x.name}`, x.greet, `hol:${x.name}:${now.getFullYear()}`)
  }
}

// ---------- Profile card ----------
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const dateLabel = (d: Date, options: Intl.DateTimeFormatOptions) => d.toLocaleDateString(lang(), { calendar: 'gregory', ...options })
const dayNumber = (n: number) => String(n).padStart(2, '0')
const WORLD_NOTE: Record<string, string> = {
  "New Year's Day": 'The first day of the calendar year.',
  "International Women's Day": 'Recognises women’s achievements and calls for equality.',
  'Earth Day': 'A day to learn about and care for the environment.',
  'International Youth Day': 'Recognises young people’s role in their communities.',
}
type CalendarEntry = ReturnType<typeof upcoming>[number]
function calendarEntry({ date, h }: CalendarEntry): HTMLLIElement {
  const li = document.createElement('li')
  const time = document.createElement('time')
  time.dateTime = `${date.getFullYear()}-${dayNumber(date.getMonth() + 1)}-${dayNumber(date.getDate())}`
  time.textContent = dateLabel(date, { day: 'numeric', month: 'short' })
  time.title = dateLabel(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
  const content = document.createElement('div')
  const title = document.createElement('strong')
  title.textContent = h.name
  const note = document.createElement('small')
  note.textContent = WORLD_NOTE[h.name] ?? h.greet
  content.append(title, note)
  li.append(time, content)
  return li
}
function calendarList(items: CalendarEntry[]): HTMLUListElement {
  const list = document.createElement('ul'); list.className = 'cal-snapshot-list'
  for (const item of items) list.append(calendarEntry(item))
  return list
}
export function renderCalendar(): HTMLElement {
  const box = document.createElement('div'); box.className = 'cal-card'
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n }
  const paint = () => {
    box.replaceChildren()
    const b = getBirthday()
    // Birthday: month and day (no year is stored).
    const row = el('div', 'cal-bday')
    const mSel = el('select') as HTMLSelectElement; mSel.setAttribute('aria-label', 'Birth month')
    const dSel = el('select') as HTMLSelectElement; dSel.setAttribute('aria-label', 'Birth day')
    mSel.append(new Option('Month', ''), ...MONTHS.map((m, i) => new Option(m, String(i + 1))))
    const days = () => { const n = new Date(2024, Number(mSel.value || 1), 0).getDate(); const keep = dSel.value; dSel.replaceChildren(new Option('Day', ''), ...Array.from({ length: n }, (_, i) => new Option(String(i + 1), String(i + 1)))); if (Number(keep) <= n) dSel.value = keep }
    mSel.value = b ? String(b.m) : ''; days(); dSel.value = b ? String(b.d) : ''
    mSel.onchange = days
    const save = el('button', 'primary', b ? 'Update' : 'Save birthday') as HTMLButtonElement; save.type = 'button'
    save.onclick = () => { const m = Number(mSel.value), d = Number(dSel.value); if (!m || !d) return; setBirthday({ m, d }); paint() }
    row.append(mSel, dSel, save)
    box.append(el('p', 'cal-label', b ? `🎂 ${t('Birthday')}: ${b.d} ${MONTHS[b.m - 1]}` : `🎂 ${t('Add your birthday')} (month and day only)`), row)
    if (b) {
      const z = zodiac(b), idx = SIGNS.indexOf(z)
      const now = new Date(); let next = new Date(now.getFullYear(), b.m - 1, b.d)
      if (next < new Date(now.getFullYear(), now.getMonth(), now.getDate())) next = new Date(now.getFullYear() + 1, b.m - 1, b.d)
      const daysTo = Math.round((next.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 86_400_000)
      box.append(el('p', 'cal-count', daysTo === 0 ? 'Today is your birthday! 🎉' : `${daysTo} day${daysTo === 1 ? '' : 's'} to your birthday`))
      const zc = el('div', 'cal-zodiac')
      zc.append(el('span', 'cal-sym', z.sym), (() => { const w = el('div'); w.append(el('strong', '', z.name), el('small', '', z.trait), el('p', 'cal-read', `${t("Today's reading")}: ${readingFor(idx)}`), el('small', 'cal-fun', 'For fun only.')); return w })())
      box.append(zc)
    }
    // Prioritise Web3 milestones in the snapshot without removing the other dates.
    const upcomingDates = upcoming(366).filter((event, index, all) => all.findIndex((other) => other.h.name === event.h.name) === index)
    const milestones = upcomingDates.filter(({ h }) => h.kind === 'web3').slice(0, 2)
    const remaining = upcomingDates.filter((event) => !milestones.includes(event))
    const snapshot = el('section', 'cal-snapshot')
    snapshot.append(el('p', 'cal-snapshot-kicker', 'Coming up'), el('h4', 'cal-snapshot-title', 'Web3 milestones'), calendarList(milestones))
    if (remaining.length) {
      const disclosure = el('details', 'profile-snapshot-more cal-snapshot-more')
      disclosure.append(el('summary', 'profile-snapshot-summary', 'Other dates'), calendarList(remaining))
      snapshot.append(disclosure)
    }
    box.append(snapshot)
  }
  paint()
  return box
}

addStrings([
  ['Birthday', 'عيد الميلاد', '生日', 'Cumpleaños', 'Ranar haihuwa', 'Siku ya kuzaliwa', '誕生日', '생일', 'Doğum günü', 'Anniversaire', 'Aniversário', 'जन्मदिन', 'Ọjọ́ ìbí'],
  ['Birthday and calendar', 'عيد الميلاد والتقويم', '生日与日历', 'Cumpleaños y calendario', 'Ranar haihuwa da kalanda', 'Siku ya kuzaliwa na kalenda', '誕生日とカレンダー', '생일과 달력', 'Doğum günü ve takvim', 'Anniversaire et calendrier', 'Aniversário e calendário', 'जन्मदिन और कैलेंडर', 'Ọjọ́ ìbí àti kàlẹ́ńdà'],
  ['Add your birthday', 'أضف عيد ميلادك', '添加你的生日', 'Añade tu cumpleaños', 'Saka ranar haihuwarka', 'Ongeza siku yako ya kuzaliwa', '誕生日を追加', '생일 추가', 'Doğum gününü ekle', 'Ajoute ton anniversaire', 'Adicione seu aniversário', 'अपना जन्मदिन जोड़ें', 'Fi ọjọ́ ìbí rẹ kún un'],
  ['Save birthday', 'حفظ عيد الميلاد', '保存生日', 'Guardar cumpleaños', 'Ajiye ranar haihuwa', 'Hifadhi siku ya kuzaliwa', '誕生日を保存', '생일 저장', 'Doğum gününü kaydet', "Enregistrer l'anniversaire", 'Salvar aniversário', 'जन्मदिन सहेजें', 'Fi ọjọ́ ìbí pamọ́'],
  ['Happy birthday', 'عيد ميلاد سعيد', '生日快乐', 'Feliz cumpleaños', 'Barka da ranar haihuwa', 'Heri ya siku ya kuzaliwa', '誕生日おめでとう', '생일 축하해요', 'İyi ki doğdun', 'Joyeux anniversaire', 'Feliz aniversário', 'जन्मदिन मुबारक', 'Ẹ kú ọjọ́ ìbí'],
  ["Today's reading", 'قراءة اليوم', '今日运势', 'Lectura de hoy', 'Karatun yau', 'Utabiri wa leo', '今日の運勢', '오늘의 운세', 'Bugünün yorumu', 'Lecture du jour', 'Leitura de hoje', 'आज का राशिफल', 'Àsọtẹ́lẹ̀ òní'],
  ['Coming up', 'قريبًا', '即将到来', 'Próximamente', 'Masu zuwa', 'Zinazokuja', '近日', '다가오는 날', 'Yaklaşanlar', 'À venir', 'Em breve', 'आने वाले', 'Ń bọ̀'],
  ['Web3 milestones', 'محطات في تاريخ ويب 3', 'Web3 里程碑', 'Hitos de Web3', 'Muhimman ranakun Web3', 'Matukio muhimu ya Web3', 'Web3 の節目', '웹3의 주요 이정표', 'Web3 dönüm noktaları', 'Dates clés du Web3', 'Marcos do Web3', 'Web3 की अहम तारीखें', 'Àwọn ọjọ́ pàtàkì nínú Web3'],
  ['Other dates', 'تواريخ أخرى', '其他日期', 'Otras fechas', 'Sauran ranaku', 'Tarehe nyingine', 'ほかの日付', '다른 날짜', 'Diğer tarihler', 'Autres dates', 'Outras datas', 'अन्य तारीखें', 'Àwọn ọjọ́ míì'],
  ['Update', 'تحديث', '更新', 'Actualizar', 'Sabunta', 'Sasisha', '更新', '업데이트', 'Güncelle', 'Mettre à jour', 'Atualizar', 'अपडेट करें', 'Ṣe àtúnṣe'],
])
