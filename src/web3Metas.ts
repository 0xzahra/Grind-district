import './web3Metas.css'

type Era = { title: string; era: string; happened: string; next: string; signal: string; sources: readonly (readonly [string, string])[] }
export const web3Metas: readonly Era[] = [
  {
    title: 'ICO fundraising', era: '2016–2018 · Funding',
    happened: 'Project teams sold tokens to fund ideas before a product was ready. In July 2017 the U.S. SEC published its report on The DAO. It was one documented warning that calling an offer a token sale did not settle its legal status.',
    next: 'New standards made tokens useful for more than funding. NFTs let projects distinguish one item from another, while on-chain exchanges made it possible to trade without opening a conventional exchange account.',
    signal: 'Check working software, custody and published terms. A large fundraise measures capital collected, not a working product.',
    sources: [['SEC · The DAO investigation', 'https://www.sec.gov/newsroom/speeches-statements/corpfin-enforcement-statement-report-investigation-dao'], ['Ethereum · ERC-721 standard', 'https://eips.ethereum.org/EIPS/eip-721']],
  },
  {
    title: 'DeFi summer and liquidity rewards', era: '2020 · Incentives',
    happened: 'Protocols rewarded users for bringing liquidity. In September 2020 Uniswap announced UNI for past users and a separate liquidity mining program. The two rewards illustrate the difference between an airdrop for prior activity and an ongoing incentive.',
    next: 'Some products kept processing swaps after rewards changed. Others depended heavily on incentives. NFT communities grew alongside DeFi rather than replacing it.',
    signal: 'Compare fees paid by real users and liquidity after rewards end. Total deposits alone can be temporary.',
    sources: [['Uniswap · Introducing UNI', 'https://blog.uniswap.org/uni']],
  },
  {
    title: 'NFT mints, collectibles and identity', era: '2018 onward · Ownership',
    happened: 'ERC-721 gave Ethereum apps a common way to handle unique tokens. Artists and communities used NFT mints for collectibles and access. Domain projects used names as identities rather than pictures. A token does not automatically transfer copyright.',
    next: 'Mint waves returned in different forms, including collections with a low or zero mint price. That is not the same as a free trade: network fees, other costs and thin resale markets can matter.',
    signal: 'Check repeat collectors, actual sales and what the token grants. Quoted prices and rare standout resales do not tell you the typical result.',
    sources: [['Ethereum · ERC-721 standard', 'https://eips.ethereum.org/EIPS/eip-721'], ['ENS · Introduction', 'https://docs.ens.domains/learn/protocol/']],
  },
  {
    title: 'The bear-market reset', era: '2022–2023 · Trust and work',
    happened: 'The FTX collapse made custody and transparency visible questions during the 2022 downturn. Grants, bounties and jobs offered a different route from speculating, but none of them guaranteed income or access.',
    next: 'There was no single replacement for the market that had just fallen. Communities continued building tools while some newcomers pursued lower-effort campaigns and rewards.',
    signal: 'Compare completed work, independently verifiable records and funding terms. Falling prices alone do not prove builders left.',
    sources: [['U.S. Department of Justice · FTX case', 'https://www.justice.gov/usao-sdny/pr/samuel-bankman-fried-sentenced-25-years-prison']],
  },
  {
    title: 'Ordinals, Runes and meme trading', era: '2023–2024 · New markets',
    happened: 'Ordinals inscriptions let people attach content to individual satoshis; Runes introduced fungible units on Bitcoin. Separately, Solana token-launch tools lowered the barrier to starting a memecoin. These are different mechanisms that drew attention to creating and trading assets.',
    next: 'Some communities persisted while launches multiplied and competed for the same attention. New listings are not the same as sustained demand or usable liquidity.',
    signal: 'Separate launch counts, returning participants and actual liquidity. Look for independently verifiable activity rather than a trending ticker.',
    sources: [['Ordinal Theory Handbook · Inscriptions', 'https://docs.ordinals.com/inscriptions.html'], ['Ordinal Theory Handbook · Runes', 'https://docs.ordinals.com/runes.html'], ['Pump · Bonding curve explained', 'https://solana.pump.fun/docs/bonding-curve']],
  },
  {
    title: 'Tap-to-earn', era: '2023–2024 · Distribution',
    happened: 'Telegram games such as Notcoin made participation as simple as opening a mini app and tapping. Points, when offered, were not automatically cash and rules could differ by campaign.',
    next: 'Mini apps gave builders a way to reach people quickly. Low-effort rewards also raised the harder question of whether people returned after a campaign finished.',
    signal: 'Check how many users return voluntarily, not just total sign-ups. Rules and eligibility matter more than screenshots of points.',
    sources: [['Notcoin · Project site and campaign timeline', 'https://notco.in/']],
  },
  {
    title: 'Attention rewards and patronage', era: 'Late 2024 onward · Social',
    happened: 'From late 2024, InfoFi campaigns brought the idea of rewarding attention and contributions into the spotlight. Kaito documented a leaderboard nomination process. Separately, communities on X sometimes use the nickname “BEG3FI” for people hoping a public tip or gesture to a prominent account will be reciprocated. That label is commentary, not a measured market.',
    next: 'A creator can move from chasing visibility to building something useful or taking paid work. Social reach measures visibility, not entitlement to rewards.',
    signal: 'Read scoring and payout rules. Ask who funds the rewards, whether activity survives the incentive and whether results can be verified. Do not send someone money expecting a return.',
    sources: [['Kaito · Yapper Launchpad explained', 'https://faq.launchpad.kaito.ai/']],
  },
  {
    title: 'On-chain agents and paid tools', era: '2025 onward · Paid services',
    happened: 'Projects had already experimented with agent tokens and wallets. In 2025 the focus widened to paid services for people and other agents. Coinbase announced x402 in May 2025 for payment requests over HTTP. A token, wallet address or busy social account by itself does not establish reliable services or revenues.',
    next: 'A practical question became whether agents could deliver useful work repeatedly: paying for a tool, delivering a service and covering the cost. That is distinct from trading the associated token.',
    signal: 'Look for completed jobs, repeat independent customers and verifiable payment records. Check whether reported costs and revenue have the same time period.',
    sources: [['Coinbase · Introducing x402', 'https://www.coinbase.com/developer-platform/discover/launches/x402'], ['Virtuals Protocol · Agent services', 'https://whitepaper.virtuals.io/']],
  },
  {
    title: 'AI-assisted building and hackathons', era: '2026 · AI-assisted hackathons',
    happened: 'Coding tools lowered some barriers to prototyping. In 2026 Colosseum announced an agent hackathon on Solana and later published results for a competition open across ecosystems. Hackathons existed before coding agents; the newer story is who can build and how they work.',
    next: 'A useful next question is what happens after demo day. Working links, maintained projects and people returning to use them matter more than submission volume alone.',
    signal: 'Track whether entries are testable and still maintained a month later. Faster building and a prize pool do not guarantee good products or paid work.',
    sources: [['Colosseum · Agent Hackathon', 'https://blog.colosseum.com/announcing-colosseums-agent-hackathon/'], ['Colosseum · Cross-chain World’s Fair results', 'https://blog.colosseum.com/announcing-the-winners-of-crypto-worlds-fair/']],
  },
]

type Step = { label: string; useful: boolean; why: string }
const signals: readonly Step[] = [
  { label: 'People return after the rewards end.', useful: true, why: 'Repeat use is stronger evidence than rewards-driven sign-ups. Compare against a similar project.' },
  { label: 'Several accounts repeat the same forecast.', useful: false, why: 'Repeated posts may all come from one source. Check original data and independent observers.' },
  { label: 'Independent users can try several working tools.', useful: true, why: 'Usable tools show that access is changing. Check that people still use them in different market conditions.' },
  { label: 'One winner says everyone can make the same return.', useful: false, why: 'You are hearing from a survivor. Look for the base rate: all participants, costs and failures.' },
]

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') {
  const n = document.createElement(tag)
  n.textContent = text
  if (cls) n.className = cls
  return n
}

export function web3MetasPanel(onQuizChange: () => void = () => {}) {
  const root = el('section', '', 'meta-desk')
  root.setAttribute('aria-label', 'Web3 meta timeline')
  const head = el('h3', 'How Web3 trends evolve')
  head.tabIndex = -1
  root.append(el('p', 'Grind District · Web3 history', 'meta-kicker'), head,
    el('p', 'A Web3 meta is a trend people rally around for a while. See what drove each one, what outlasted the hype, and which clues are worth checking next time.'))
  const basis = el('a', 'Read: how the web evolved')
  basis.href = 'https://ethereum.org/web3/'; basis.target = '_blank'; basis.rel = 'noopener noreferrer'
  const timeline = el('div', '', 'meta-timeline')
  for (const meta of web3Metas) {
    const card = el('details')
    const title = el('summary')
    title.append(el('small', meta.era), el('strong', meta.title))
    const item = el('dl')
    for (const [label, text] of [['What happened', meta.happened], ['What followed or overlapped', meta.next], ['What to check next time', meta.signal]]) {
      item.append(el('dt', label), el('dd', text))
    }
    const reads = el('ul', '', 'meta-reads')
    for (const [name, url] of meta.sources) {
      const read = el('a', name); read.href = url; read.target = '_blank'; read.rel = 'noopener noreferrer'
      const line = el('li'); line.append(read); reads.append(line)
    }
    card.append(title, item, reads); timeline.append(card)
  }
  const exercise = el('section', '', 'meta-exercise')
  const answer = el('div', 'Choose two clues, then check your answer.', 'meta-feedback')
  answer.setAttribute('role', 'status')
  const choices = el('div', '', 'meta-choices')
  const selected = new Set<number>()
  const check = el('button', 'Check my clues', 'meta-check')
  check.type = 'button'
  check.disabled = true
  const options = signals.map((x, index) => {
    const choice = el('button', x.label)
    choice.type = 'button'
    choice.setAttribute('aria-pressed', 'false')
    choice.onclick = () => {
      if (selected.has(index)) selected.delete(index)
      else if (selected.size < 2) selected.add(index)
      check.disabled = selected.size !== 2
      options.forEach((button, i) => {
        button.setAttribute('aria-pressed', String(selected.has(i)))
        button.disabled = selected.size === 2 && !selected.has(i)
      })
      answer.textContent = selected.size === 2 ? 'Two clues selected. Ready to check.' : selected.size + ' of 2 clues selected.'
    }
    choices.append(choice)
    return choice
  })
  let quiz: QuizResult | null = null
  const quizShare = el('button', 'Share your card', 'meta-share meta-quiz-share')
  quizShare.type = 'button'
  quizShare.hidden = true
  check.onclick = () => {
    if (selected.size !== 2) return
    const picked = [...selected].map(i => signals[i]!)
    const correct = picked.every(x => x.useful)
    quiz = { correct, picked: picked.map(x => ({ label: x.label, useful: x.useful })) }
    answer.replaceChildren(el('strong', correct ? 'Two useful clues' : 'Take another look'))
    for (const x of picked) answer.append(el('span', (x.useful ? 'Useful: ' : 'Weak on its own: ') + x.why))
    quizShare.hidden = false
    onQuizChange()
  }
  exercise.append(el('h4', 'Spot a trend that could last'), el('p', 'A new trend takes off. Which two clues suggest it could outlast the hype?'),
    choices, check, answer, quizShare, el('p', 'Try it with two real examples: one from a rising market and one from a falling market. A pattern gives you something to check, not a forecast.', 'meta-takeaway'))
  root.append(basis, timeline, exercise)
  return { root, heading: head, quizShare, getQuiz: () => quiz }
}


export type QuizResult = { correct: boolean; picked: { label: string; useful: boolean }[] }

export const METAS_URL = 'https://www.grinddistrict.app/?metas=1'
const CARD_FILE = 'grind-district-web3-metas-card.png'

function loadLogo(): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    const timer = window.setTimeout(() => resolve(null), 6000)
    img.onload = () => { window.clearTimeout(timer); resolve(img.naturalWidth ? img : null) }
    img.onerror = () => { window.clearTimeout(timer); resolve(null) }
    img.src = '/brand/logo-new.png'
  })
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const next = line ? line + ' ' + word : word
    if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word }
    else line = next
  }
  if (line) lines.push(line)
  return lines
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

/** Publication-grade 1080x1350 editorial card of the nine Web3 eras, plus the quiz takeaway when checked. */
export async function renderMetasCard(quiz: QuizResult | null): Promise<Blob> {
  const W = 1080, H = 1350
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  const [logo] = await Promise.all([
    loadLogo(),
    document.fonts?.load('800 64px Outfit').catch(() => undefined),
    document.fonts?.load('700 34px "Inter Variable"').catch(() => undefined),
    document.fonts?.load('500 26px "Inter Variable"').catch(() => undefined),
  ])
  const FOREST = '#0b1f19', IVORY = '#f7f4ec', GOLD = '#c8a862', EMERALD = '#00e676'
  const MUTED = '#b9c7bb', HAIR = 'rgba(200,168,98,0.38)'
  const display = (px: number, weight = 800) => `${weight} ${px}px Outfit, "Inter Variable", system-ui, sans-serif`
  const body = (px: number, weight = 500) => `${weight} ${px}px "Inter Variable", Inter, system-ui, sans-serif`

  ctx.fillStyle = FOREST
  ctx.fillRect(0, 0, W, H)
  // Flat ivory margin frame with a gold hairline, no glow.
  ctx.strokeStyle = HAIR
  ctx.lineWidth = 2
  ctx.strokeRect(36, 36, W - 72, H - 72)
  ctx.strokeStyle = 'rgba(247,244,236,0.10)'
  ctx.lineWidth = 1
  ctx.strokeRect(48, 48, W - 96, H - 96)

  const L = 84, R = W - 84
  // Header: logo tile + wordmark
  const logoSize = 104, logoY = 78
  if (logo) {
    ctx.save()
    roundRect(ctx, L, logoY, logoSize, logoSize, 18)
    ctx.clip()
    // The brand PNG is a wide green field with the shrimp; crop to the shrimp.
    const sw = logo.naturalWidth, sh = logo.naturalHeight
    const side = Math.min(sw, sh)
    ctx.drawImage(logo, (sw - side) / 2, (sh - side) / 2, side, side, L, logoY, logoSize, logoSize)
    ctx.restore()
  } else {
    ctx.fillStyle = EMERALD
    roundRect(ctx, L, logoY, logoSize, logoSize, 18)
    ctx.fill()
    ctx.fillStyle = FOREST
    ctx.font = display(44)
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText('GD', L + logoSize / 2, logoY + logoSize / 2 + 2)
    ctx.textAlign = 'start'; ctx.textBaseline = 'alphabetic'
  }
  ctx.strokeStyle = HAIR
  ctx.lineWidth = 1.5
  roundRect(ctx, L, logoY, logoSize, logoSize, 18)
  ctx.stroke()

  ctx.fillStyle = IVORY
  ctx.font = display(40)
  ctx.fillText('GRIND DISTRICT', L + logoSize + 28, logoY + 46)
  ctx.fillStyle = GOLD
  ctx.font = body(24, 650)
  ctx.fillText('A playable learning city for digital skills', L + logoSize + 28, logoY + 84)

  ctx.fillStyle = GOLD
  ctx.font = body(24, 700)
  ctx.textAlign = 'end'
  ctx.fillText('WEB3 METAS', R, logoY + 44)
  ctx.fillStyle = MUTED
  ctx.font = body(22, 500)
  ctx.fillText('Timeline and quiz', R, logoY + 80)
  ctx.textAlign = 'start'

  let y = logoY + logoSize + 40
  ctx.strokeStyle = HAIR
  ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.moveTo(L, y); ctx.lineTo(R, y); ctx.stroke()

  y += 78
  ctx.fillStyle = IVORY
  ctx.font = display(68)
  ctx.fillText('Web3 Metas: 2016 to 2026', L, y)
  y += 44
  ctx.fillStyle = MUTED
  ctx.font = body(27, 500)
  ctx.fillText('Nine eras of Web3 trends, and the clue worth checking next time.', L, y)

  // Timeline rows
  y += 34
  const footerTop = H - 150
  const quizH = quiz ? 150 : 0
  const listBottom = footerTop - 28 - quizH - (quiz ? 22 : 0)
  const rowH = (listBottom - y) / web3Metas.length
  web3Metas.forEach((meta, i) => {
    const top = y + i * rowH
    ctx.strokeStyle = 'rgba(247,244,236,0.12)'
    ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(L, top); ctx.lineTo(R, top); ctx.stroke()
    const mid = top + rowH / 2
    // index
    ctx.fillStyle = GOLD
    ctx.font = display(30, 700)
    ctx.textBaseline = 'middle'
    ctx.fillText(String(i + 1).padStart(2, '0'), L, mid)
    // era column
    const eraX = L + 62
    ctx.fillStyle = EMERALD
    ctx.font = body(23, 700)
    const eraLines = meta.era.split(' · ')
    ctx.fillText(eraLines[0] ?? meta.era, eraX, mid - 15)
    ctx.fillStyle = MUTED
    ctx.font = body(20, 550)
    ctx.fillText(eraLines[1] ?? '', eraX, mid + 16)
    // title + signal
    const tx = L + 330
    ctx.fillStyle = IVORY
    ctx.font = body(29, 700)
    ctx.fillText(meta.title, tx, mid - 16)
    ctx.fillStyle = MUTED
    ctx.font = body(22, 500)
    const firstSentence = meta.signal.split(/(?<=\.)\s/)[0] ?? meta.signal
    const sig = wrap(ctx, firstSentence, R - tx)[0] ?? firstSentence
    ctx.fillText(sig, tx, mid + 18)
    ctx.textBaseline = 'alphabetic'
  })
  const listEnd = y + web3Metas.length * rowH
  ctx.strokeStyle = 'rgba(247,244,236,0.12)'
  ctx.beginPath(); ctx.moveTo(L, listEnd); ctx.lineTo(R, listEnd); ctx.stroke()

  if (quiz) {
    const qTop = listEnd + 22
    ctx.fillStyle = '#10291f'
    roundRect(ctx, L, qTop, R - L, quizH, 16)
    ctx.fill()
    ctx.strokeStyle = quiz.correct ? EMERALD : GOLD
    ctx.lineWidth = 2
    roundRect(ctx, L, qTop, R - L, quizH, 16)
    ctx.stroke()
    ctx.fillStyle = GOLD
    ctx.font = body(21, 700)
    ctx.fillText('2-CLUE QUIZ TAKEAWAY', L + 28, qTop + 40)
    ctx.fillStyle = IVORY
    ctx.font = display(34, 700)
    ctx.fillText(quiz.correct ? 'Two useful clues' : 'Take another look', L + 28, qTop + 82)
    ctx.fillStyle = MUTED
    ctx.font = body(22, 500)
    const note = quiz.correct
      ? 'Returning users and working tools are stronger clues than hype.'
      : 'Repeated forecasts and one winner\'s story are weak clues on their own.'
    ctx.fillText(note, L + 28, qTop + 118)
  }

  // Footer
  ctx.strokeStyle = HAIR
  ctx.lineWidth = 1.5
  ctx.beginPath(); ctx.moveTo(L, footerTop); ctx.lineTo(R, footerTop); ctx.stroke()
  ctx.fillStyle = IVORY
  ctx.font = body(30, 700)
  ctx.fillText('grinddistrict.app/?metas=1', L, footerTop + 62)
  ctx.fillStyle = MUTED
  ctx.font = body(22, 500)
  ctx.fillText('Open the timeline and try the 2-clue quiz', L, footerTop + 98)
  ctx.fillStyle = GOLD
  ctx.font = body(26, 700)
  ctx.textAlign = 'end'
  ctx.fillText('ZU LABS LTD', R, footerTop + 62)
  ctx.textAlign = 'start'

  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'))
  if (!blob) throw new Error('PNG export failed')
  return blob
}

function downloadBlob(blob: Blob) {
  const href = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = href
  a.download = CARD_FILE
  a.rel = 'noopener'
  document.body.append(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(href), 4000)
}

async function shareMetasCard(getQuiz: () => QuizResult | null, say: (m: string) => void) {
  let blob: Blob
  try { blob = await renderMetasCard(getQuiz()) } catch { say('Could not make the card on this device.'); return }
  const file = new File([blob], CARD_FILE, { type: 'image/png' })
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
  if (typeof nav.share === 'function' && nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: 'Web3 Metas: 2016 to 2026', text: 'Nine eras of Web3 trends, and the clue worth checking next time.', url: METAS_URL })
      say('Card shared')
      return
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') { say(''); return }
    }
  }
  downloadBlob(blob)
  say('Card saved')
}

async function copyMetasLink(say: (m: string) => void) {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('no clipboard')
    await navigator.clipboard.writeText(METAS_URL)
    say('Link copied')
    return
  } catch { /* fall back to a hidden field */ }
  try {
    const field = document.createElement('textarea')
    field.value = METAS_URL
    field.setAttribute('readonly', '')
    field.style.position = 'fixed'
    field.style.opacity = '0'
    document.body.append(field)
    field.select()
    const ok = document.execCommand('copy')
    field.remove()
    say(ok ? 'Link copied' : METAS_URL)
  } catch { say(METAS_URL) }
}

export function openWeb3Metas(previous = document.activeElement) {
  if (document.querySelector('.meta-exhibit[open]')) return
  const dialog = el('dialog', '', 'meta-exhibit')
  dialog.setAttribute('aria-label', 'Web3 Metas')
  const close = el('button', 'Close', 'meta-close')
  close.type = 'button'
  close.onclick = () => dialog.close()
  dialog.addEventListener('keydown', event => event.stopPropagation())
  dialog.onclose = () => {
    dialog.remove()
    requestAnimationFrame(() => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({preventScroll:true})
    })
  }
  const status = el('p', '', 'meta-share-status')
  status.setAttribute('role', 'status')
  status.setAttribute('aria-live', 'polite')
  let statusTimer = 0
  const say = (m: string) => {
    status.textContent = m
    window.clearTimeout(statusTimer)
    if (m) statusTimer = window.setTimeout(() => { status.textContent = '' }, 4000)
  }
  const {root, heading, quizShare, getQuiz} = web3MetasPanel(() => { /* card is rendered fresh on each share */ })
  const share = el('button', 'Share card', 'meta-share')
  share.type = 'button'
  const copy = el('button', 'Copy link', 'meta-copy')
  copy.type = 'button'
  const runShare = (button: HTMLButtonElement) => {
    if (button.disabled) return
    button.disabled = true
    void shareMetasCard(getQuiz, say).finally(() => { button.disabled = false })
  }
  share.onclick = () => runShare(share)
  quizShare.onclick = () => runShare(quizShare)
  copy.onclick = () => { void copyMetasLink(say) }
  const actions = el('div', '', 'meta-share-actions')
  actions.append(share, copy, close)
  const bar = el('header', '', 'meta-topbar')
  bar.append(el('strong', 'Web3 Metas'), actions)
  dialog.append(bar, status, root)
  document.body.append(dialog)
  dialog.showModal()
  heading.focus({preventScroll:true})
}
