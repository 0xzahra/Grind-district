// Automatic top-up: pick amount → Pay in wallet → server detects & credits. No copy/paste of address or hash.
import { GRIND_TREASURY_VAULT, BASE_USDC, ethToUsdMicro } from './grindConfig.ts'
import { applyTopup } from './state.ts'
import { nearTopupOn, renderNearTopup, NEAR_TOPUP_NET } from './topupNear.ts'
import { NEAR_ENABLED } from './nearGate.ts'
import { ethPrice } from './topupPrice.ts'
import { railOn, renderRailTopup } from './topupRails.ts'
import { gameWalletAddress, payUsdcFromGameWallet, checkGameWalletUsdc, WalletNotSent, GAS_SPONSOR } from './privyWallet.ts'
import { track, flushTracking } from './track.ts'
import { chainCard, coinChip, step, howItWorks, hint, watchStatus, paymentNetwork, showTopupQuote } from './topupUi.ts'
/** Custom top-up range (mirrors api/_topupAuto.ts MIN_USDC / MAX_USDC). Default stays 5 USDC. */
const MIN_USDC = 1
const MAX_USDC = 1000
export { ethPrice } from './topupPrice.ts'
export { syncTopups, autoSyncTopups } from './topupSync.ts'
export { nearTopupOn } from './topupNear.ts'

type Eip1193 = { request(a: { method: string; params?: unknown[] }): Promise<unknown> }
const provider = (): Eip1193 | undefined => (window as unknown as { ethereum?: Eip1193 }).ethereum
const CHAIN = '0x2105'
const RPC = 'https://mainnet.base.org'
const isAddr = (a: string) => /^0x[0-9a-fA-F]{40}$/.test(a)
const pad = (hex: string) => hex.replace(/^0x/, '').toLowerCase().padStart(64, '0')
const usd = (micro: bigint) => `$${(Number(micro) / 1e6).toFixed(2)}`
const WALLET_KEY = 'gd.topup.wallet'

async function ensureBase(p: Eip1193) {
  try {
    await p.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: CHAIN }] })
  } catch (e) {
    if ((e as { code?: number }).code !== 4902) throw e
    await p.request({
      method: 'wallet_addEthereumChain',
      params: [{ chainId: CHAIN, chainName: 'Base', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: [RPC], blockExplorerUrls: ['https://basescan.org'] }],
    })
  }
}

async function connectWallet(): Promise<string> {
  const p = provider()
  if (!p) throw new Error('Install a Base wallet (e.g. MetaMask) to top up')
  const accounts = (await p.request({ method: 'eth_requestAccounts' })) as string[]
  const a = (accounts[0] ?? '').toLowerCase()
  if (!isAddr(a)) throw new Error('No wallet account')
  try { localStorage.setItem(WALLET_KEY, a) } catch { /* private */ }
  track('wallet_connected', { source: 'browser' })
  void flushTracking()
  await ensureBase(p)
  return a
}

type Order = {
  orderId: string
  asset: 'USDC' | 'ETH'
  amountRaw: string
  amountLabel: string
  status: string
  creditUsd?: number | null
  txHash?: string | null
  message?: string
  ok?: boolean
  waiting?: boolean
  error?: string
  detected?: boolean
}

async function api(path: string, init?: RequestInit): Promise<Response> {
  let token: string | null = null
  try { token = await (await import('./login.ts')).accessToken() } catch { token = null }
  const headers: Record<string, string> = { ...(init?.headers as Record<string, string> | undefined), ...(token ? { authorization: `Bearer ${token}` } : {}) }
  if (init?.body && !headers['content-type']) headers['content-type'] = 'application/json'
  return fetch(path, { ...init, headers })
}

export function renderTopup(root: HTMLElement, onCredited: () => void, opts: { demo?: boolean } = {}): void {
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n }
  let asset: 'USDC' | 'ETH' | 'NEAR' | 'SOLANA' | 'ANY' = 'USDC'
  let dollars = 5
  const usdcOk = () => Number.isFinite(dollars) && dollars >= MIN_USDC && dollars <= MAX_USDC && Math.abs(dollars * 100 - Math.round(dollars * 100)) < 1e-6
  let milliEth = 1
  let price = 0n
  let priceFailed = false
  let busy = false
  let pollTimer: ReturnType<typeof setInterval> | null = null
  let currentOrder: Order | null = null

  const box = el('div', '', 'topup')
  const tabs = el('div', '', 'tp-chains')
  tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Payment network')
  const tBase = chainCard('base', 'Base', 'Mainnet · USDC or ETH')
  const tUsdc = coinChip('USDC', 'Native on Base', true)
  const tEth = coinChip('ETH', 'Native on Base')
  const tNear = chainCard('near', 'NEAR', NEAR_TOPUP_NET === 'testnet' ? 'Testnet · NEAR' : 'Mainnet · NEAR', NEAR_TOPUP_NET === 'testnet' ? 'test' : '')
  // During the NEAR hackathon judging (results by 18 Nov) the top-up is NEAR only; USDC and ETH on Base come back
  // on their own on 19 Nov 00:00 UTC. If NEAR top-ups are not switched on, Base stays, so there is always a top-up.
  const baseHidden = nearTopupOn() && Date.now() < Date.parse('2026-11-19T00:00:00Z')
  if (!baseHidden) tabs.append(tBase)
  if (NEAR_ENABLED && nearTopupOn()) tabs.append(tNear)
  // Optional rails: hidden unless switched on at build time (VITE_TOPUP_RAILS) or by a tester flag.
  const tSol = chainCard('solana', 'Solana', 'USDC or SOL')
  const tAny = chainCard('any', 'Other chains', 'Supported assets · NEAR Intents')
  if (railOn('solana')) tabs.append(tSol)
  if (NEAR_ENABLED && railOn('intents')) tabs.append(tAny)
  // One chain only (today's default): no picker to confuse anyone, the steps start at "Pick a coin".
  const chainStep = step('Payment network', 'Pick the network your wallet is on.')
  chainStep.classList.add('tp-chains-step')
  const oneChain = tabs.children.length < 2
  chainStep.hidden = tabs.hidden = oneChain
  const coinRow = el('div', '', 'tp-coins')
  coinRow.append(tUsdc, tEth)
  const amountNote = el('p', '', 'tp-amount-note')
  const amtLabel = step('Amount to pay')
  const presets = el('div', '', 'topup-presets')
  const table = el('dl', '', 'topup-break')
  const pay = el('button', 'Pay with wallet', 'topup-go') as HTMLButtonElement
  pay.type = 'button'
  // Built-in Privy wallet (Google / X / email players): pays the same treasury, same detection.
  const payGame = el('button', 'Pay from my game wallet', 'topup-go') as HTMLButtonElement
  payGame.type = 'button'
  const custom = el('input', '', 'topup-custom') as HTMLInputElement
  custom.type = 'number'; custom.inputMode = 'decimal'; custom.min = String(MIN_USDC); custom.max = String(MAX_USDC); custom.step = '0.01'; custom.value = '5'
  custom.setAttribute('aria-label', 'Custom USDC amount')
  custom.placeholder = 'Other amount'
  const customWrap = el('label', '', 'tp-money')
  customWrap.append(el('span', 'Custom'), custom, el('span', 'USDC'))
  const status = el('p', '', 'topup-status')
  status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite')
  watchStatus(status)
  // An HTTP error or unknown reply is not proof that the Base operator can settle a payment.
  const availability = el('p', '', 'topup-status tp-availability')
  availability.setAttribute('role', 'status')
  watchStatus(availability)
  let operator: 'checking' | 'on' | 'off' = 'checking'
  const check = async () => {
    operator = 'checking'; paint()
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 5000)
    try {
      const r = await fetch('/api/topup-confirm?operator=1', { cache: 'no-store', signal: ctrl.signal })
      const info = r.ok ? (await r.json()) as { configured?: boolean } : null
      operator = info?.configured === true ? 'on' : 'off'
    } catch { operator = 'off' }
    finally { clearTimeout(timer); paint() }
  }
  const retry = el('button', 'Check again', 'ghost tp-retry'); retry.type = 'button'
  retry.onclick = () => { if (operator === 'off') void check() }
  const fine = el('p', 'Only approve payments through this screen. Confirm Base in your wallet. There is no deposit address or transaction hash to copy.', 'cc-muted')
  const baseBox = el('div', '', 'topup-base tp-base-quote')
  const availabilityRow = el('div', '', 'tp-availability-row'); availabilityRow.append(availability, retry)
  const input = el('div', '', 'tp-input')
  input.append(step('Payment asset'), coinRow, amtLabel, presets, customWrap, amountNote)
  const receipt = el('div', '', 'tp-receipt')
  const quoteInfo = hint('')
  receipt.append(step('Review top-up'), table, quoteInfo, pay, payGame, status, howItWorks(fine))
  baseBox.append(paymentNetwork('base', 'Base Mainnet', 'Real crypto payment · in-game credit only'), availabilityRow, input, receipt)
  box.append(chainStep, tabs, baseBox)
  root.append(box)
  // NEAR mainnet panel: built only when the NEAR receiver is configured at build time.
  const nearPanel = NEAR_ENABLED && nearTopupOn() ? renderNearTopup(box, () => onCredited(), opts) : null
  nearPanel?.show(false)
  const solPanel = railOn('solana') ? renderRailTopup(box, 'solana', () => onCredited(), opts) : null
  const anyPanel = NEAR_ENABLED && railOn('intents') ? renderRailTopup(box, 'intents', () => onCredited(), opts) : null

  const stopPoll = () => { if (pollTimer) { clearInterval(pollTimer); pollTimer = null } }

  const paintPresets = () => {
    presets.replaceChildren()
    const list = asset === 'USDC' ? [5, 10, 25, 50, 100] : [1, 5, 10]
    for (const n of list) {
      const b = el('button', '', '') as HTMLButtonElement
      b.type = 'button'
      b.textContent = asset === 'USDC' ? `$${n}` : `${(n / 1000).toFixed(3).replace(/0+$/, '').replace(/\.$/, '')} ETH`
      const selected = asset === 'USDC' ? dollars === n : milliEth === n
      b.className = selected ? 'on' : ''
      b.setAttribute('aria-pressed', String(selected))
      b.disabled = busy
      b.onclick = () => { if (asset === 'USDC') { dollars = n; custom.value = String(n) } else milliEth = n; paint() }
      presets.append(b)
    }
  }

  const paint = () => {
    const onBase = asset === 'USDC' || asset === 'ETH'
    tBase.classList.toggle('on', onBase)
    tUsdc.classList.toggle('on', asset === 'USDC')
    tEth.classList.toggle('on', asset === 'ETH')
    for (const [b, on] of [[tBase, onBase], [tNear, asset === 'NEAR'], [tSol, asset === 'SOLANA'], [tAny, asset === 'ANY'], [tUsdc, asset === 'USDC'], [tEth, asset === 'ETH']] as const) b.setAttribute('aria-pressed', String(on))
    tNear.classList.toggle('on', asset === 'NEAR')
    tSol.classList.toggle('on', asset === 'SOLANA')
    tAny.classList.toggle('on', asset === 'ANY')
    baseBox.hidden = asset === 'NEAR' || asset === 'SOLANA' || asset === 'ANY'
    nearPanel?.show(asset === 'NEAR')
    solPanel?.show(asset === 'SOLANA')
    anyPanel?.show(asset === 'ANY')
    if (asset === 'NEAR' || asset === 'SOLANA' || asset === 'ANY') return
    paintPresets()
    table.replaceChildren()
    const ex = asset === 'USDC' ? (usdcOk() ? BigInt(Math.round(dollars * 100)) * 10_000n : 0n) : price ? ethToUsdMicro(BigInt(milliEth) * 10n ** 15n, price) : 0n
    const isUsdc = asset === 'USDC'
    amountNote.textContent = isUsdc ? `Minimum ${MIN_USDC} USDC · Maximum ${MAX_USDC.toLocaleString('en-US')} USDC` : 'Minimum preset: 0.001 ETH'
    quoteInfo.textContent = isUsdc
      ? 'Play credits have no cash value and cannot be withdrawn. Your wallet shows any network fee separately.'
      : 'Estimated credit uses the current ETH/USD price. Final credit uses the price at confirmation. No withdrawals.'
    if (ex) {
      showTopupQuote(table, isUsdc ? `${dollars.toFixed(2)} USDC` : `${(milliEth / 1000).toFixed(3)} ETH (≈ ${usd(ex)} USD)`, ex, !isUsdc)
    } else if (asset === 'ETH') {
      table.append(el('dt', 'ETH price'), el('dd', priceFailed ? 'Unavailable' : 'Loading…'))
    } else {
      table.append(el('dt', `Enter ${MIN_USDC} to ${MAX_USDC} USDC`), el('dd', ''))
    }
    custom.hidden = customWrap.hidden = !isUsdc
    custom.disabled = tUsdc.disabled = tEth.disabled = busy
    availability.textContent = opts.demo ? 'Preview only. Payments are off.' : operator === 'checking' ? 'Checking Base top-up availability…' : operator === 'off' ? 'Base top-ups unavailable right now. Do not send funds.' : ''
    availabilityRow.hidden = !opts.demo && operator === 'on'
    retry.hidden = !!opts.demo || operator !== 'off'
    payGame.hidden = !isUsdc || !gameWalletAddress()
    payGame.disabled = busy || operator !== 'on' || !!opts.demo || !usdcOk()
    pay.disabled = busy || operator !== 'on' || !!opts.demo || (isUsdc ? !usdcOk() : !price)
    pay.textContent = busy ? 'Working…' : currentOrder?.status === 'waiting' ? `Waiting for ${currentOrder.amountLabel}…` : 'Pay with wallet'
  }

  const onCredit = (hash: string, credit: number, a: string) => {
    applyTopup(hash, credit, a)
    onCredited()
    status.textContent = `Credited $${credit.toFixed(2)} in-game.`
    currentOrder = null
    stopPoll()
    paint()
  }

  const tick = async (orderId: string) => {
    try {
      const r = await api('/api/topup-confirm', { method: 'POST', body: JSON.stringify({ op: 'scan', orderId }) })
      const j = (await r.json().catch(() => ({}))) as Order & { creditUsd?: number; asset?: string; txHash?: string }
      if (j.ok && j.creditUsd && (j.txHash || currentOrder?.txHash)) {
        onCredit((j.txHash || currentOrder?.txHash)!, j.creditUsd, j.asset ?? asset)
        return
      }
      if (r.status === 410) {
        status.textContent = j.error || 'Order expired. Start again.'
        currentOrder = null
        stopPoll()
        busy = false
        paint()
        return
      }
      if (j.waiting || j.status === 'waiting') status.textContent = 'Waiting for payment…'
      else if (j.detected || j.status === 'detected') status.textContent = 'Payment detected… confirming on Base…'
      else if (j.error && r.status >= 400 && r.status !== 409) status.textContent = `Not credited: ${j.error}`
      else {
        const g = await api(`/api/topup-confirm?order=${orderId}`)
        const o = (await g.json().catch(() => ({}))) as Order
        if (o.status === 'credited' && o.creditUsd && o.txHash) onCredit(o.txHash, o.creditUsd, o.asset)
        else if (o.status === 'waiting') status.textContent = 'Waiting for payment…'
        else if (o.status === 'detected') status.textContent = 'Payment detected… confirming on Base…'
      }
    } catch {
      status.textContent = 'Network hiccup; still watching for your payment…'
    }
  }

  const pollOrder = (orderId: string) => {
    stopPoll()
    pollTimer = setInterval(() => { void tick(orderId) }, 3000)
    void tick(orderId)
  }

  const payNow = async (source: 'external' | 'game' = 'external') => {
    if (busy || operator !== 'on' || opts.demo || (asset !== 'USDC' && (asset !== 'ETH' || !price))) return
    if (asset === 'USDC' && !usdcOk()) { status.textContent = `Enter between ${MIN_USDC} and ${MAX_USDC} USDC (up to 2 decimals).`; return }
    if (source === 'game' && asset !== 'USDC') return
    busy = true
    paint()
    status.textContent = 'Creating your top-up…'
    try {
      const from = source === 'game' ? gameWalletAddress().toLowerCase() : await connectWallet()
      if (!isAddr(from)) throw new Error('No game wallet yet. Sign in with Google, X or email to create it.')
      if (source === 'game') await checkGameWalletUsdc(BASE_USDC, BigInt(Math.round(dollars * 100)) * 10_000n)
      const body = asset === 'USDC'
        ? { op: 'create', asset: 'USDC', dollars, from }
        : { op: 'create', asset: 'ETH', milliEth, from }
      let cr = await api('/api/topup-confirm', { method: 'POST', body: JSON.stringify(body) })
      let order = (await cr.json().catch(() => ({}))) as Order & { error?: string; needSignature?: boolean; message?: string; issued?: number }
      // A browser wallet that is not linked to this account confirms once that it is the player's own (a signature,
      // no transaction, no gas); the order is then opened for this wallet.
      if (cr.status === 403 && order.needSignature && order.message && source !== 'game') {
        status.textContent = 'Confirm in your wallet that it is yours (no fee)…'
        const hex = '0x' + Array.from(new TextEncoder().encode(order.message), (b) => b.toString(16).padStart(2, '0')).join('')
        const sig = (await provider()!.request({ method: 'personal_sign', params: [hex, from] })) as string
        cr = await api('/api/topup-confirm', { method: 'POST', body: JSON.stringify({ ...body, sig, issued: order.issued }) })
        order = (await cr.json().catch(() => ({}))) as typeof order
      }
      if (!cr.ok || !order.orderId) throw new Error(order.error || `Could not start top-up (${cr.status})`)
      currentOrder = order
      status.textContent = source === 'game' ? `Sending ${order.amountLabel} from your game wallet…` : `Approve ${order.amountLabel} in your wallet…`
      paint()
      const amount = BigInt(order.amountRaw)
      let hash: string
      if (source === 'game') {
        const sent = await payUsdcFromGameWallet(BASE_USDC, GRIND_TREASURY_VAULT, amount)
        if (!sent.hash) {
          // Sponsored send still settling: the order scan finds the USDC transfer from this wallet.
          status.textContent = 'Payment sent (gas covered)… confirming on Base…'
          pollOrder(order.orderId)
          return
        }
        hash = sent.hash
      } else if (asset === 'USDC') {
        const p = provider()!
        const tx = { from, to: BASE_USDC, data: '0xa9059cbb' + pad(GRIND_TREASURY_VAULT) + amount.toString(16).padStart(64, '0') }
        hash = (await p.request({ method: 'eth_sendTransaction', params: [tx] })) as string
      } else {
        const p = provider()!
        const tx = { from, to: GRIND_TREASURY_VAULT, value: '0x' + amount.toString(16) }
        hash = (await p.request({ method: 'eth_sendTransaction', params: [tx] })) as string
      }
      if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) throw new Error('Wallet did not return a transaction')
      status.textContent = 'Payment sent… confirming on Base…'
      currentOrder = { ...order, txHash: hash.toLowerCase(), status: 'detected' }
      for (let i = 0; i < 12; i += 1) {
        const r = await api('/api/topup-confirm', { method: 'POST', body: JSON.stringify({ op: 'confirm', hash, from, orderId: order.orderId }) })
        const j = (await r.json().catch(() => ({}))) as { ok?: boolean; creditUsd?: number; asset?: string; error?: string }
        if (j.ok && j.creditUsd) { onCredit(hash.toLowerCase(), j.creditUsd, j.asset ?? asset); busy = false; paint(); return }
        if (r.status !== 409 && r.status !== 502) {
          status.textContent = j.error ? `Checking: ${j.error}` : 'Waiting for Base to confirm…'
          break
        }
        status.textContent = 'Waiting for Base to confirm…'
        await new Promise((ok) => setTimeout(ok, 3000))
      }
      status.textContent = 'Waiting for payment…'
      pollOrder(order.orderId)
    } catch (e) {
      status.textContent = (e as Error).message || 'Top-up cancelled'
      // Game wallet sent nothing (no USDC, no gas, or an error before sending): don't keep watching.
      if (e instanceof WalletNotSent) currentOrder = null
      else if (currentOrder?.orderId) pollOrder(currentOrder.orderId)
    } finally {
      busy = false
      paint()
    }
  }

  tBase.onclick = () => { if (!busy && asset !== 'USDC' && asset !== 'ETH') { asset = 'USDC'; paint() } }
  tUsdc.onclick = () => { if (!busy) { asset = 'USDC'; paint() } }
  tEth.onclick = () => { if (!busy) { asset = 'ETH'; paint() } }
  tNear.onclick = () => { if (!busy) { asset = 'NEAR'; paint() } }
  tSol.onclick = () => { if (!busy) { asset = 'SOLANA'; paint() } }
  tAny.onclick = () => { if (!busy) { asset = 'ANY'; paint() } }
  pay.onclick = () => { if (!opts.demo) void payNow('external') }
  payGame.onclick = () => { if (!opts.demo) void payNow('game') }
  custom.oninput = () => { const v = Number(custom.value); dollars = Number.isFinite(v) ? v : 0; paint() }
  if (GAS_SPONSOR) fine.textContent += ' Game wallet gas is covered by Grind District while the monthly allowance lasts.'
  ethPrice().then((p) => { price = p; priceFailed = p <= 0n; paint() }).catch(() => { priceFailed = true; paint() })
  paint()
  if (!opts.demo && !baseHidden) void check()
  // Players who signed in with a NEAR wallet start on the NEAR tab (only when NEAR top-ups are switched on), and
  // everyone does while Base is hidden.
  try { if (nearPanel && (baseHidden || localStorage.getItem('gd.near.account'))) { asset = 'NEAR'; paint() } } catch { /* private mode */ }
  const obs = new MutationObserver(() => { if (!root.contains(box)) { stopPoll(); obs.disconnect() } })
  obs.observe(root, { childList: true, subtree: true })
}
