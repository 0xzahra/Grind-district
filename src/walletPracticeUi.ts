import {marketCredit,marketCreditUrl} from './marketProviderUI.ts'
import { marketCatalogButton } from './marketCatalog.ts'
// Pocket-size training hardware and a hot wallet, for practice only.
// No wallet provider, wallet keys, signing library, persistent data or city ledger. Read-only public market quotes.
import qrcode from 'qrcode-generator'
import { answerComparison, canApproveDemo, demoFields, deviceValue, fieldLabels, phoneRequest, startCompare, type DemoScenario } from './coldWalletPracticeModel.ts'
import { startWallet, walletStep, type WalletAction } from './hotWalletTrainingModel.ts'
import { SAFE_OWNERS, approve as safeApprove, execute as safeExecute, hackAttempt, ownerCount, owners as safeOwners, propose as safePropose, ready as safeReady, reject as safeReject, setMode as safeSetMode, startSafe, threshold as safeThreshold, type SafeState } from './multisigPracticeModel.ts'
import { nativeToken, pocketSymbol, parseWalletQuotes, portfolioValue, quoteDelta, quoteValue, walletPriceIds, type WalletQuotes, type WalletSymbol } from './walletPracticePrices.ts'
import './walletPracticeUi.css'

export const PRACTICE_RECEIVE_ADDRESS = 'gd-demo:campus-wallet:01'
export type TrainingSide = 'hot' | 'cold' | 'multi'
type Tab = 'Tokens' | 'Receive' | 'Send' | 'Apps' | 'Activity'
type Transfer = { kind: 'in' | 'out' | 'approve' | 'revoke' | 'connect' | 'disconnect'; label: string; sub: string; value: string; status: string; when: string }
const SVG_NS = 'http://www.w3.org/2000/svg'
const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') => {
  const el = document.createElement(tag)
  el.textContent = text
  el.className = className
  return el
}
function svg(paths: string, viewBox = '0 0 24 24', filled = false) {
  const s = document.createElementNS(SVG_NS, 'svg')
  s.setAttribute('viewBox', viewBox)
  s.setAttribute('aria-hidden', 'true')
  s.setAttribute('focusable', 'false')
  for (const child of [...new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg">' + paths + '</svg>', 'image/svg+xml').documentElement.childNodes]) s.append(document.importNode(child, true))
  if (!filled) { s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round') }
  return s
}
const icons = {
  send: () => svg('<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>'),
  receive: () => svg('<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>'),
  apps: () => svg('<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>'),
  activity: () => svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  copy: () => svg('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'),
  check: () => svg('<path d="m5 12 5 5L20 7"/>'),
  swap: () => svg('<path d="M7 4v14"/><path d="m3 8 4-4 4 4"/><path d="M17 20V6"/><path d="m21 16-4 4-4-4"/>'),
  back: () => svg('<path d="M15 18 9 12l6-6"/>'),
  chevron: () => svg('<path d="m6 9 6 6 6-6"/>'),
  warn: () => svg('<path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5"/><path d="M12 18h.01"/>'),
  shield: () => svg('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z"/><path d="m9 12 2 2 4-4"/>'),
}
const action = (text: string, run: () => void, next = false) => {
  const b = node('button', text)
  b.type = 'button'
  b.onclick = run
  if (next) b.dataset.next = 'true'
  return b
}
const label = (text: string, field: HTMLElement, next = false) => {
  const l = node('label', text)
  l.append(field)
  if (next) l.dataset.next = 'true'
  return l
}
const pair = (...items: HTMLElement[]) => {
  const group = node('div', '', 'wpk-actions')
  group.append(...items)
  return group
}
const contacts = ['Campus bookstore', 'Art studio'] as const
const LOOKALIKE = 'Campus bookst0re (look-alike)'

// Display-only demo identifiers. Intentionally not real chain addresses.
const demoHex: Record<string, string> = { Campus: '0x7A3f9C2b81D4e6F0a5B7c9D1e3F5a7B9c1D29E42', Studio: '0x4B2c8E19a7D3f5B1c9E2d4A6f8B0c2D4e6F8a15C' }
const short = (a: string) => a.slice(0, 6) + '...' + a.slice(-4)
const assetMeta: Record<WalletSymbol, { name: string; color: string; glyph: string }> = {
  ETH: { name: 'Ether', color: '#627eea', glyph: 'Ξ' },
  SOL: { name: 'Solana', color: '#6546d8', glyph: '◎' },
  POL: { name: 'Polygon', color: '#8247e5', glyph: '⬡' },
  BNB: { name: 'BNB', color: '#b88300', glyph: '◆' },
  USDC: { name: 'USD Coin', color: '#2775ca', glyph: '$' },
}
type ChainMeta = { label: string; color: string; fee: number; kind: 'evm' | 'sol'; start: number; asset: string }
// Legacy option values 'Demo Base' and 'Demo Harbor' stay as internal ids for older checks.
// They now show as the Base and Solana practice networks.
const networkMeta: Record<string, ChainMeta> = {
  'Demo Base': { label: 'Base', color: '#0052ff', fee: 0, kind: 'evm', start: 20, asset: 'ETH' },
  Ethereum: { label: 'Ethereum', color: '#627eea', fee: 3, kind: 'evm', start: 12, asset: 'ETH' },
  'Demo Harbor': { label: 'Solana', color: '#9945ff', fee: 1, kind: 'sol', start: 20, asset: 'SOL' },
  Arbitrum: { label: 'Arbitrum', color: '#28a0f0', fee: 0, kind: 'evm', start: 16, asset: 'ETH' },
  Polygon: { label: 'Polygon', color: '#8247e5', fee: 0, kind: 'evm', start: 14, asset: 'POL' },
  'BNB Chain': { label: 'BNB Chain', color: '#f0b90b', fee: 1, kind: 'evm', start: 18, asset: 'BNB' },
}
const NETWORKS = Object.keys(networkMeta).filter((n) => n !== 'Demo Harbor') // Solana practice network hidden: Base only
const chainName = (n: string) => networkMeta[n]?.label ?? n
const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
function fakeHash(seed: string, len: number) {
  let out = ''
  let h = 2166136261
  for (let i = 0; out.length < len; i++) {
    for (const ch of seed + ':' + i) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0 }
    out += h.toString(16).padStart(8, '0')
  }
  return out.slice(0, len)
}
function fakeBase58(seed: string, len: number) {
  let out = ''
  let h = 2166136261
  for (let i = 0; out.length < len; i++) {
    for (const ch of seed + ':' + i) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0 }
    let v = h
    for (let k = 0; k < 5 && out.length < len; k++) { out += B58[v % 58]; v = Math.floor(v / 58) }
  }
  return out
}
const evmPractice = (seed: string) => '0x' + fakeHash(seed, 40)
const solPractice = (seed: string) => fakeBase58(seed, 44)
const chainAddress = (n: string, who: string) => networkMeta[n]!.kind === 'sol' ? solPractice(who + '@' + chainName(n)) : evmPractice(who + '@' + chainName(n))
const usd0 = (n: number) => '$' + Math.round(n).toLocaleString('en-US')
const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const clock = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

function identicon(seed: string) {
  let h = 2166136261
  for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0 }
  const hue = h % 360
  const colors = ['hsl(' + hue + ' 70% 55%)', 'hsl(' + ((hue + 60) % 360) + ' 75% 60%)', 'hsl(' + ((hue + 200) % 360) + ' 65% 45%)']
  let cells = ''
  for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) {
    const bit = (h >>> ((y * 3 + x) % 30)) & 1
    if (!bit) continue
    const c = colors[(h >>> (x + y)) % 3]
    cells += '<rect x="' + x + '" y="' + y + '" width="1" height="1" fill="' + c + '"/>'
    if (x < 2) cells += '<rect x="' + (4 - x) + '" y="' + y + '" width="1" height="1" fill="' + c + '"/>'
  }
  const s = svg('<rect width="5" height="5" fill="hsl(' + hue + ' 40% 90%)"/>' + cells, '0 0 5 5', true)
  s.classList.add('hw-identicon')
  return s
}
function tokenIcon(asset: WalletSymbol) {
  const meta = assetMeta[asset]
  const s = node('span', meta.glyph, 'hw-token-icon')
  s.style.background = meta.color
  s.setAttribute('aria-hidden', 'true')
  return s
}
function diffText(value: string, other: string) {
  const span = node('span', '', 'wpk-diff')
  const chars = [...value]
  chars.forEach((ch, i) => {
    const c = node('span', ch, ch === other[i] ? '' : 'wpk-diff-bad')
    span.append(c)
  })
  return span
}

export function mountWalletPractice(
  host: HTMLElement,
  initial: TrainingSide,
  tell: (result: string, authoredCue?: string) => void,
  complete: () => void,
) {
  let side: TrainingSide | 'multi' = initial, tab: Tab = 'Tokens', wallet = startWallet()
  let copied = false, headerCopied = false, recipient = '', amount = '', cap = '3', review = false
  let stage: 'kit' | 'phone' | 'device' | 'return' | 'done' = 'kit'
  let tampered = false, comparison = startCompare(), fieldIndex = 0
  let history: Transfer[] = []
  const pockets = new Map<string,{ wallet: ReturnType<typeof startWallet>; history: Transfer[] }>()
  let account = 'Campus', network = 'Demo Base', asset = 'DEMO'
  let speed: 'Slow' | 'Normal' | 'Fast' = 'Normal'
  let toast = ''
  const pocketKey = () => [account,network,asset].join('|')
  const receiveId = () => account === 'Campus' && network === 'Demo Base' ? PRACTICE_RECEIVE_ADDRESS :
    network === 'Demo Base' ? 'gd-demo:' + account.toLowerCase() + '-wallet:01' :
      network === 'Demo Harbor' && account !== 'Campus' ? 'gd-demo:' + account.toLowerCase() + '-wallet:02' : chainAddress(network, account)
  const fee = () => networkMeta[network]!.fee
  const startFor = (a: string) => a === 'LAB' ? 8 : networkMeta[network]!.start
  const pocketBalance = (net: string, a = 'DEMO') => {
    if (net === network && asset === a) return wallet.available
    return pockets.get([account, net, a].join('|'))?.wallet.available ?? (a === 'LAB' ? 8 : networkMeta[net]!.start)
  }
  let quotes: WalletQuotes = {}, quoteAt = 0, quoteBusy = true
  const symbol = (a = asset) => pocketSymbol(network, a)
  const quote = (a = asset) => quotes[symbol(a)]
  const priceText = (balance: number, a = asset) => {
    const n = quoteValue(balance, quote(a)); return n === null ? 'Price unavailable' : balance === 1 && n < 1 ? '$' + n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:6}) : usd(n)
  }
  const signed = (n: number) => (n < 0 ? '−' : '+') + usd(Math.abs(n))
  const changeText = (a = asset) => {
    const c = quote(a)?.chg; return c == null ? '' : ' · ' + (c < 0 ? '−' : '+') + Math.abs(c).toFixed(2) + '% 24h'
  }
  const assetPicker = () => {
    const select = node('select')
    for (const key of ['DEMO','LAB']) select.add(new Option(symbol(key) + ' (practice)', key))
    select.value = asset; select.onchange = () => changePocket('asset', select.value)
    return select
  }
  async function refreshQuotes() {
    quoteBusy = true
    try {
      const res = await fetch('/api/track?op=cg-prices&ids=' + Object.values(walletPriceIds).join(','), {signal: AbortSignal.timeout(8000)})
      if (!res.ok) throw new Error('Market feed unavailable')
      quotes = parseWalletQuotes(await res.json()); quoteAt = Date.now()
    } catch { quotes = {}; quoteAt = 0 }
    finally {
      quoteBusy = false
      if (wrap.isConnected && side === 'hot' && tab === 'Tokens') render()
    }
  }
  const safes = new Map<string, SafeState>()
  const safe = () => { let s = safes.get(network); if (!s) { s = startSafe(); safes.set(network, s) } return s }
  const saveSafe = (s: SafeState) => safes.set(network, s)
  let safeTo = 'Campus bookstore', safeAmount = '1500', safeAsset = 'USDC', safeNote = '', safeMsg = ''
  const netPicker = (aria: string) => {
    const select = node('select')
    for (const v of NETWORKS) select.add(new Option(chainName(v) + ' (Practice)', v))
    select.value = network
    select.onchange = () => changePocket('network', select.value)
    select.setAttribute('aria-label', aria)
    return select
  }
  function chainStrip(scope: 'hot' | 'multi') {
    const box = node('div', '', 'mc-strip')
    box.setAttribute('role', 'group')
    box.setAttribute('aria-label', 'Multichain portfolio')
    const head = node('div', '', 'mc-strip-head')
    const total = scope === 'hot' ? portfolioValue(NETWORKS.flatMap(n => [{balance:pocketBalance(n),symbol:nativeToken(n)}, {balance:pocketBalance(n,'LAB'),symbol:'USDC' as const}]),quotes) : NETWORKS.reduce((sum,n)=>sum+(safes.get(n)?.treasury??25000),0)
    head.append(node('strong', 'Multichain portfolio'), node('span', total === null ? (quoteBusy ? 'Loading market prices…' : 'Prices unavailable') : 'All chains ' + usd0(total) + ' simulated'))
    const chips = node('div', '', 'mc-chips')
    for (const n of NETWORKS) {
      const m = networkMeta[n]!
      const b = action('', () => { if (n !== network) changePocket('network', n) })
      b.className = 'mc-chip'
      b.setAttribute('aria-pressed', String(n === network))
      b.setAttribute('aria-label', 'Switch to ' + m.label + ' practice network')
      b.style.setProperty('--chain', m.color)
      const dot = node('span', '', 'hw-net-dot'); dot.style.background = m.color
      const val = scope === 'hot' ? pocketBalance(n) + ' ' + nativeToken(n) : usd0(safes.get(n)?.treasury ?? 25000)
      b.append(dot, node('span', m.label, 'mc-chip-name'), node('small', val))
      chips.append(b)
    }
    box.append(head, chips)
    return box
  }
  const limit = () => Math.max(0, wallet.available - fee())
  const picker = (values: string[], value: string, change: (v:string) => void) => {
    const select = node('select')
    for (const v of values) select.add(new Option(v,v))
    select.value = value
    select.onchange = () => change(select.value)
    return select
  }
  const changePocket = (kind:'account'|'network'|'asset', v:string) => {
    pockets.set(pocketKey(),{ wallet, history })
    if(kind==='account') account=v
    if(kind==='network') network=v
    if(kind==='asset') asset=v
    const saved=pockets.get(pocketKey())
    wallet=saved?.wallet ?? {...startWallet(),available:startFor(asset)}
    history=saved?.history ?? []
    copied=false;review=false;recipient='';amount='';cap='3';headerCopied=false
    safeMsg = ''
    render();tell(kind === 'network' ? 'Switched to ' + chainName(network) + ' practice network. Balances, address and fee are for this chain only.' : 'Switched practice pocket. No real account or network is used.')
  }
  let draft={...phoneRequest}
  let fakeApp=false
  const kitChecks = new Set<string>()
  const wrap = node('section', '', 'wpk')
  const pickSide = node('div', '', 'wpk-switch')
  const rail = node('p', '', 'wpk-next')
  rail.setAttribute('role', 'status')
  const contents = node('div', '', 'wpk-body')

  function focusAfter(selector: string) {
    contents.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true })
  }
  function cue(text: string) {
    rail.textContent = text
  }
  function update(next: boolean, el: HTMLElement) {
    if (next) el.dataset.next = 'true'
    else delete el.dataset.next
  }
  function digits(text: string, max: number) {
    const value = Number(text)
    return /^\d+$/.test(text.trim()) && Number.isSafeInteger(value) && value >= 1 && value <= max
  }
  function apply(op: WalletAction, count = 0) {
    const before = wallet
    const [after, note] = walletStep(wallet, op, count)
    wallet = after
    return { changed: after !== before, note }
  }
  function setTab(value: Tab) {
    review = false
    tab = value
    render()
    focusAfter('.hw-view h3, .hw-seg [aria-pressed=true]')
  }
  const log = (entry: Omit<Transfer, 'when'>) => history.unshift({ ...entry, when: clock() })

  async function copyText(text: string) {
    try { if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true } } catch { /* fall through */ }
    return false
  }

  function hotTop() {
    const bar = node('div', '', 'hw-top')
    const acct = node('div', '', 'hw-account')
    acct.append(identicon(account))
    const names = node('div', '', 'hw-account-text')
    const addr = node('button', '', 'hw-addr')
    addr.type = 'button'
    addr.setAttribute('aria-label', 'Copy demo address for ' + account)
    const headAddr = network === 'Demo Harbor' ? chainAddress(network, account) : demoHex[account]!
    addr.append(node('span', short(headAddr), 'hw-mono'), headerCopied ? icons.check() : icons.copy())
    addr.onclick = () => { void copyText(headAddr).then(ok => { headerCopied = true; toast = ok ? 'Copied' : 'Selected'; render(); setTimeout(() => { headerCopied = false; toast = ''; if (side==='hot') render() }, 1600) }) }
    names.append(node('strong', account === 'Campus' ? 'Account 1' : 'Account 2'), addr)
    acct.append(names)
    const net = node('label', '', 'hw-net')
    const dot = node('span', '', 'hw-net-dot'); dot.style.background = networkMeta[network]!.color
    const sel = netPicker('Network switcher')
    net.append(dot, sel, icons.chevron())
    net.style.borderColor = networkMeta[network]!.color
    bar.append(acct, net)
    if (toast) { const t = node('span', toast, 'hw-toast'); t.setAttribute('role','status'); bar.append(t) }
    return bar
  }

  function hero() {
    const box = node('section', '', 'hw-hero')
    const delta = quoteDelta(wallet.available, quote())
    const amountEl = node('strong', String(wallet.available), 'wpk-amount')
    const unit = node('span', symbol() + ' · practice', 'hw-unit')
    const big = node('div', '', 'hw-total'); big.append(amountEl, unit)
    const sub = node('div', '', 'hw-total-sub')
    sub.append(node('span', quote() ? '≈ ' + priceText(wallet.available) + ' simulated' : quoteBusy ? 'Loading price…' : 'Price unavailable', 'hw-usd'))
    if (delta !== null) {
      const pill = node('span', signed(delta) + changeText() + ' (price movement)', 'hw-delta' + (delta < 0 ? ' is-negative' : ''))
      sub.append(pill)
    }
    box.append(big, sub)
    const source = node('div', '', 'hw-price-source')
    const link = node('a', marketCredit); link.href = marketCreditUrl; link.target = '_blank'; link.rel = 'noopener noreferrer'
    const refresh = action('Refresh prices', () => { refresh.disabled = true; refresh.textContent = 'Refreshing…'; void refreshQuotes() })
    refresh.disabled = quoteBusy
    source.append(marketCatalogButton('Browse all coins'), link, node('span', quoteAt ? 'Retrieved ' + new Date(quoteAt).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) : quoteBusy ? 'Loading…' : 'Unavailable'), refresh)
    box.append(source)
    const acts = node('div', '', 'hw-actions')
    const defs: [Tab, string, () => SVGElement, boolean][] = [
      ['Send', 'Send', icons.send, tab === 'Tokens' && wallet.received],
      ['Receive', 'Receive', icons.receive, false],
      ['Apps', 'Apps', icons.apps, false],
      ['Activity', 'Activity', icons.activity, false],
    ]
    for (const [target, text, icon, next] of defs) {
      const b = action('', () => setTab(target), next)
      b.className = 'hw-action'
      b.setAttribute('aria-label', text)
      const circle = node('span', '', 'hw-action-icon'); circle.append(icon())
      b.append(circle, node('span', text, 'hw-action-label'))
      if (tab === target) b.classList.add('is-active')
      acts.append(b)
    }
    box.append(acts)
    const pocketsBox = node('details', '', 'wpk-pockets')
    pocketsBox.append(node('summary', account + ', ' + chainName(network) + ' (Practice), ' + symbol()), pair(
      label('Practice account', picker(['Campus','Studio'], account, v => changePocket('account', v))),
      label('Practice network', netPicker('Practice network')),
      label('Practice asset', assetPicker())))
    box.append(pocketsBox)
    return box
  }

  function segTabs() {
    const seg = node('div', '', 'hw-seg')
    seg.setAttribute('role', 'group')
    seg.setAttribute('aria-label', 'Practice wallet pages')
    for (const [key, text] of [['Tokens','Tokens'],['Activity','Activity'],['Apps','Connected apps']] as const) {
      const b = action(text, () => setTab(key))
            b.setAttribute('aria-pressed', String(tab === key || ((tab === 'Send' || tab === 'Receive') && key === 'Tokens')))
      seg.append(b)
    }
    return seg
  }

  function viewHead(title: string, backTo: Tab = 'Tokens') {
    const h = node('div', '', 'hw-view-head')
    const b = action('', () => setTab(backTo)); b.className = 'hw-back'; b.setAttribute('aria-label', 'Back to tokens'); b.append(icons.back())
    h.append(b, node('h3', title))
    return h
  }

  function tokensView(page: HTMLElement) {
    cue(wallet.received ? 'Tap a token or Send to practise a transfer.' : 'Start here: open Receive, copy the fake receive address, then try a sample payment.')
    const list = node('div', '', 'hw-tokens')
    const meta = assetMeta[symbol()]
    const row = action('', () => setTab('Send'), !wallet.received ? false : false)
    row.className = 'hw-token'
    row.setAttribute('aria-label', meta.name + ' ' + wallet.available + ' ' + symbol() + ', send')
    const text = node('span', '', 'hw-token-text')
    text.append(node('strong', meta.name), node('small', priceText(1) + changeText()))
    const right = node('span', '', 'hw-token-right')
    right.append(node('strong', wallet.available + ' ' + symbol()), node('small', priceText(wallet.available)))
    row.append(tokenIcon(symbol()), text, right)
    list.append(row)
    const other = asset === 'DEMO' ? 'LAB' : 'DEMO'
    const om = assetMeta[symbol(other)]
    const saved = pockets.get([account, network, other].join('|'))
    const ob = saved?.wallet.available ?? startFor(other)
    const row2 = action('', () => changePocket('asset', other))
    row2.className = 'hw-token'
    row2.setAttribute('aria-label', 'Switch to ' + om.name)
    const t2 = node('span', '', 'hw-token-text'); t2.append(node('strong', om.name), node('small', priceText(1, other) + changeText(other)))
    const r2 = node('span', '', 'hw-token-right'); r2.append(node('strong', ob + ' ' + symbol(other)), node('small', priceText(ob, other)))
    row2.append(tokenIcon(symbol(other)), t2, r2)
    list.append(row2)
    const note = node('p', 'Hot wallet stays online for daily spending. Keep larger vaults offline in Cold wallet.', 'wpk-fine wpk-exposure')
    page.append(list, note)
  }

  function receiveView(page: HTMLElement) {
    page.append(viewHead('Receive'))
    const code = qrcode(0, 'M')
    code.addData(receiveId()); code.make()
    const qrCard = node('div', '', 'hw-qr')
    const image = node('img')
    image.alt = 'Training QR for the fake receive address'
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(code.createSvgTag({ cellSize: 5, margin: 8 }))
    image.width = image.height = 168
    qrCard.append(image)
    const badge = node('p', 'Only send ' + networkMeta[network]!.label + ' practice assets to this address', 'hw-net-badge')
    const address = node('input')
    address.readOnly = true
    address.setAttribute('aria-label', 'Fake training receive address')
    address.value = receiveId()
    address.dir = 'ltr'
    address.spellcheck = false
    address.className = 'hw-address'
    const fake = node('p', 'Practice address only. Not an account or a blockchain address. Never send real money here.', 'wpk-fine')
    const copy = action(copied ? 'Practice address copied' : 'Copy practice address', () => {
      void (async () => {
        const success = await copyText(receiveId())
        if (!address.isConnected) return
        copied = true
        if (!success) { address.focus(); address.select() }
        copy.textContent = success ? 'Practice address copied' : 'Practice address selected'
        update(false, copy)
        update(!wallet.received, claim)
        cue(wallet.received ? 'Next: tap Send to practise a transfer.' : 'Next: claim the sample incoming payment and check your balance.')
        tell(success ? 'Copied the fake address. It cannot receive real funds.' : 'Fake address selected. Use your device’s Copy action, or continue to the sample payment.',
          'You have a demo address. The sample payment below stays inside this exercise.')
      })()
    }, !copied && !wallet.received)
    copy.classList.add('hw-primary')
    copy.prepend(icons.copy())
    const claim = action('Claim sample incoming payment', () => {
      const result = apply('receive')
      if (result.changed) {
        log({ kind: 'in', label: 'Received', sub: 'From Campus faucet', value: '+5 ' + asset, status: 'Confirmed' })
        render()
        focusAfter('[data-next=true]')
      }
      tell(result.note, result.changed ? 'The balance now includes five demo credits. Tap Send to try the next step.' : 'One sample payment can settle only once.')
    }, copied && !wallet.received)
    cue(wallet.received ? 'Next: tap Send to practise a transfer.' : copied ? 'Next: claim the sample incoming payment and check your balance.' : 'Start here: copy the fake receive address, then try a sample payment.')
    page.append(qrCard, badge, address, fake, copy, claim)
  }

  function sendView(page: HTMLElement) {
    if (review) {
      page.append(viewHead('Review and confirm', 'Send'))
      cue('Compare the sample recipient and the amount before you confirm.')
      const route = node('div', '', 'hw-route')
      const from = node('div', '', 'hw-route-side'); from.append(identicon(account), node('small', 'From'), node('strong', account === 'Campus' ? 'Account 1' : 'Account 2'), node('span', short(demoHex[account]!), 'hw-mono'))
      const arrow = node('span', '', 'hw-route-arrow'); arrow.append(icons.send())
      const to = node('div', '', 'hw-route-side'); to.append(identicon(recipient), node('small', 'To'), node('strong', recipient), node('span', 'sample contact', 'hw-mono'))
      route.append(from, arrow, to)
      const bigAmt = node('div', '', 'hw-review-amount')
      bigAmt.append(tokenIcon(symbol()), node('strong', amount + ' ' + symbol()), node('small', '≈ ' + priceText(Number(amount))))
      const info = node('dl', '', 'hw-review')
      for (const [term, value] of [['To', recipient], ['Asset', symbol()], ['Amount', amount + ' ' + symbol()], ['Network', chainName(network) + ' (Practice)'], ['Simulated fee', fee() + ' ' + symbol()], ['Total', (Number(amount) + fee()) + ' ' + symbol()]]) info.append(node('dt', term!), node('dd', value!))
      const confirm = action('Confirm demo send', () => {
        if (!review || !page.isConnected) return
        const sent = Number(amount)
        const result = apply('send', sent + fee())
        if (result.changed) {
          log({ kind: 'out', label: 'Sent to ' + recipient, sub: chainName(network) + ', fee ' + fee() + ' ' + symbol(), value: '−' + (Number(amount) + fee()) + ' ' + symbol(), status: 'Simulated' })
          amount = ''
          review = false
          tab = 'Activity'
          render()
          focusAfter('.hw-seg [aria-pressed=true]')
          complete()
        }
        tell(result.changed ? sent + ' ' + symbol() + ' sent to ' + recipient + '; simulated fee ' + fee() + ' ' + symbol() + '.' : result.note, 'Check Activity for the sample receipt. Nothing was sent outside the exercise.')
      }, true)
      confirm.classList.add('hw-primary')
      const edit = action('Edit transfer', () => { review = false; render() })
      page.append(route, bigAmt, info, pair(edit, confirm), node('p', 'Simulated send. No signature, key or network request is created.', 'wpk-fine'))
      focusAfter('[data-next=true]')
      return
    }
    page.append(viewHead('Send'))
    const assetPill = node('div', '', 'hw-asset-pill')
    const assetSel = assetPicker()
    assetSel.setAttribute('aria-label', 'Asset to send')
    const pillLabel = node('label', '', 'hw-asset-pick'); pillLabel.append(tokenIcon(symbol()), assetSel, icons.chevron())
    assetPill.append(pillLabel, node('span', 'Balance ' + wallet.available + ' ' + symbol(), 'hw-asset-bal'))

    const who = node('select')
    who.append(new Option('Choose a sample recipient', ''))
    for (const name of contacts) who.append(new Option(name, name))
    who.append(new Option(LOOKALIKE, LOOKALIKE))
    who.value = recipient
    who.className = 'hw-to'
    const whoLabel = label('To: sample recipient', who)
    const quick = node('div', '', 'hw-quick')
    quick.setAttribute('role', 'group'); quick.setAttribute('aria-label', 'Address book quick picks')
    for (const name of [...contacts, LOOKALIKE]) {
      const q = action('', () => { recipient = name; who.value = name; highlight() })
      q.className = 'hw-quick-pick' + (name === LOOKALIKE ? ' is-warn' : '')
      q.append(identicon(name), node('span', name === LOOKALIKE ? 'bookst0re?' : name))
      q.setAttribute('aria-pressed', String(recipient === name))
      quick.append(q)
    }
    const warn = node('p', '', 'hw-warn')
    warn.append(icons.warn(), node('span', 'This contact looks like Campus bookstore but is spelled differently. Look-alike addresses are a common scam. Check every character.'))

    const value = node('input')
    value.type = 'number'; value.min = '1'; value.max = String(limit()); value.step = '1'
    value.inputMode = 'numeric'; value.value = amount; value.placeholder = '0'
    value.className = 'hw-amount-input'
    const max = action('Max', () => { amount = String(limit()); value.value = amount; highlight() })
    max.className = 'hw-max'
    const amountBox = node('div', '', 'hw-amount-box'); amountBox.append(value, node('span', symbol(), 'hw-amount-unit'), max)
    amountBox.append(node('span', 'Amount in demo credits', 'hw-amount-caption'))
    const amountLabel = label('', amountBox)
    amountLabel.classList.add('hw-amount-label')
    value.setAttribute('aria-label', 'Amount in demo credits')
    const conv = node('p', '', 'hw-conv')

    const feeCard = node('div', '', 'hw-fee')
    const feeHead = node('div', '', 'hw-fee-head'); feeHead.append(node('span', 'Estimated network fee'), node('strong', fee() + ' ' + symbol()))
    const speeds = node('div', '', 'hw-speeds'); speeds.setAttribute('role', 'group'); speeds.setAttribute('aria-label', 'Fee speed')
    for (const s of ['Slow', 'Normal', 'Fast'] as const) {
      const b = action(s, () => { speed = s; render() }); b.setAttribute('aria-pressed', String(speed === s)); speeds.append(b)
    }
    const feeFoot = node('div', '', 'hw-fee-foot')
    feeCard.append(feeHead, speeds, feeFoot)

    const reviewButton = action('Review transfer', () => {
      if (!recipient) { who.focus(); tell('Choose a sample recipient first.'); return }
      if (recipient === LOOKALIKE) { who.focus(); tell('That contact is a look-alike. Pick Campus bookstore instead.'); return }
      if (!digits(amount, limit())) { value.focus(); tell('Enter a whole amount from 1 to ' + limit() + ' demo credits.'); return }
      review = true; render()
    })
    reviewButton.classList.add('hw-primary')
    const highlight = () => {
      const ready = digits(amount, limit())
      const lookalike = recipient === LOOKALIKE
      warn.hidden = !lookalike
      update(!recipient || lookalike, whoLabel)
      update(!!recipient && !lookalike && !ready, amountBox)
      update(!!recipient && !lookalike && ready, reviewButton)
      const n = Number(amount)
      conv.textContent = amount && Number.isFinite(n) ? '≈ ' + priceText(n) : '≈ $0.00'
      feeFoot.replaceChildren(node('span', 'Total with fee'), node('strong', ((ready ? Number(amount) : 0) + fee()) + ' ' + symbol()))
      for (const q of quick.querySelectorAll('button')) q.setAttribute('aria-pressed', String(q.textContent === recipient || (recipient === LOOKALIKE && q.classList.contains('is-warn'))))
      cue(!recipient ? 'Choose a sample recipient. Never paste a real address in practice.'
        : lookalike ? 'That contact is a look-alike. Pick Campus bookstore instead.'
          : !ready ? 'Enter a whole amount from 1 to ' + limit() + ' demo credits.'
            : 'Tap Review transfer. The balance does not change until you confirm.')
    }
    who.onchange = () => { recipient = who.value; highlight() }
    value.oninput = () => { amount = value.value; highlight() }
    highlight()
    page.append(assetPill, whoLabel, quick, warn, amountLabel, conv, feeCard, reviewButton)
  }

  function appsView(page: HTMLElement) {
    const app = node('div', '', 'hw-app')
    const icon = node('span', 'C', 'hw-app-icon'); icon.setAttribute('aria-hidden', 'true')
    const meta = node('div', '', 'hw-app-meta')
    meta.append(node('strong', 'Campus app'), node('small', 'campus.demo-apps.example', 'hw-mono'))
    const state = node('span', wallet.connected ? 'Connected' : 'Not connected', 'hw-status ' + (wallet.connected ? 'is-ok' : ''))
    app.append(icon, meta, state)
    const perms = node('div', '', 'hw-perms')
    const p1 = node('span', 'View balances', 'hw-perm'); perms.append(p1)
    const p2 = node('span', wallet.allowance ? 'Spend cap: ' + wallet.allowance + ' ' + symbol() : 'Spend cap: 0 ' + symbol(), 'hw-perm' + (wallet.allowance ? ' is-cap' : '')); perms.append(p2)
    page.append(node('h3', 'Apps and approvals', 'hw-section-title'), app, perms,
      node('p', 'Requested permission: spend up to the cap you choose. Connecting does not grant permission.', 'wpk-fine'))
    const explain = node('p', '', 'hw-explain')
    explain.append(icons.shield(), node('span', 'Disconnect site only hides the app from this list. A spend cap it was given stays active until you revoke the approval.'))
    if (!wallet.connected) {
      cue(wallet.allowance ? 'The cap stayed in place after disconnecting. Revoke it to finish.' : 'Connect the sample app. A connection alone cannot move credits.')
      const connect = action('Connect practice app', () => {
        const result = apply('connect'); if (result.changed) log({ kind: 'connect', label: 'Connected', sub: 'Campus app', value: '', status: 'Simulated' })
        render(); focusAfter('[data-next=true]'); tell(result.note)
      }, wallet.allowance === 0)
      const revoke = action('Revoke approval', () => {
        const result = apply('revoke'); log({ kind: 'revoke', label: 'Revoked approval', sub: 'Campus app', value: '', status: 'Simulated' }); render(); tell(result.note)
      }, true)
      revoke.classList.add('hw-danger')
      page.append(pair(connect, ...(wallet.allowance ? [revoke] : [])), ...(wallet.allowance ? [explain] : []))
    } else {
      const value = node('input')
      value.type = 'number'; value.min = '1'; value.max = '100'; value.step = '1'
      value.inputMode = 'numeric'; value.value = cap
      value.oninput = () => { cap = value.value }
      cue(wallet.allowance ? 'Try Disconnect app. Check whether the spending cap changes.' : 'Set a spend cap for the sample app. That is permission, not a payment.')
      const set = action('Set spend cap', () => { const result = apply('approve', Number(cap)); if (wallet.allowance) log({ kind: 'approve', label: 'Approved spend cap', sub: 'Campus app', value: wallet.allowance + ' ' + symbol(), status: 'Simulated' }); render(); focusAfter('[data-next=true]'); tell(result.note) }, !wallet.allowance)
      const disc = action('Disconnect app', () => { const result = apply('disconnect'); log({ kind: 'disconnect', label: 'Disconnected site', sub: 'Campus app', value: '', status: 'Simulated' }); render(); focusAfter('[data-next=true]'); tell(result.note) }, !!wallet.allowance)
      const rev = action('Revoke approval', () => { const result = apply('revoke'); log({ kind: 'revoke', label: 'Revoked approval', sub: 'Campus app', value: '', status: 'Simulated' }); render(); tell(result.note) })
      rev.classList.add('hw-danger')
      const split = node('div', '', 'hw-split'); split.append(disc, rev)
      page.append(label('Spend cap in demo credits', value, !wallet.allowance), set, split, explain)
    }
  }

  function activityView(page: HTMLElement) {
    cue(history.length ? 'Check the receipt and the new balance. All figures are play money.' : 'Make a demo transfer to see its receipt here.')
    page.append(node('h3', 'Activity', 'hw-section-title'))
    if (!history.length) { page.append(node('p', 'No sample transfers yet.', 'wpk-fine')); return }
    const feed = node('ul', '', 'hw-feed')
    for (const item of history) {
      const li = node('li', '', 'hw-feed-row')
      const ic = node('span', '', 'hw-feed-icon is-' + item.kind)
      ic.append(item.kind === 'in' ? icons.receive() : item.kind === 'out' ? icons.send() : item.kind === 'approve' || item.kind === 'revoke' ? icons.shield() : icons.apps())
      const t = node('div', '', 'hw-feed-text')
      t.append(node('strong', item.label), node('small', item.sub + ', ' + item.when))
      const r = node('div', '', 'hw-feed-right')
      if (item.value) r.append(node('strong', item.value, item.kind === 'in' ? 'is-in' : ''))
      r.append(node('span', item.status, 'hw-status ' + (item.status === 'Confirmed' ? 'is-ok' : '')))
      li.append(ic, t, r)
      feed.append(li)
    }
    page.append(feed)
  }

  function hot() {
    const app = node('div', '', 'hw-app-shell')
    app.append(hotTop(), chainStrip('hot'), hero(), segTabs())
    app.style.setProperty('--chain', networkMeta[network]!.color)
    const page = node('section', '', 'wpk-card hw-view')
    app.append(page)
    if (tab === 'Tokens') tokensView(page)
    else if (tab === 'Receive') receiveView(page)
    else if (tab === 'Send') sendView(page)
    else if (tab === 'Apps') appsView(page)
    else activityView(page)
    contents.append(app)
  }

  function cold() {
    const field = demoFields[fieldIndex]!
    const companion = node('section', '', 'wpk-card cw-phone')
    companion.append(node('span', 'Companion app on phone', 'cw-phone-tag'))
    const caseWrap = node('div', '', 'wpk-hardware')
    caseWrap.setAttribute('aria-label', 'Grind Key 01 training device')
    const top = node('div', '', 'cw-top')
    const hardwareBrand = node('span', 'GRIND KEY · 01', 'wpk-mark')
    const led = node('span', '', 'cw-led'); led.setAttribute('aria-hidden', 'true')
    top.append(hardwareBrand, node('span', 'USB', 'cw-link'), led)
    const bezel = node('div', '', 'cw-bezel')
    const screen = node('div', '', 'wpk-screen')
    screen.setAttribute('aria-label', 'Training device screen')
    bezel.append(screen)
    const dock = node('div', '', 'wpk-dock')
    const controls = node('div', '', 'wpk-physical')
    const steps = node('div', '', 'cw-steps'); steps.setAttribute('aria-hidden', 'true')
    function begin(scenario: DemoScenario) {
      comparison = startCompare(scenario)
      fieldIndex = 0
      stage = 'device'
      render()
      focusAfter('.wpk-verdict button:first-child')
    }
    function reset() {
      draft = {...phoneRequest}; fakeApp=false
      comparison = startCompare()
      fieldIndex = 0
      stage = 'kit'
      render()
      focusAfter('[data-next=true]')
    }
    function block() {
      reset()
      tell('Request rejected. No approval was created.', 'Good. A request that does not match the device should be rejected.')
    }
    caseWrap.append(top, bezel, controls, steps, dock)
    contents.append(caseWrap, companion)
    const page = companion
    const paintSteps = (n: number) => { for (let i = 0; i < 4; i++) steps.append(node('i', '', i < n ? 'is-on' : '')) }
    if (stage === 'kit') {
      cue('First inspect the kit. Switch samples to see a tampering warning.')
      screen.append(node('small', 'SETUP TRAINING'), node('strong', tampered ? 'Unexpected insert' : 'Factory setup'), node('span', tampered ? 'Unexpected card found' : 'Set a new PIN'))
      controls.append(node('span', '◀'), node('span', '▶'))
      paintSteps(0)
      page.append(node('h3', 'Inspect the kit'))
      const kit = node('div', '', 'cw-kit' + (tampered ? ' is-bad' : ''))
      const box = node('div', '', 'cw-kit-box'); box.setAttribute('aria-hidden', 'true')
      box.append(node('span', tampered ? 'SEAL BROKEN' : 'SEALED', 'cw-holo'))
      kit.append(box, node('p', tampered
        ? 'This sample kit includes a card with pre-written recovery words. Stop: this is a warning sign.'
        : 'This sample asks you to choose a new PIN on the device. Sealed packaging alone is not proof of safety.', 'wpk-fine'))
      page.append(kit)
      const checks: [string, string, boolean][] = [
        ['seal', 'Hologram seal intact', !tampered],
        ['domain', 'Companion app from official domain', true],
        ['genuine', 'Device genuine check passes', true],
        ['card', 'No pre-filled recovery card inside', !tampered],
      ]
      const list = node('ul', '', 'cw-checks')
      for (const [id, text, ok] of checks) {
        const li = node('li')
        const b = action('', () => { kitChecks.has(id) ? kitChecks.delete(id) : kitChecks.add(id); render() })
        b.className = 'cw-check' + (kitChecks.has(id) ? (ok ? ' is-pass' : ' is-fail') : '')
        b.setAttribute('aria-pressed', String(kitChecks.has(id)))
        b.append(node('span', kitChecks.has(id) ? (ok ? '✓' : '✕') : '', 'cw-check-box'), node('span', text))
        if (kitChecks.has(id)) b.append(node('small', ok ? 'Pass' : 'Fail'))
        li.append(b); list.append(li)
      }
      page.append(list)
      page.append(
        pair(action('Swap sample kit', () => { tampered = !tampered; kitChecks.clear(); render(); focusAfter('[data-next=true]') }),
          action('Accept kit', () => {
            if (tampered) { tell('Stop. Pre-written recovery words are a warning sign. Do not use them.'); return }
            draft={...phoneRequest}; fakeApp=false; stage='phone'; render();focusAfter('[data-next=true]')
          }, !tampered),
          action('Reject kit', () => tell(tampered ? 'Correct. Do not use these words or the device. Verify with the official seller or manufacturer.'
            : 'You can stop any time. Verify the source and setup instructions with the official manufacturer.'), tampered)))
    } else if (stage === 'phone') {
      cue('Prepare the request on your phone; the pocket device checks it separately.')
      screen.append(node('small','OFFLINE'),node('strong','Waiting for request'),node('span','Bluetooth idle'))
      controls.append(node('span','◀'),node('span','▶'))
      paintSteps(0)
      const summary = node('div', '', 'cw-draft')
      page.append(node('h3','Prepare on phone'),
        label('Demo destination',picker(['gd-demo:shop:01','gd-demo:shop:02'],draft.recipient,v=>{draft.recipient=v; paintDraft()})),
        label('Demo transfer amount',picker(['3 DEMO','8 DEMO'],draft.amount,v=>{draft.amount=v; paintDraft()})),
        summary)
      function paintDraft() {
        summary.replaceChildren(node('strong', 'Send ' + draft.amount + ' to ' + draft.recipient), node('small', 'Demo Base, simulated fee 0.10 DEMO'))
      }
      paintDraft()
      if(!fakeApp) page.append(action('Review on training device',()=>{if(!fakeApp)begin('matching')},true))
      const safety=node('details','','wpk-samples')
      safety.append(node('summary','Check a sample app'),action('Inspect a look-alike app',()=>{
        fakeApp=true;render();tell('Stop. The look-alike app asks for recovery words. Do not enter any.')
      }))
      if(fakeApp)page.append(node('p','Look-alike app: recovery details requested. Device review is blocked.'),
        action('Discard fake app',()=>{fakeApp=false;render();tell('Fake app discarded; only the offline exercise remains.')},true))
      else page.append(safety)
    } else if (stage === 'device') {
      const { stateLabel, nextHint } = comparison.gate === 'retry'
        ? {stateLabel:'RETRY NEEDED',nextHint:'Try again from the first field. Approval is locked.'}
        : comparison.gate === 'reject'
          ? {stateLabel:'MISMATCH FOUND',nextHint:'That mismatch is real in this sample. Reject the request to finish.'}
          : comparison.gate === 'ready'
            ? {stateLabel:'READY TO APPROVE',nextHint:'All four fields match. Confirm only on the demo device.'}
            : {stateLabel:'OFFLINE REVIEW',nextHint:'Compare the same field on the phone and the device, then choose Match or Mismatch.'}
      cue(nextHint)
      const shown = deviceValue(comparison.scenario, field, draft)
      const differs = shown !== draft[field]
      const flagged = differs && (comparison.gate === 'reject' || comparison.gate === 'retry')
      screen.append(node('small', stateLabel), node('small', (fieldIndex + 1) + '/4  ' + fieldLabels[field]))
      const val = node('strong')
      if (flagged) val.append(diffText(shown, draft[field])); else val.textContent = shown
      screen.append(val)
      if (flagged) screen.classList.add('is-alert')
      const step = (delta: number) => {
        if (stage !== 'device' || comparison.gate !== 'compare') return
        fieldIndex = (fieldIndex + delta + demoFields.length) % demoFields.length
        render()
        focusAfter(delta > 0 ? '.wpk-next-field' : '.wpk-prev-field')
      }
      const prev = action('◀', () => step(-1)), next = action('▶', () => step(1))
      prev.setAttribute('aria-label','Previous check');next.setAttribute('aria-label','Next check')
      prev.className='wpk-prev-field';next.className='wpk-next-field'
      prev.disabled = next.disabled = comparison.gate !== 'compare'
      controls.append(prev, next)
      paintSteps(comparison.checked.length + (comparison.gate === 'ready' || comparison.gate === 'reject' ? 0 : 0))
      const confirm = action('Confirm demo approval on device', () => {
        if (!confirm.isConnected || stage !== 'device' || !canApproveDemo(comparison,draft)) return
        stage = 'return'
        render()
        focusAfter('[data-next=true]')
      }, comparison.gate === 'ready')
      confirm.classList.add('wpk-approve')
      confirm.disabled = !canApproveDemo(comparison,draft)
      caseWrap.insertBefore(confirm,steps)
      const details = node('dl', '', 'wpk-request')
      for (const key of demoFields) {
        const term = node('dt', fieldLabels[key])
        const value = node('dd')
        if (flagged && key === field) value.append(diffText(draft[key], shown)); else value.textContent = draft[key]
        if(key===field) { term.className='wpk-active-field'; value.classList.add('wpk-active-field') }
        if(comparison.checked.includes(key)) term.append(node('small',' ✓','wpk-matched'))
        details.append(term, value)
      }
      page.append(node('h3', 'Phone request'), details)
      if (flagged) {
        const note = node('p', 'The highlighted characters differ between the phone and the device screen. Signing stays blocked.', 'cw-alert')
        page.append(note)
      }
      if (comparison.gate === 'retry') {
        page.append(action('Retry comparison', () => begin(comparison.scenario), true))
      } else if (comparison.gate === 'reject') {
        page.append(action('Reject request on device', block, true))
      } else if (comparison.gate === 'compare') {
        const verdict = node('div', '', 'wpk-verdict')
        verdict.setAttribute('role','group');verdict.setAttribute('aria-label','Compare ' + fieldLabels[field].toLowerCase())
        const judge = (button: HTMLButtonElement, saysMatch: boolean) => {
          if (!button.isConnected || stage !== 'device' || comparison.gate !== 'compare') return
          const nextState=answerComparison(comparison,field,saysMatch,draft)
          if(nextState===comparison) return
          comparison=nextState
          if(comparison.gate==='compare'){
            const offset=demoFields.findIndex(key=>!comparison.checked.includes(key))
            fieldIndex=offset<0?0:offset
          }
          render()
          if(nextState.gate==='retry'){
            focusAfter('[data-next=true]')
            tell('Not quite. Compare the same field on both screens. Approval stays locked until you retry.',
              'Look at the same line on both screens, then try again.')
          }else if(nextState.gate==='reject'){
            focusAfter('[data-next=true]')
            tell('Good catch. The values differ. Reject the demo request before continuing.',
              'The details do not match. Reject this demo request.')
          }else if(nextState.gate==='ready'){
            focusAfter('[data-next=true]')
            tell('All four checks match. You may now approve the mock request.')
          }else focusAfter('.wpk-verdict button:first-child')
        }
        const matches=action('Match',()=>judge(matches,true))
        const not=action('Mismatch',()=>judge(not,false))
        if(comparison.checked.includes(field)){
          verdict.append(node('p','Already matched. Review the remaining fields.','wpk-fine'))
        }else verdict.append(matches,not)
        page.append(verdict)
        const samples=node('details','','wpk-samples')
        samples.append(node('summary','Change training sample'),pair(
          action('Load matching sample',()=>begin('matching')),
          action('Try amount mismatch',()=>begin('amountMismatch')),
          action('Try recipient mismatch',()=>begin('recipientMismatch'))))
        page.append(samples)
      }
    } else if (stage === 'return') {
      cue('The offline review is complete. Return the mock approval to the phone.')
      screen.append(node('small', 'OFFLINE'), node('strong', 'Mock approval ready'), node('span', 'Hold both to return'))
      controls.append(node('span', '◀'), node('span', '▶'))
      paintSteps(4)
      const finish=action('Return practice approval to computer', () => {
        if (!finish.isConnected || stage !== 'return' || !canApproveDemo(comparison,draft)) return
        stage = 'done'
        comparison = startCompare()
        fieldIndex = 0
        render()
        focusAfter('[data-next=true]')
        tell('Reviewed on the device. This was a simulated approval, not a signed or broadcast transaction.')
        complete()
      }, true)
      page.append(node('h3', 'Return practice approval'), node('p', 'A real wallet would still need an online device to broadcast. This exercise creates no signature.', 'wpk-fine'),finish)
    } else {
      cue('You checked the kit, compared the request and returned a mock approval.')
      screen.append(node('small', 'TRAINING COMPLETE'), node('strong', 'Offline review done'))
      controls.append(node('span', '◀'), node('span', '▶'))
      paintSteps(4)
      page.append(node('h3', 'Offline review complete'), node('p', 'No keys, signatures or transactions were created or shared.'),
        action('Try another kit', () => { tampered = true; kitChecks.clear(); reset() }, true))
    }
  }

  function multi() {
    const s = safe()
    const meta = networkMeta[network]!
    const need = safeThreshold(s)
    const shell = node('div', '', 'hw-app-shell ms-shell')
    shell.style.setProperty('--chain', meta.color)
    const bar = node('div', '', 'hw-top')
    const acct = node('div', '', 'hw-account')
    const badge = node('span', '', 'ms-safe-icon'); badge.append(icons.shield()); badge.style.background = meta.color
    const names = node('div', '', 'hw-account-text')
    names.append(node('strong', 'Practice Safe'), node('span', short(chainAddress(network, 'safe')), 'hw-mono ms-safe-addr'))
    acct.append(badge, names)
    const net = node('label', '', 'hw-net')
    net.style.borderColor = meta.color
    const dot = node('span', '', 'hw-net-dot'); dot.style.background = meta.color
    net.append(dot, netPicker('Safe network switcher'), icons.chevron())
    bar.append(acct, net)
    shell.append(bar, chainStrip('multi'))

    const heroBox = node('section', '', 'ms-hero')
    heroBox.append(node('small', 'Safe treasury on ' + meta.label + ' (Practice)'), node('strong', usd0(s.treasury) + ' play USDC', 'ms-treasury'))
    const addrLine = node('p', '', 'ms-addr')
    addrLine.append(node('span', 'Safe address '), node('span', chainAddress(network, 'safe'), 'hw-mono'))
    heroBox.append(addrLine, node('p', 'Practice address only. No real funds.', 'wpk-fine'))
    shell.append(heroBox)

    const sig = node('section', '', 'ms-card')
    const sigHead = node('div', '', 'ms-card-head')
    sigHead.append(node('h3', 'Signers'), node('span', need + ' of ' + ownerCount(s) + ' must approve', 'ms-pill'))
    const modes = node('div', '', 'ms-modes')
    modes.setAttribute('role', 'group'); modes.setAttribute('aria-label', 'Approval threshold')
    for (const [mode, text] of [['2of3', '2 of 3'], ['3of5', '3 of 5']] as const) {
      const b = action(text, () => { saveSafe(safeSetMode(safe(), mode)); safeMsg = 'Threshold set to ' + text + ' signers.'; render() })
      b.setAttribute('aria-pressed', String(s.mode === mode))
      modes.append(b)
    }
    sigHead.append(modes)
    const list = node('ul', '', 'ms-owners')
    for (const o of safeOwners(s)) list.append(node('li', o))
    sig.append(sigHead, list)
    shell.append(sig)

    const msg = node('p', safeMsg, 'ms-msg')
    msg.setAttribute('role', 'status')
    if (!safeMsg) msg.hidden = true

    const form = node('section', '', 'ms-card')
    form.append(node('h3', 'Propose a play transfer'))
    const to = node('select')
    for (const c of ['Campus bookstore', 'Art studio', 'Savings vault']) to.add(new Option(c, c))
    to.value = safeTo; to.onchange = () => { safeTo = to.value }
    to.setAttribute('aria-label', 'Safe recipient')
    const amt = node('input')
    amt.type = 'number'; amt.min = '1'; amt.step = '1'; amt.inputMode = 'numeric'; amt.value = safeAmount
    amt.oninput = () => { safeAmount = amt.value }
    amt.setAttribute('aria-label', 'Safe amount')
    const assetSel = node('select')
    for (const a of ['USDC', meta.asset]) assetSel.add(new Option(a, a))
    if (![...assetSel.options].some(o => o.value === safeAsset)) safeAsset = 'USDC'
    assetSel.value = safeAsset; assetSel.onchange = () => { safeAsset = assetSel.value }
    assetSel.setAttribute('aria-label', 'Safe asset')
    const noteIn = node('input')
    noteIn.type = 'text'; noteIn.maxLength = 60; noteIn.placeholder = 'Short note (optional)'; noteIn.value = safeNote
    noteIn.oninput = () => { safeNote = noteIn.value }
    noteIn.setAttribute('aria-label', 'Safe note')
    const grid = node('div', '', 'ms-form')
    grid.append(label('Recipient', to), label('Amount', amt), label('Asset', assetSel), label('Note', noteIn))
    const proposeBtn = action('Propose transfer', () => {
      const [next, text] = safePropose(safe(), safeTo, Number(safeAmount), safeAsset, safeNote)
      saveSafe(next); safeMsg = text; render()
    })
    proposeBtn.className = 'ms-primary'
    form.append(grid, proposeBtn, node('p', 'Proposing signs with your key, Owner 1. Nothing moves until ' + need + ' owners approve and someone executes.', 'wpk-fine'))
    shell.append(form, msg)

    const act = (fn: (st: SafeState, id: number) => [SafeState, string], id: number) => { const [next, text] = fn(safe(), id); saveSafe(next); safeMsg = text; render() }

    const queue = node('section', '', 'ms-card')
    const pending = s.proposals.filter(p => p.status === 'pending')
    queue.append(node('h3', 'Pending Queue (' + pending.length + ')'))
    if (!pending.length) queue.append(node('p', 'No pending proposals. Propose a transfer or try the 1-key hack test.', 'wpk-fine'))
    for (const p of pending) {
      const card = node('article', '', 'ms-proposal' + (p.malicious ? ' is-bad' : ''))
      card.dataset.proposal = String(p.id)
      const top = node('div', '', 'ms-prop-top')
      top.append(node('strong', (p.malicious ? 'Suspicious: ' : '') + 'Send ' + p.amount.toLocaleString('en-US') + ' play ' + p.asset + ' to ' + p.to))
      const count = p.approvals.length
      const isReady = safeReady(s, p)
      top.append(node('span', count + '/' + need + (isReady ? ' Ready to execute' : p.malicious ? ' Blocked' : ''), 'ms-pill' + (isReady ? ' is-ok' : p.malicious ? ' is-bad' : '')))
      card.append(top)
      if (p.note) card.append(node('small', 'Note: ' + p.note, 'ms-note'))
      card.append(node('p', (p.malicious ? 'Signed by stolen key of ' : 'Approved by ') + p.approvals.map(i => SAFE_OWNERS[i]).join(', '), 'ms-signed'))
      if (p.malicious) card.append(node('p', 'Blocked (' + count + '/' + need + ' signatures, threshold not met). A stolen single key cannot move the treasury.', 'ms-blocked'))
      const row = node('div', '', 'ms-row')
      if (!p.malicious) {
        for (let i = 1; i < ownerCount(s); i++) {
          if (p.approvals.includes(i)) continue
          const b = action('Approve as ' + SAFE_OWNERS[i]!.replace(/ \(Owner \d\)/, ''), () => { const [next, text] = safeApprove(safe(), p.id, i); saveSafe(next); safeMsg = text; render() })
          b.setAttribute('aria-label', 'Approve proposal ' + p.id + ' as ' + SAFE_OWNERS[i])
          row.append(b)
        }
      }
      const rej = action('Reject', () => act(safeReject, p.id))
      rej.classList.add('hw-danger')
      rej.setAttribute('aria-label', 'Reject proposal ' + p.id)
      row.append(rej)
      const ex = action('Execute', () => act(safeExecute, p.id))
      ex.className = 'ms-primary'
      ex.disabled = !isReady
      ex.setAttribute('aria-label', 'Execute proposal ' + p.id)
      row.append(ex)
      card.append(row)
      queue.append(card)
    }
    shell.append(queue)

    const hack = node('section', '', 'ms-card ms-hack')
    hack.append(node('h3', '1-key compromise test'), node('p', 'See what happens if one owner key is stolen. With a multisig, one key is never enough.', 'wpk-fine'))
    hack.append(action('Test 1-key hack', () => { const [next, text] = hackAttempt(safe()); saveSafe(next); safeMsg = text; render() }))
    shell.append(hack)

    const hist = node('section', '', 'ms-card')
    const done = s.proposals.filter(p => p.status !== 'pending')
    hist.append(node('h3', 'Executed History'))
    if (!done.length) hist.append(node('p', 'Nothing executed or rejected yet.', 'wpk-fine'))
    else {
      const ul = node('ul', '', 'ms-history')
      for (const p of done) {
        const li = node('li', '')
        li.append(node('span', (p.status === 'executed' ? 'Executed' : 'Rejected') + ': ' + p.amount.toLocaleString('en-US') + ' play ' + p.asset + ' to ' + p.to + (p.malicious ? ' (1-key hack)' : '')), node('small', p.approvals.length + '/' + need + ' signatures, ' + p.when))
        li.className = p.status === 'executed' ? 'is-ok' : 'is-off'
        ul.append(li)
      }
      hist.append(ul)
    }
    hist.append(action('Reset Safe on ' + meta.label, () => { saveSafe(startSafe()); safeMsg = 'Safe on ' + meta.label + ' reset to ' + usd0(25000) + ' play USDC.'; render() }))
    shell.append(hist)
    contents.append(shell)
    cue('Multisig Safe on ' + meta.label + ': ' + need + ' of ' + ownerCount(s) + ' owners must approve before funds move.')
  }

  function render() {

    pickSide.replaceChildren()
    contents.replaceChildren()
    for (const name of ['hot', 'cold', 'multi'] as const) {
      const choice = action(name === 'hot' ? 'Hot wallet' : name === 'cold' ? 'Cold wallet' : 'Multisig', () => {
        if (side === name) return
        if(side==='cold'){ stage='kit'; comparison=startCompare(); fieldIndex=0 }
        side = name; render()
        pickSide.querySelector<HTMLElement>('[aria-pressed=true]')?.focus()
      })
      choice.setAttribute('aria-pressed', String(side === name))
      pickSide.append(choice)
    }
    if (side === 'hot') hot()
    else if (side === 'multi') multi()
    else cold()
    wrap.dataset.side = side
    wrap.dataset.stage = stage
  }
  pickSide.setAttribute('role', 'group')
  pickSide.setAttribute('aria-label', 'Training wallet type')
  wrap.append(pickSide, rail, contents, node('small', 'Training only. No wallet connection, keys, purchases, or withdrawals.', 'wpk-fine wpk-foot'))
  host.append(wrap)
  render()
  void refreshQuotes()
}
