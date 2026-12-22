import { getSave, balanceSplit } from './state'
import { COINS, money, formatQty } from './logic.ts'
import { TOPUP, TRANSFER_FEE_BPS, topupReady } from './economy'
import { track, flushTracking } from './track'
import { gameWalletChip } from './privyWallet.ts'
import { studioRealWalletCard, renderStudioBuyBalance } from './studioWalletPacks.ts'
import './studioFallbackWallet.css'
// Optional real wallet on Base (8453). Injected EIP-1193 only; the city never holds keys.
// WalletConnect is not wired (needs a project ID). Lazy-loaded from Settings.
import qrcode from 'qrcode-generator'
import { cashForm, cashActivity, receiveBox, syncCash } from './cash.ts'

type Eip1193 = { request(a: { method: string; params?: unknown[] }): Promise<unknown>; on?(e: string, f: (...a: unknown[]) => void): void }
const RPC = 'https://mainnet.base.org'
const USDC = '0x833589fCD6eDb6E08f4C7C32D4f71b54bdA02913'
const CHAIN = '0x2105'
let account = ''

const provider = (): Eip1193 | undefined => (window as unknown as { ethereum?: Eip1193 }).ethereum
const isAddr = (a: string) => /^0x[0-9a-fA-F]{40}$/.test(a)
const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`

async function rpc(method: string, params: unknown[]): Promise<string> {
  const r = await fetch(RPC, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) })
  const j = (await r.json()) as { result?: string; error?: { message: string } }
  if (j.error || !j.result) throw new Error(j.error?.message ?? 'RPC error')
  return j.result
}
const fmt = (v: bigint, dec: number, show = 6) => {
  const s = v.toString().padStart(dec + 1, '0')
  const whole = s.slice(0, -dec)
  const frac = s.slice(-dec).slice(0, show).replace(/0+$/, '')
  return frac ? `${whole}.${frac}` : whole
}
const parseUnits = (v: string, dec: number): bigint => {
  if (!/^\d+(\.\d+)?$/.test(v)) throw new Error('Enter a number')
  const [w, f = ''] = v.split('.')
  if (f.length > dec) throw new Error('Too many decimals')
  return BigInt(w + f.padEnd(dec, '0'))
}
const pad = (hex: string) => hex.replace(/^0x/, '').toLowerCase().padStart(64, '0')

async function balances(addr: string) {
  const eth = BigInt(await rpc('eth_getBalance', [addr, 'latest']))
  const usdc = BigInt(await rpc('eth_call', [{ to: USDC, data: '0x70a08231' + pad(addr) }, 'latest']))
  return { eth: fmt(eth, 18), usdc: fmt(usdc, 6, 2) }
}

async function ensureBase(p: Eip1193) {
  try {
    await p.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: CHAIN }] })
  } catch (e) {
    if ((e as { code?: number }).code !== 4902) throw e
    await p.request({ method: 'wallet_addEthereumChain', params: [{ chainId: CHAIN, chainName: 'Base', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: [RPC], blockExplorerUrls: ['https://basescan.org'] }] })
  }
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] {
  const n = document.createElement(tag)
  if (text) n.textContent = text
  if (cls) n.className = cls
  return n
}

function qrNode(addr: string): HTMLElement {
  const q = qrcode(0, 'M'); q.addData(addr); q.make()
  const d = el('div', '', 'wallet-qr'); d.innerHTML = q.createSvgTag({ cellSize: 4, margin: 2 }); return d
}

export function openWallet(): void {
  document.getElementById('wallet-dlg')?.remove()
  const dlg = el('div', '', 'wallet-dlg')
  dlg.id = 'wallet-dlg'
  dlg.setAttribute('role', 'dialog')
  dlg.setAttribute('aria-label', __STUDIO_TITLE__ ? 'In-game Wallet' : 'Wallet on Base')
  if (__STUDIO_TITLE__) dlg.classList.add('studio-fallback-wallet')
  const body = el('div', '', 'wallet-body')
  const closeBtn = el('button', 'Close', 'ghost')
  closeBtn.onclick = () => dlg.remove()
  // In-game wallet: every player has one. Linking an external wallet is optional.
  const econ = el('div', '', 'wallet-econ')
  const sv = getSave()
  const split = balanceSplit()
  const rows: Array<[string, string, number, number]> = []
  for (const c of COINS) {
    const h = sv.coins[c.id]
    if (h && h.qty > 0) rows.push([c.label.split(' · ')[0], c.label.split(' · ')[1] ?? '', h.qty, h.qty * (sv.coinPrices[c.id] ?? c.base)])
  }
  if (sv.unit.qty > 0) rows.push(['District Coin', 'City coin', sv.unit.qty, sv.unit.qty * sv.unitPrice])
  if (sv.meme.qty > 0) rows.push(['Meme Token', 'Trenches', sv.meme.qty, sv.meme.qty * sv.memePrice])
  const practice = rows.reduce((a, r) => a + r[3], 0)
  const usd = (n: number) => money(n)
  const hero = el('div', '', 'wx-hero')
  hero.append(el('small', 'Total balance (in-game)'), el('b', usd(split.total + practice)), el('span', `Cash ${usd(split.total)} · Practice assets ${usd(practice)}`), ...(__STUDIO_TITLE__ ? [] : gameWalletChip()))
  const tabs = el('div', '', 'wx-tabs')
  const pane = el('div', '', 'wx-pane')
  const asset = (sym: string, name: string, right: string, sub: string, tag?: string) => {
    const r = el('div', '', 'wx-row')
    const ic = el('span', sym.slice(0, 1), 'wx-ic')
    const mid = el('div'); mid.append(el('b', sym), el('small', name))
    if (tag) mid.append(el('em', tag, 'wx-tag'))
    const rt = el('div', '', 'wx-rt'); rt.append(el('b', right), el('small', sub))
    r.append(ic, mid, rt); return r
  }
  const showAssets = () => {
    const splitRows = [
      asset('Cash', 'Earned in the city', usd(split.earned), 'Spendable', 'In-game'),
      asset('Cash', 'Topped up (USDC on Base)', usd(split.toppedUp), 'Spendable', 'In-game'),
    ]
    // Keep internal accounting and the old layout; Studio displays spendable cash above the tabs.
    splitRows.forEach(row => { row.hidden = __STUDIO_TITLE__ })
    pane.replaceChildren(...splitRows)
    for (const [sym, name, qty, val] of rows) pane.append(asset(sym, name, usd(val), `${formatQty(qty)} held`, 'Practice — not real'))
    if (!rows.length) pane.append(el('p', 'No practice holdings yet. Try the trading floor.', 'muted'))
    pane.append(el('p', 'Practice assets are simulated prices for learning. They are not real crypto and cannot be withdrawn.', 'muted'))
  }
  const showActivity = () => {
    pane.replaceChildren()
    const acts = sv.activities.slice(-25).reverse()
    if (!acts.length) pane.append(el('p', 'No activity yet.', 'muted'))
    for (const a of acts) pane.append(asset(a.kind.slice(0, 1).toUpperCase() + a.kind.slice(1), a.label, new Date(a.at).toLocaleDateString(), new Date(a.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })))
  }
  const showBuy = () => { pane.replaceChildren(); renderStudioBuyBalance(pane) }
  const showReceive = () => {
    if (__STUDIO_TITLE__) pane.replaceChildren(receiveBox(), studioRealWalletCard({ signedIn: sv.signedUp, onBuy: showBuy }))
    else pane.replaceChildren(receiveBox(), el('p', 'Top up with USDC', 'wx-sub'), deposit)
  }
  // Player-to-player in-game cash (src/cash.ts): send to a @username, request, and the history and requests.
  const showSend = () => { pane.replaceChildren(cashForm('send'), cashActivity()) }
  const showRequest = () => { pane.replaceChildren(cashForm('request'), cashActivity()) }
  const tab = (label: string, f: () => void) => { const b = el('button', label, 'ghost'); b.onclick = () => { tabs.querySelectorAll('button').forEach((x) => x.removeAttribute('aria-pressed')); b.setAttribute('aria-pressed', 'true'); f() }; return b }
  const tA = tab('Assets', showAssets)
  tabs.append(tA, tab('Send', showSend), tab('Request', showRequest), tab('Receive', showReceive), tab('Activity', showActivity))
  if (__STUDIO_TITLE__) tabs.append(tab('Buy balance', showBuy))
  void syncCash()
  econ.append(hero, tabs, pane, el('p', `Upgrades spend earned cash first. Player transfers carry a ${TRANSFER_FEE_BPS / 100}% fee to the city treasury.`, 'muted'))
  const deposit = el('div', '', 'wallet-deposit')
  deposit.append(el('p', 'Checking top-ups…', 'muted'))
  if (!__STUDIO_TITLE__) void (async () => {
    // Never block the panel: the Privy SDK is only loaded for a signed-in player, and every await has a timeout.
    const within = <T,>(p: Promise<T>, ms: number, fallback: T) => Promise.race([p, new Promise<T>((r) => setTimeout(() => r(fallback), ms))])
    await new Promise((r) => setTimeout(r, 0))
    let token: string | null = null
    if (localStorage.getItem('gd.privy.userId') || localStorage.getItem('gd.privy.username')) {
      token = await within(import('./login.ts').then((m) => m.accessToken()).catch(() => null), 4000, null)
    }
    let info: { configured?: boolean; depositAddress?: string | null; wallet?: { deposit_tag: string; balance: number } } = {}
    try {
      const ctrl = new AbortController()
      const t = setTimeout(() => ctrl.abort(), 5000)
      info = await (await fetch('/api/wallet', { signal: ctrl.signal, headers: token ? { authorization: `Bearer ${token}` } : {} })).json()
      clearTimeout(t)
    } catch { /* offline, disabled or slow */ }
    deposit.replaceChildren()
    if (!info.depositAddress) {
      deposit.append(el('p', 'Top-ups are coming soon.', 'muted'))
      return
    }
    if (!info.wallet) {
      deposit.append(el('p', 'Sign in to get your personal deposit tag.', 'muted'))
      return
    }
    track('topup_attempt', { shown: true })
    deposit.append(
      el('p', 'Top up with USDC on Base', 'wallet-ingame'),
      qrNode(info.depositAddress),
      el('p', info.depositAddress, 'wallet-addr'),
      el('p', `End the amount with your tag: e.g. 10.${info.wallet.deposit_tag} USDC. Credits land within a day.`, 'muted'),
    )
  })()
  const linkToggle = el('button', 'Link an external wallet (optional)', 'ghost')
  body.hidden = true
  linkToggle.onclick = () => { body.hidden = !body.hidden }
  econ.append(linkToggle)
  void TOPUP
  void topupReady
  dlg.append(el('h2', 'Wallet'), econ, body, closeBtn)
  document.body.append(dlg)
  tA.click()
  const status = el('p', '', 'muted')

  const renderDisconnected = () => {
    body.replaceChildren(el('p', 'Connect your own wallet (MetaMask, Coinbase Wallet, Rabby). The city never sees your keys or seed phrase.', 'muted'), status)
    const p = provider()
    if (!p) {
      status.textContent = 'No browser wallet found. Open this page in your wallet app’s browser.'
      return
    }
    const b = el('button', 'Connect wallet', 'primary')
    b.onclick = async () => {
      try {
        const accs = (await p.request({ method: 'eth_requestAccounts' })) as string[]
        await ensureBase(p)
        account = accs[0] ?? ''
        if (account) {
          localStorage.setItem('gd.wallet.addr', account)
          track('wallet_connected', { source: 'browser' })
          void flushTracking()
        }
        void renderConnected()
      } catch (e) {
        status.textContent = `Not connected: ${(e as Error).message}`
      }
    }
    body.append(b)
  }

  const renderConnected = async () => {
    const p = provider()!
    const addrRow = el('p', short(account), 'wallet-addr')
    const copy = el('button', 'Copy', 'ghost')
    copy.onclick = () => void navigator.clipboard.writeText(account).then(() => { copy.textContent = 'Copied' })
    const scan = el('a', 'View on Basescan')
    scan.href = `https://basescan.org/address/${account}`
    scan.target = '_blank'
    scan.rel = 'noopener noreferrer'
    const bal = el('p', 'Loading balance…')
    balances(account).then((b) => { bal.textContent = `${b.eth} ETH  ·  ${b.usdc} USDC` }).catch(() => { bal.textContent = 'Balance unavailable right now' })

    const qr = qrcode(0, 'M')
    qr.addData(account)
    qr.make()
    const recv = el('div', '', 'wallet-qr')
    recv.innerHTML = qr.createSvgTag({ cellSize: 4, margin: 2 })
    recv.hidden = true
    const recvBtn = el('button', 'Receive', 'ghost')
    recvBtn.onclick = () => { recv.hidden = !recv.hidden }

    const form = el('form', '', 'wallet-send')
    const to = el('input'); to.placeholder = 'To address (0x…)'; to.autocomplete = 'off'
    const amt = el('input'); amt.placeholder = 'Amount'; amt.inputMode = 'decimal'
    const asset = el('select')
    for (const a of ['ETH', 'USDC']) asset.append(new Option(a, a))
    const go = el('button', 'Review send', 'primary'); go.type = 'submit'
    const msg = el('p', '', 'muted')
    let armed = ''
    form.append(to, amt, asset, go, msg)
    form.onsubmit = async (ev) => {
      ev.preventDefault()
      try {
        const dest = to.value.trim()
        if (!isAddr(dest)) throw new Error('That is not a valid address')
        const usdc = asset.value === 'USDC'
        const value = parseUnits(amt.value.trim(), usdc ? 6 : 18)
        if (value <= 0n) throw new Error('Amount must be above zero')
        const key = `${dest}|${value}|${asset.value}`
        if (armed !== key) {
          armed = key
          msg.textContent = `Send ${amt.value} ${asset.value} to ${short(dest)} on Base? Press Confirm, then approve in your wallet.`
          go.textContent = 'Confirm'
          return
        }
        armed = ''
        go.textContent = 'Review send'
        await ensureBase(p)
        const tx = usdc
          ? { from: account, to: USDC, data: '0xa9059cbb' + pad(dest) + value.toString(16).padStart(64, '0') }
          : { from: account, to: dest, value: '0x' + value.toString(16) }
        const hash = (await p.request({ method: 'eth_sendTransaction', params: [tx] })) as string
        msg.textContent = ''
        const link = el('a', `Sent. View ${short(hash)} on Basescan`)
        link.href = `https://basescan.org/tx/${hash}`
        link.target = '_blank'
        link.rel = 'noopener noreferrer'
        msg.append(link)
      } catch (e) {
        msg.textContent = (e as Error).message
      }
    }
    const disc = el('button', 'Disconnect', 'ghost')
    disc.onclick = async () => {
      account = ''
      localStorage.removeItem('gd.wallet.addr')
      try { await p.request({ method: 'wallet_revokePermissions', params: [{ eth_accounts: {} }] }) } catch { /* not all wallets support it */ }
      renderDisconnected()
    }
    const row = el('div', '', 'tabs')
    row.append(copy, recvBtn, disc)
    body.replaceChildren(addrRow, bal, row, recv, scan, el('p', 'Send', 'kicker'), form, el('p', 'Grind is in-game currency and is not in this wallet.', 'muted'))
  }

  if (account) void renderConnected()
  else renderDisconnected()
}
