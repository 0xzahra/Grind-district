import { beginStandalonePractice, finishStandalonePractice } from './track.ts'
import { marketCatalogButton, marketPriceText } from './marketCatalog.ts'
// Grind District DeFi Practice Lab: Liquidity and Impermanent Loss, Staking, and
// Aave-style Lending and Borrowing with a live Health Factor.
// Practice only · Play money. No mentor pop-ups, no tutorial walls.

import { livePrice } from './livePrices.ts'
import './defiLab.css'
import { bindTradingTheme } from './tradingTheme.ts'

export type DefiTab = 'liquidity' | 'staking' | 'lending'

const INITIAL_USD = 10_000

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag)
  if (cls) n.className = cls
  if (text) n.textContent = text
  return n
}
const btn = (text: string, cls = '') => {
  const b = el('button', text, cls)
  b.type = 'button'
  return b
}
const usd = (v: number) => (v < 0 ? '-$' : '$') + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const num = (v: number, d = 4) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
const pct = (v: number, d = 2) => (v > 0 ? '+' : '') + v.toFixed(d) + '%'
const price = (id: string, anchor: number) => {
  const p = livePrice(id)
  return p && p > 0 ? p : anchor
}

// ---------------------------------------------------------------- Liquidity
type PoolId = string
type Tranche = { usd: number; price: number }
type PoolPos = { tranches: Tranche[]; fees: number }
type PoolDef = { id: PoolId; base: string; cgId?: string; anchor: number; feeRate: number }

const POOLS: PoolDef[] = [
  { id: 'ETH/USDC', base: 'ETH', anchor: 3180, feeRate: 0.003 },
  { id: 'SOL/USDC', base: 'SOL', anchor: 192, feeRate: 0.0025 },
]

/** Constant-product impermanent loss for price ratio k: 2*sqrt(k)/(1+k) - 1. Always <= 0. */
export function impermanentLoss(k: number): number {
  if (!(k > 0)) return -1
  return (2 * Math.sqrt(k)) / (1 + k) - 1
}

// ---------------------------------------------------------------- Staking
type VaultId = string
type VaultDef = { id: VaultId; name: string; asset: string; rate: number; rateKind: 'APR' | 'APY'; lock: 'Locked 7 days' | 'Flexible'; anchor: number }
const VAULTS: VaultDef[] = [
  { id: 'eth', name: 'ETH Staking', asset: 'ETH', rate: 0.034, rateKind: 'APR', lock: 'Locked 7 days', anchor: 3180 },
  { id: 'sol', name: 'SOL Liquid Stake', asset: 'SOL', rate: 0.068, rateKind: 'APY', lock: 'Flexible', anchor: 192 },
  { id: 'usdc', name: 'USDC Yield Vault', asset: 'USDC', rate: 0.052, rateKind: 'APY', lock: 'Flexible', anchor: 1 },
]
type VaultPos = { staked: number; rewards: number; days: number; earned: number }

// ---------------------------------------------------------------- Lending
type CollId = string
type CollDef = { id: CollId; name?:string; anchor: number; ltv: number; liqThreshold: number }
const COLLS: CollDef[] = [
  { id: 'ETH', anchor: 3180, ltv: 0.8, liqThreshold: 0.825 },
  { id: 'WBTC', anchor: 88400, ltv: 0.73, liqThreshold: 0.78 },
]

// Session-level play state so closing and reopening the desk keeps positions.
const state = {
  cash: INITIAL_USD,
  tab: 'liquidity' as DefiTab,
  pool: 'ETH/USDC' as PoolId,
  poolPos: { 'ETH/USDC': { tranches: [], fees: 0 }, 'SOL/USDC': { tranches: [], fees: 0 } } as Record<PoolId, PoolPos>,
  poolMove: { 'ETH/USDC': 0, 'SOL/USDC': 0 } as Record<PoolId, number>,
  vault: 'eth' as VaultId,
  vaultPos: { eth: { staked: 0, rewards: 0, days: 0, earned: 0 }, sol: { staked: 0, rewards: 0, days: 0, earned: 0 }, usdc: { staked: 0, rewards: 0, days: 0, earned: 0 } } as Record<VaultId, VaultPos>,
  coll: 'ETH' as CollId,
  supplied: { ETH: 0, WBTC: 0 } as Record<CollId, number>,
  debt: 0,
  shock: 0,
  liquidated: false,
}

function resetAll() {
  state.cash = INITIAL_USD
  for (const p of POOLS) { state.poolPos[p.id] = { tranches: [], fees: 0 }; state.poolMove[p.id] = 0 }
  for (const v of VAULTS) state.vaultPos[v.id] = { staked: 0, rewards: 0, days: 0, earned: 0 }
  state.supplied = Object.fromEntries(COLLS.map(c=>[c.id,0]))
  state.debt = 0
  state.shock = 0
  state.liquidated = false
}

function poolStats(id: PoolId) {
  const pos = state.poolPos[id]
  const k = 1 + state.poolMove[id] / 100
  let deposited = 0, hold = 0, lp = 0
  for (const t of pos.tranches) {
    deposited += t.usd
    hold += (t.usd / 2) * (1 + k)
    lp += t.usd * Math.sqrt(k)
  }
  const ilUsd = lp - hold
  const ilPct = hold > 0 ? (lp / hold - 1) * 100 : impermanentLoss(k) * 100
  return { deposited, hold, lp, fees: pos.fees, ilUsd, ilPct, k, active: pos.tranches.length > 0 }
}

function collPrice(id: CollId) {
  const def = COLLS.find(c => c.id === id)!
  return (def.name?def.anchor:price(id === 'WBTC' ? 'BTC' : 'ETH', def.anchor)) * (1 + state.shock / 100)
}

function lendStats() {
  let collValue = 0, liqWeighted = 0, maxBorrowTotal = 0
  for (const c of COLLS) {
    const v = state.supplied[c.id] * collPrice(c.id)
    collValue += v
    liqWeighted += v * c.liqThreshold
    maxBorrowTotal += v * c.ltv
  }
  const hf = state.debt > 0 ? liqWeighted / state.debt : Infinity
  const liqThreshold = collValue > 0 ? liqWeighted / collValue : COLLS.find(c => c.id === state.coll)!.liqThreshold
  const maxBorrowable = Math.max(0, maxBorrowTotal - state.debt)
  // Largest uniform collateral price drop before HF reaches 1.
  const dropToLiq = state.debt > 0 && liqWeighted > 0 ? Math.max(0, 1 - state.debt / liqWeighted) * 100 : null
  return { collValue, hf, liqThreshold, maxBorrowable, liqWeighted, dropToLiq }
}

export function openDefiLab(initialTab: DefiTab = 'liquidity', onClose?: () => void): void {
  document.querySelector('dialog.gd-defi-lab')?.remove()
  state.tab = initialTab

  const dlg = el('dialog', '', 'gd-defi-lab')
  dlg.setAttribute('aria-label', 'DeFi Practice Lab')

  // Header
  const head = el('div', '', 'df-head')
  const headLeft = el('div', '', 'df-head-left')
  headLeft.append(el('span', 'DeFi Lab', 'df-title'))
  const tabs = el('div', '', 'df-tabs')
  tabs.setAttribute('role', 'tablist')
  tabs.setAttribute('aria-label', 'DeFi practice tab')
  const tabDefs: [DefiTab, string][] = [['liquidity', 'Liquidity'], ['staking', 'Staking'], ['lending', 'Lending']]
  const tabBtns = tabDefs.map(([id, label]) => {
    const b = btn(label, 'df-tab')
    b.setAttribute('role', 'tab')
    b.dataset.tab = id
    b.onclick = () => { state.tab = id; render() }
    tabs.append(b)
    return b
  })
  headLeft.append(tabs, el('span', 'Practice only · Play money', 'df-practice-badge'))

  const headRight = el('div', '', 'df-head-right')
  const themeCtrl = bindTradingTheme(dlg)
  const balPill = el('div', '', 'df-bal-pill')
  const resetBtn = btn('Reset', 'df-reset-btn')
  resetBtn.title = 'Reset play balance to $10,000'
  const closeBtn = btn('×', 'df-close-btn')
  closeBtn.setAttribute('aria-label', 'Close DeFi lab')
  headRight.append(themeCtrl.toggle, balPill, resetBtn, closeBtn)
  head.append(headLeft, headRight)

  const scroll = el('div', '', 'df-scroll')
  const body = el('div', '', 'df-body')
  scroll.append(body)
  const feedback = el('div', '', 'df-feedback')
  feedback.setAttribute('aria-live', 'polite')
  dlg.append(head, scroll, feedback)

  const setFeedback = (text: string, kind: 'ok' | 'warn' | 'bad' = 'ok') => {
    feedback.textContent = text
    feedback.className = 'df-feedback ' + kind
    feedback.hidden = !text
  }
  feedback.hidden = true

  // ------------------------------------------------------------ helpers
  const card = (title: string, right?: HTMLElement) => {
    const c = el('section', '', 'df-card')
    const h = el('div', '', 'df-card-head')
    h.append(el('h3', title, 'df-card-title'))
    if (right) h.append(right)
    c.append(h)
    return c
  }
  const field = (label: string, unit: string, value: string, aria: string) => {
    const f = el('div', '', 'df-field')
    const l = el('label', label)
    const wrap = el('div', '', 'df-input-wrap')
    const input = document.createElement('input')
    input.type = 'number'
    input.step = 'any'
    input.min = '0'
    input.placeholder = '0.00'
    input.value = value
    input.setAttribute('aria-label', aria)
    wrap.append(input, el('span', unit, 'df-unit'))
    f.append(l, wrap)
    return { f, input }
  }
  const chips = (items: { label: string; on: boolean; onClick: () => void; sub?: string }[], cls = '') => {
    const row = el('div', '', 'df-chips ' + cls)
    for (const it of items) {
      const b = btn('', 'df-chip' + (it.on ? ' on' : ''))
      b.setAttribute('aria-pressed', String(it.on))
      b.append(el('span', it.label))
      if (it.sub) b.append(el('small', it.sub))
      b.onclick = it.onClick
      row.append(b)
    }
    return row
  }
  const stat = (label: string, value: string, cls = '') => {
    const s = el('div', '', 'df-stat')
    s.append(el('span', label), el('b', value, cls))
    return s
  }
  const readAmount = (input: HTMLInputElement) => {
    const v = Number(input.value)
    return Number.isFinite(v) && v > 0 ? v : 0
  }

  // Remember input text across re-renders.
  const inputs = { lpAdd: '1000', stake: '500', supply: '1', borrow: '500' }

  // ------------------------------------------------------------ Liquidity tab
  function renderLiquidity() {
    const pool = POOLS.find(p => p.id === state.pool)!
    const s = poolStats(pool.id)
    const basePrice = pool.cgId?pool.anchor:price(pool.base, pool.anchor)
    const simPrice = basePrice * s.k

    const left = el('div', '', 'df-col')
    const posTag = el('span', s.active ? 'In pool' : 'Not in pool', 'df-tag' + (s.active ? ' on' : ''))
    const c1 = card('LP Pool', posTag)
    c1.append(chips(POOLS.filter(p => p.base !== 'SOL' && !/solana/i.test(p.id)).map(p => ({ // SOL pool hidden: Base only
      label: p.cgId?p.base+'/USDC · '+p.cgId:p.id,
      sub: (p.feeRate * 100).toFixed(2) + '% fee',
      on: p.id === pool.id,
      onClick: () => { state.pool = p.id; render() },
    }))))
    c1.append(marketCatalogButton('Choose any listed token',(asset,quote)=>{
      const id='cg:'+asset.id
      if(!POOLS.some(x=>x.id===id)){POOLS.push({id,base:asset.sym,cgId:asset.id,anchor:quote.usd,feeRate:.003});state.poolPos[id]={tranches:[],fees:0};state.poolMove[id]=0}
      state.pool=id;render()
    }),el('p','Catalog pools are hypothetical, not actual pools or available liquidity. Fees and price shocks are simulated.'))
    const priceRow = el('div', '', 'df-price-row')
    priceRow.append(el('span', pool.base + ' price'), el('b', '$'+marketPriceText(simPrice)), el('small', s.k === 1 ? 'start price' : pct(state.poolMove[pool.id], 0) + ' from start'))
    c1.append(priceRow)

    const add = field('Deposit amount', 'USD', inputs.lpAdd, 'Liquidity deposit amount in play USD')
    add.input.oninput = () => { inputs.lpAdd = add.input.value }
    c1.append(add.f)
    const pctRow = el('div', '', 'df-pct-row')
    for (const p of [25, 50, 100]) {
      const b = btn(p + '%', 'df-pct-btn')
      b.onclick = () => { inputs.lpAdd = (state.cash * p / 100).toFixed(2); render() }
      pctRow.append(b)
    }
    c1.append(pctRow)
    const addBtn = btn('Add liquidity', 'df-primary')
    addBtn.onclick = () => {
      const amt = readAmount(add.input)
      if (amt <= 0) return setFeedback('Enter a deposit amount first.', 'warn')
      if (amt > state.cash + 1e-9) return setFeedback('Not enough play balance. You have ' + usd(state.cash) + '.', 'warn')
      state.cash -= amt
      state.poolPos[pool.id].tranches.push({ usd: amt, price: simPrice })
      finishStandalonePractice('defi')
      setFeedback('Added ' + usd(amt) + ' to ' + pool.id + ': ' + num(amt / 2 / simPrice) + ' ' + pool.base + ' plus ' + usd(amt / 2) + ' USDC.')
      render()
    }
    c1.append(addBtn)

    const remLabel = el('div', 'Remove liquidity', 'df-sublabel')
    const remRow = el('div', '', 'df-btn-row')
    for (const p of [25, 50, 100]) {
      const b = btn(p + '%', 'df-secondary')
      b.disabled = !s.active
      b.onclick = () => {
        const frac = p / 100
        const pos = state.poolPos[pool.id]
        const back = (s.lp + s.fees) * frac
        pos.tranches = frac >= 1 ? [] : pos.tranches.map(t => ({ ...t, usd: t.usd * (1 - frac) }))
        pos.fees *= 1 - frac
        state.cash += back
        setFeedback('Removed ' + p + '% and got back ' + usd(back) + ' including ' + usd(s.fees * frac) + ' in fees.')
        render()
      }
      remRow.append(b)
    }
    c1.append(remLabel, remRow)

    const mine = el('div', '', 'df-stats')
    mine.append(
      stat('Your deposit', usd(s.deposited)),
      stat('Pool share value', usd(s.lp + s.fees), 'hi'),
      stat(pool.base + ' in LP', s.active ? num((s.lp / 2) / simPrice) : '0'),
      stat('USDC in LP', s.active ? usd(s.lp / 2) : '$0.00'),
    )
    c1.append(mine)
    left.append(c1)

    // Simulator card
    const right = el('div', '', 'df-col')
    const moveTag = el('span', pct(state.poolMove[pool.id], 0), 'df-tag df-move-tag' + (state.poolMove[pool.id] > 0 ? ' up' : state.poolMove[pool.id] < 0 ? ' dn' : ''))
    const c2 = card('Price-move simulator', moveTag)
    const slider = document.createElement('input')
    slider.type = 'range'
    slider.min = '-50'
    slider.max = '200'
    slider.step = '1'
    slider.value = String(state.poolMove[pool.id])
    slider.className = 'df-slider'
    slider.setAttribute('aria-label', 'Simulated price move percent')
    slider.oninput = () => {
      const prev = state.poolMove[pool.id]
      const next = Number(slider.value)
      accrueLpFees(pool, prev, next)
      state.poolMove[pool.id] = next
      render()
    }
    const scale = el('div', '', 'df-scale')
    scale.append(el('span', '-50%'), el('span', '0%'), el('span', '+100%'), el('span', '+200%'))
    c2.append(slider, scale)
    const quick = el('div', '', 'df-btn-row')
    for (const m of [-50, -25, 0, 50, 100, 200]) {
      const b = btn(m === 0 ? 'Reset' : pct(m, 0), 'df-mini' + (state.poolMove[pool.id] === m ? ' on' : ''))
      b.onclick = () => {
        accrueLpFees(pool, state.poolMove[pool.id], m)
        state.poolMove[pool.id] = m
        render()
      }
      quick.append(b)
    }
    c2.append(quick)

    // Before vs After
    const previewBase = s.active ? s.deposited : readAmount(add.input) || 1000
    const k = s.k
    const beforeLp = previewBase
    const afterHold = (previewBase / 2) * (1 + k)
    const afterLp = previewBase * Math.sqrt(k)
    const afterFees = s.active ? s.fees : previewBase * pool.feeRate * (Math.abs(state.poolMove[pool.id]) / 10)
    const ilUsd = afterLp - afterHold
    const ilPct = impermanentLoss(k) * 100

    const table = el('table', '', 'df-compare')
    const thead = el('thead')
    const hr = el('tr')
    hr.append(el('th', s.active ? 'Your position' : 'Preview on ' + usd(previewBase)), el('th', 'Before'), el('th', 'After ' + pct(state.poolMove[pool.id], 0)))
    thead.append(hr)
    table.append(thead)
    const tbody = el('tbody')
    const rowOf = (label: string, before: string, after: string, cls = '') => {
      const tr = el('tr', '', cls)
      tr.append(el('td', label), el('td', before), el('td', after))
      tbody.append(tr)
    }
    rowOf(pool.base + ' price', usd(basePrice), usd(simPrice))
    rowOf('LP position value', usd(beforeLp), usd(afterLp))
    rowOf('Holding value', usd(beforeLp), usd(afterHold))
    rowOf('Fees earned', '$0.00', usd(afterFees), 'fees')
    rowOf('Impermanent loss', '$0.00 (0.00%)', usd(ilUsd) + ' (' + ilPct.toFixed(2) + '%)', 'il')
    table.append(tbody)
    c2.append(table)

    const ilBox = el('div', '', 'df-il-box')
    const ilMain = el('div', '', 'df-il-main')
    ilMain.append(el('span', 'Impermanent loss'), el('b', ilPct.toFixed(2) + '%', ilPct < -0.001 ? 'dn' : ''))
    ilBox.append(ilMain, el('small', 'Formula: 2 x sqrt(k) / (1 + k) - 1, with k = ' + k.toFixed(2)))
    const net = afterLp + afterFees - afterHold
    ilBox.append(el('div', 'LP vs holding after fees: ' + usd(net), 'df-net ' + (net >= 0 ? 'up' : 'dn')))
    c2.append(ilBox)
    right.append(c2)
    body.append(left, right)
  }

  function accrueLpFees(pool: PoolDef, from: number, to: number) {
    const pos = state.poolPos[pool.id]
    if (!pos.tranches.length) return
    const deposited = pos.tranches.reduce((a, t) => a + t.usd, 0)
    pos.fees += deposited * pool.feeRate * (Math.abs(to - from) / 10)
  }

  // ------------------------------------------------------------ Staking tab
  function renderStaking() {
    const v = VAULTS.find(x => x.id === state.vault)!
    const pos = state.vaultPos[v.id]
    const assetPrice = v.id.startsWith('cg:')?v.anchor:v.asset === 'USDC' ? 1 : price(v.asset, v.anchor)

    const left = el('div', '', 'df-col')
    const c1 = card('Staking vaults')
    const list = el('div', '', 'df-vault-list')
    for (const x of VAULTS.filter(x => x.asset !== 'SOL')) { // SOL staking hidden: Base only
      const b = btn('', 'df-vault' + (x.id === v.id ? ' on' : ''))
      b.setAttribute('aria-pressed', String(x.id === v.id))
      const top = el('div', '', 'df-vault-top')
      top.append(el('b', x.name), el('span', (x.rate * 100).toFixed(1) + '% ' + x.rateKind, 'df-rate'))
      const bottom = el('div', '', 'df-vault-bottom')
      bottom.append(el('small', x.lock, 'df-lock' + (x.lock === 'Flexible' ? ' flex' : '')))
      const vp = state.vaultPos[x.id]
      if (vp.staked > 0) bottom.append(el('small', 'Staked ' + usd(vp.staked), 'df-staked'))
      b.append(top, bottom)
      b.onclick = () => { state.vault = x.id; render() }
      list.append(b)
    }
    c1.append(list)

    const amt = field('Amount to stake', 'USD', inputs.stake, 'Amount to stake in play USD')
    amt.input.oninput = () => { inputs.stake = amt.input.value }
    c1.append(amt.f)
    const pctRow = el('div', '', 'df-pct-row')
    for (const p of [25, 50, 100]) {
      const b = btn(p + '%', 'df-pct-btn')
      b.onclick = () => { inputs.stake = (state.cash * p / 100).toFixed(2); render() }
      pctRow.append(b)
    }
    c1.append(pctRow)
    const actions = el('div', '', 'df-btn-row')
    const stakeBtn = btn('Stake', 'df-primary')
    stakeBtn.onclick = () => {
      const a = readAmount(amt.input)
      if (a <= 0) return setFeedback('Enter an amount to stake first.', 'warn')
      if (a > state.cash + 1e-9) return setFeedback('Not enough play balance. You have ' + usd(state.cash) + '.', 'warn')
      state.cash -= a
      pos.staked += a
      finishStandalonePractice('defi')
      setFeedback('Staked ' + usd(a) + ' in ' + v.name + ' (' + num(a / assetPrice, v.asset === 'USDC' ? 2 : 4) + ' ' + v.asset + ').')
      render()
    }
    const unstakeBtn = btn('Unstake all', 'df-secondary')
    unstakeBtn.disabled = pos.staked <= 0
    unstakeBtn.onclick = () => {
      const back = pos.staked + pos.rewards
      state.cash += back
      setFeedback('Unstaked ' + usd(back) + ' from ' + v.name + ' including ' + usd(pos.rewards) + ' in rewards.')
      pos.staked = 0
      pos.rewards = 0
      render()
    }
    actions.append(stakeBtn, unstakeBtn)
    c1.append(actions)
    left.append(c1)

    const right = el('div', '', 'df-col')
    const dayTag = el('span', 'Day ' + pos.days, 'df-tag')
    const c2 = card(v.name + ' position', dayTag)
    const stats = el('div', '', 'df-stats')
    stats.append(
      stat('Staked', usd(pos.staked)),
      stat('Pending rewards', usd(pos.rewards), pos.rewards > 0 ? 'up' : ''),
      stat('Total earned', usd(pos.earned), pos.earned > 0 ? 'up' : ''),
      stat(v.rateKind, (v.rate * 100).toFixed(1) + '%'),
      stat('Next 30 days est.', usd(estimate30(v, pos.staked + pos.rewards))),
      stat('Lock', v.lock),
    )
    c2.append(stats)

    const grow = el('div', '', 'df-btn-row')
    const ff = btn('Fast-forward 30 days', 'df-primary')
    ff.disabled = pos.staked <= 0
    ff.onclick = () => {
      const base = pos.staked + pos.rewards
      const gain = estimate30(v, base)
      pos.rewards += gain
      pos.earned += gain
      pos.days += 30
      setFeedback('30 days passed in ' + v.name + '. Rewards grew by ' + usd(gain) + (pos.rewards > gain ? ', and earlier unclaimed rewards earned too.' : '.'))
      render()
    }
    const claim = btn('Claim rewards', 'df-secondary')
    claim.disabled = pos.rewards <= 0
    claim.onclick = () => {
      state.cash += pos.rewards
      setFeedback('Claimed ' + usd(pos.rewards) + ' in rewards to your play balance.')
      pos.rewards = 0
      render()
    }
    const compound = btn('Compound', 'df-secondary')
    compound.disabled = pos.rewards <= 0
    compound.title = 'Add pending rewards to your stake'
    compound.onclick = () => {
      setFeedback('Compounded ' + usd(pos.rewards) + ' back into ' + v.name + '.')
      pos.staked += pos.rewards
      pos.rewards = 0
      render()
    }
    grow.append(ff, claim, compound)
    c2.append(grow)

    // Growth bars across simulated days
    const chart = el('div', '', 'df-growth')
    const start = pos.staked + pos.rewards
    const points = [0, 30, 60, 90, 180, 365].map(d => ({ d, v: start > 0 ? projectValue(v, start, d) : 0 }))
    for (const p of points) {
      const col = el('div', '', 'df-growth-col')
      const bar = el('div', '', 'df-growth-bar')
      // Show the rewards earned on top of the starting stake so growth is visible.
      const gain = start > 0 ? (p.v - start) / start : 0
      const fullGain = start > 0 ? (projectValue(v, start, 365) - start) / start : 0
      bar.style.height = (start > 0 ? 30 + 70 * (fullGain > 0 ? gain / fullGain : 0) : 8) + '%'
      col.append(el('small', start > 0 ? '+' + usd(p.v - start) : '-', 'df-growth-val'), bar, el('span', p.d + 'd'))
      chart.append(col)
    }
    c2.append(el('div', 'Rewards earned if they stay staked', 'df-sublabel'), chart)
    right.append(c2)
    body.append(left, right)
  }

  function projectValue(v: VaultDef, amount: number, days: number) {
    if (v.rateKind === 'APY') return amount * Math.pow(1 + v.rate, days / 365)
    return amount * Math.pow(1 + v.rate / 365, days)
  }
  function estimate30(v: VaultDef, amount: number) {
    return Math.max(0, projectValue(v, amount, 30) - amount)
  }

  // ------------------------------------------------------------ Lending tab
  function renderLending() {
    const c = COLLS.find(x => x.id === state.coll)!
    const s = lendStats()
    const cp = collPrice(c.id)
    const baseCp = cp / (1 + state.shock / 100)

    const left = el('div', '', 'df-col')
    const c1 = card('Supply and borrow')
    c1.append(chips(COLLS.map(x => ({
      label: x.name??x.id,
      sub: 'LTV ' + Math.round(x.ltv * 100) + '%',
      on: x.id === c.id,
      onClick: () => { state.coll = x.id; render() },
    }))))
    const priceRow = el('div', '', 'df-price-row')
    priceRow.append(el('span', (c.name??c.id) + ' price'), el('b', '$'+marketPriceText(cp)), el('small', state.shock === 0 ? 'start price' : state.shock + '% shock'))
    c1.append(priceRow)

    const sup = field('Supply collateral', c.name??c.id, inputs.supply, 'Collateral amount to supply')
    sup.input.oninput = () => { inputs.supply = sup.input.value }
    c1.append(sup.f)
    const supHint = el('div', 'Worth ' + usd(readAmount(sup.input) * cp) + ', play balance ' + usd(state.cash), 'df-hint')
    sup.input.oninput = () => { inputs.supply = sup.input.value; supHint.textContent = 'Worth ' + usd(readAmount(sup.input) * cp) + ', play balance ' + usd(state.cash) }
    c1.append(supHint)
    const row1 = el('div', '', 'df-btn-row')
    const supplyBtn = btn('Supply', 'df-primary')
    supplyBtn.onclick = () => {
      const a = readAmount(sup.input)
      if (a <= 0) return setFeedback('Enter a collateral amount first.', 'warn')
      const cost = a * cp
      if (cost > state.cash + 1e-9) return setFeedback('Not enough play balance for ' + num(a) + ' ' + (c.name??c.id) + ' (' + usd(cost) + ').', 'warn')
      state.cash -= cost
      state.supplied[c.id] += a
      state.liquidated = false
      setFeedback('Supplied ' + num(a) + ' ' + (c.name??c.id) + ' (' + usd(cost) + ') as collateral.')
      render()
    }
    const withdrawBtn = btn('Withdraw', 'df-secondary')
    withdrawBtn.disabled = state.supplied[c.id] <= 0
    withdrawBtn.onclick = () => {
      const a = readAmount(sup.input)
      const have = state.supplied[c.id]
      const want = a > 0 ? Math.min(a, have) : have
      // Keep HF at or above 1 after withdrawal.
      const others = COLLS.filter(x => x.id !== c.id).reduce((acc, x) => acc + state.supplied[x.id] * collPrice(x.id) * x.liqThreshold, 0)
      const minLeft = state.debt > 0 ? Math.max(0, (state.debt - others) / (c.liqThreshold * cp)) : 0
      const maxOut = Math.max(0, have - minLeft)
      const out = Math.min(want, maxOut)
      if (out <= 1e-12) return setFeedback('Repay some USDC before withdrawing, or your Health Factor would drop below 1.', 'warn')
      state.supplied[c.id] -= out
      state.cash += out * cp
      setFeedback('Withdrew ' + num(out) + ' ' + (c.name??c.id) + ' (' + usd(out * cp) + ').' + (out < want - 1e-12 ? ' Limited to keep Health Factor at 1 or above.' : ''))
      render()
    }
    row1.append(supplyBtn, withdrawBtn)
    c1.append(row1)

    const bor = field('Borrow or repay USDC', 'USDC', inputs.borrow, 'USDC amount to borrow or repay')
    bor.input.oninput = () => { inputs.borrow = bor.input.value }
    c1.append(bor.f)
    const row2 = el('div', '', 'df-btn-row')
    const borrowBtn = btn('Borrow', 'df-primary')
    borrowBtn.onclick = () => {
      const a = readAmount(bor.input)
      if (a <= 0) return setFeedback('Enter a USDC amount to borrow.', 'warn')
      if (s.collValue <= 0) return setFeedback('Supply collateral before you borrow.', 'warn')
      if (a > s.maxBorrowable + 0.005) return setFeedback('Too much. You can borrow up to ' + usd(s.maxBorrowable) + ' more.', 'warn')
      state.debt += a
      state.cash += a
      setFeedback('Borrowed ' + usd(a) + ' USDC. Watch your Health Factor.')
      render()
    }
    const repayBtn = btn('Repay', 'df-secondary')
    repayBtn.disabled = state.debt <= 0
    repayBtn.onclick = () => {
      const a = readAmount(bor.input)
      const want = a > 0 ? Math.min(a, state.debt) : state.debt
      const pay = Math.min(want, state.cash)
      if (pay <= 0) return setFeedback('Not enough play balance to repay.', 'warn')
      state.debt -= pay
      state.cash -= pay
      setFeedback('Repaid ' + usd(pay) + ' USDC.' + (state.debt <= 1e-9 ? ' Your loan is fully repaid.' : ''))
      if (state.debt < 1e-9) state.debt = 0
      render()
    }
    const maxBtn = btn('Max', 'df-mini')
    maxBtn.onclick = () => { inputs.borrow = (Math.floor(s.maxBorrowable * 100) / 100).toFixed(2); render() }
    row2.append(borrowBtn, repayBtn, maxBtn)
    c1.append(row2)

    const mine = el('div', '', 'df-stats')
    mine.append(
      stat('Supplied ETH', num(state.supplied.ETH) + ' ETH'),
      stat('Supplied WBTC', num(state.supplied.WBTC) + ' WBTC'),
      stat('Collateral value', usd(s.collValue), 'hi'),
      stat('Borrowed', usd(state.debt)),
    )
    c1.append(mine)
    left.append(c1)

    // Health factor card
    const right = el('div', '', 'df-col')
    const level = state.liquidated ? 'bad' : state.debt <= 0 ? 'none' : s.hf >= 1.5 ? 'good' : s.hf >= 1.1 ? 'warn' : 'bad'
    const hfTag = el('span', state.liquidated ? 'Liquidated' : state.debt <= 0 ? 'No loan' : s.hf >= 1.5 ? 'Healthy' : s.hf >= 1.1 ? 'Caution' : s.hf >= 1 ? 'At risk' : 'Liquidation', 'df-tag df-hf-tag ' + level)
    const c2 = card('Health Factor', hfTag)
    const hfBig = el('div', '', 'df-hf ' + level)
    hfBig.append(el('b', state.liquidated ? '0.00' : state.debt <= 0 ? 'No loan' : s.hf > 99 ? '99+' : s.hf.toFixed(2)))
    hfBig.append(el('small', 'Liquidation happens below 1.00'))
    c2.append(hfBig)

    const meter = el('div', '', 'df-meter')
    const fill = el('div', '', 'df-meter-fill ' + level)
    const hfShown = state.liquidated ? 0 : state.debt <= 0 ? 3 : Math.min(3, s.hf)
    fill.style.width = (hfShown / 3) * 100 + '%'
    const mark = el('div', '', 'df-meter-mark')
    mark.style.left = (1 / 3) * 100 + '%'
    meter.append(fill, mark)
    c2.append(meter)

    const stats = el('div', '', 'df-stats')
    stats.append(
      stat('Liquidation threshold', (s.liqThreshold * 100).toFixed(1) + '%'),
      stat('Max borrowable', usd(s.maxBorrowable), 'hi'),
      stat('Collateral drop to liquidation', s.dropToLiq === null ? '-' : '-' + s.dropToLiq.toFixed(1) + '%', s.dropToLiq !== null && s.dropToLiq < 20 ? 'dn' : ''),
      stat('Borrow APR', '5.4%'),
    )
    c2.append(stats)

    c2.append(el('div', 'Collateral price drop simulator', 'df-sublabel'))
    const shockRow = el('div', '', 'df-btn-row')
    for (const d of [0, -10, -30, -50]) {
      const b = btn(d === 0 ? 'No drop' : d + '%', 'df-mini' + (state.shock === d ? ' on' : '') + (d < 0 ? ' dn' : ''))
      b.onclick = () => {
        state.shock = d
        checkLiquidation()
        render()
      }
      shockRow.append(b)
    }
    c2.append(shockRow)
    const shockSlider = document.createElement('input')
    shockSlider.type = 'range'
    shockSlider.min = '-90'
    shockSlider.max = '0'
    shockSlider.step = '1'
    shockSlider.value = String(state.shock)
    shockSlider.className = 'df-slider'
    shockSlider.setAttribute('aria-label', 'Collateral price drop percent')
    shockSlider.oninput = () => {
      state.shock = Number(shockSlider.value)
      checkLiquidation()
      render()
    }
    c2.append(shockSlider)
    const shockInfo = el('div', '', 'df-shock-info')
    shockInfo.append(el('span', 'Price shock'), el('b', state.shock + '%', state.shock < 0 ? 'dn' : ''))
    shockInfo.append(el('span', c.name??c.id), el('b', usd(baseCp) + ' to ' + usd(cp)))
    c2.append(shockInfo)

    if (state.liquidated) {
      c2.append(el('div', 'Your position was liquidated. Collateral was sold to cover the loan. Reset the play balance to try again.', 'df-liq-note'))
    }
    const resetLend = btn('Reset play balance', 'df-secondary df-reset-wide')
    resetLend.onclick = () => { resetAll(); setFeedback('Play balance reset to ' + usd(INITIAL_USD) + '.') ; render() }
    c2.append(resetLend)
    right.append(c2)
    body.append(left, right)
  }

  function checkLiquidation() {
    const s = lendStats()
    if (state.debt > 0 && s.hf < 1) {
      // Liquidation: collateral covers the debt plus a 5% penalty, leftover returns to the player.
      const leftover = Math.max(0, s.collValue * 0.95 - state.debt)
      state.cash += leftover
      state.supplied = Object.fromEntries(COLLS.map(c=>[c.id,0]))
      state.debt = 0
      state.liquidated = true
      setFeedback('Liquidated. Health Factor fell below 1, so your collateral was sold to repay the loan' + (leftover > 0 ? ' and ' + usd(leftover) + ' came back after the 5% penalty.' : '.'), 'bad')
    }
  }

  // ------------------------------------------------------------ render
  function render() {
    balPill.replaceChildren(el('small', 'Play balance'), document.createTextNode(usd(state.cash)))
    for (const b of tabBtns) b.setAttribute('aria-selected', String(b.dataset.tab === state.tab))
    body.replaceChildren()
    body.className = 'df-body df-' + state.tab
    if (state.tab === 'liquidity') renderLiquidity()
    else if (state.tab === 'staking') {
      body.append(marketCatalogButton('Choose token for yield simulation',(asset,quote)=>{
        const id='cg:'+asset.id
        if(!VAULTS.some(x=>x.id===id)){VAULTS.push({id,name:asset.sym+' · '+asset.id+' hypothetical vault',asset:asset.sym,rate:.03,rateKind:'APR',lock:'Flexible',anchor:quote.usd});state.vaultPos[id]={staked:0,rewards:0,days:0,earned:0}}
        state.vault=id;render()
      }),el('p','Catalog vaults model a fictional 3% APR only. Not a real staking product or indication of eligibility.'))
      renderStaking()
    } else {
      body.append(marketCatalogButton('Choose hypothetical collateral',(asset,quote)=>{
        const id='cg:'+asset.id
        if(!COLLS.some(x=>x.id===id)){COLLS.push({id,name:asset.sym+' · '+asset.id,anchor:quote.usd,ltv:.5,liqThreshold:.65});state.supplied[id]=0}
        state.coll=id;render()
      }),el('p','Catalog collateral uses fictional 50% LTV and 65% liquidation threshold, not real lending eligibility.'))
      renderLending()
    }
  }

  resetBtn.onclick = () => { resetAll(); setFeedback('Play balance reset to ' + usd(INITIAL_USD) + '.'); render() }
  closeBtn.onclick = () => dlg.close()
  dlg.onclose = () => {
    themeCtrl.dispose(); dlg.remove(); onClose?.() }

  render()
  document.body.append(dlg)
  dlg.showModal(); beginStandalonePractice('defi')
}
