import { beginStandalonePractice, finishStandalonePractice } from './track.ts'
import { marketCatalogButton } from './marketCatalog.ts'
// Grind District Token Studio: Token Creation and Tokenomics practice lab.
// Guided Tokenomics Builder, Short Coding Path, and Practice Launchpad.
// Practice only · Play money. Nothing here is deployed to any chain.

import './tokenLab.css'

export type TokenTab = 'builder' | 'code' | 'launch'
export type TokenChain = 'Base' | 'Ethereum' | 'Solana'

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
const fmtInt = (v: number) => Math.round(v).toLocaleString('en-US')
const fmtUsd = (v: number) => {
  if (!Number.isFinite(v)) return 'n/a'
  if (v === 0) return '$0.00'
  if (Math.abs(v) < 0.0001) return '$' + v.toExponential(2)
  if (Math.abs(v) < 1) return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 6 })
  return '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
const fmtPct = (v: number, d = 1) => (v > 0 ? '+' : '') + v.toFixed(d) + '%'
const compact = (v: number) => {
  if (v >= 1e9) return (v / 1e9).toFixed(v % 1e9 ? 1 : 0) + 'B'
  if (v >= 1e6) return (v / 1e6).toFixed(v % 1e6 ? 1 : 0) + 'M'
  if (v >= 1e3) return (v / 1e3).toFixed(v % 1e3 ? 1 : 0) + 'K'
  return fmtInt(v)
}

// ---------------------------------------------------------------- model
export const ALLOC_KEYS = ['community', 'liquidity', 'team', 'treasury', 'backers'] as const
export type AllocKey = typeof ALLOC_KEYS[number]
const ALLOC_LABEL: Record<AllocKey, string> = {
  community: 'Community & Airdrop', liquidity: 'Liquidity Pool', team: 'Team', treasury: 'Treasury', backers: 'Early Backers',
}
const ALLOC_COLOR: Record<AllocKey, string> = {
  community: '#4ade80', liquidity: '#38bdf8', team: '#fbbf24', treasury: '#a78bfa', backers: '#fb7185',
}
export const SUPPLIES = [1_000_000, 10_000_000, 100_000_000, 1_000_000_000]
const CHAINS: TokenChain[] = ['Base', 'Ethereum'] // Solana option hidden: Base only

type Alloc = Record<AllocKey, number>
type TokenState = {
  tab: TokenTab
  name: string
  ticker: string
  chain: TokenChain
  supply: number
  alloc: Alloc
  vesting: number
  cliff: number
  lockLp: boolean
  renounceMint: boolean
  disableFreeze: boolean
  tax: number
  mintable: boolean
  burnable: boolean
  codePick: number
  lpFunding: number
  lpShare: number
}

const defaults = (): TokenState => ({
  tab: 'builder',
  name: 'Grind Coin',
  ticker: 'GRIND',
  chain: 'Base',
  supply: 100_000_000,
  alloc: { community: 40, liquidity: 30, team: 15, treasury: 10, backers: 5 },
  vesting: 24,
  cliff: 6,
  lockLp: true,
  renounceMint: true,
  disableFreeze: true,
  tax: 0,
  mintable: false,
  burnable: true,
  codePick: -1,
  lpFunding: 5000,
  lpShare: 30,
})
const state: TokenState = defaults()

export const allocTotal = (a: Alloc) => ALLOC_KEYS.reduce((s, k) => s + a[k], 0)

/** Move one split to a new value and rebalance the others so all five still add up to 100%. */
export function rebalance(a: Alloc, key: AllocKey, value: number): Alloc {
  const v = Math.max(0, Math.min(100, Math.round(value)))
  const others = ALLOC_KEYS.filter(k => k !== key)
  const rest = 100 - v
  const otherSum = others.reduce((s, k) => s + a[k], 0)
  const next = { ...a, [key]: v } as Alloc
  let used = 0
  others.forEach((k, i) => {
    let share: number
    if (i === others.length - 1) share = rest - used
    else {
      share = otherSum > 0 ? Math.round(a[k] / otherSum * rest) : Math.round(rest / others.length)
      share = Math.max(0, Math.min(rest - used, share))
    }
    next[k] = share
    used += share
  })
  return next
}

export type HealthNote = { tone: 'good' | 'warn' | 'bad'; text: string }
export type Health = { score: number; level: 'good' | 'warn' | 'bad'; label: string; notes: HealthNote[] }

/** Plain-English tokenomics health and rug-risk score from 0 to 100. */
export function healthOf(s: Pick<TokenState, 'alloc' | 'vesting' | 'cliff' | 'lockLp' | 'renounceMint' | 'disableFreeze' | 'tax' | 'chain' | 'mintable'>): Health {
  let score = 100
  const notes: HealthNote[] = []
  const a = s.alloc
  const total = allocTotal(a)
  if (total !== 100) { score -= 25; notes.push({ tone: 'bad', text: 'Allocations add up to ' + total + '%, not 100%. Every token must be assigned somewhere.' }) }
  const mintOn = !s.renounceMint || s.mintable
  if (mintOn) { score -= 25; notes.push({ tone: 'bad', text: 'Mint authority is still active, so the creator can print more tokens and dilute every holder.' }) }
  else notes.push({ tone: 'good', text: 'Mint authority is renounced, so nobody can create extra supply.' })
  if (!s.lockLp) { score -= 25; notes.push({ tone: 'bad', text: 'The liquidity pool is not locked, so the creator could pull the pool and leave holders unable to sell.' }) }
  else notes.push({ tone: 'good', text: 'Liquidity is locked, so the pool cannot be pulled out suddenly.' })
  if (a.team > 20) {
    if (s.vesting < 12) { score -= 20; notes.push({ tone: 'bad', text: 'The team holds ' + a.team + '% with under 12 months of vesting, so a large share could be sold early.' }) }
    else { score -= 6; notes.push({ tone: 'warn', text: 'The team holds ' + a.team + '%, which is above 20%, but vesting of ' + s.vesting + ' months slows any sale.' }) }
  } else if (s.vesting === 0 && a.team > 0) { score -= 10; notes.push({ tone: 'warn', text: 'Team tokens have no vesting, so the team can sell from day one.' }) }
  else if (a.team > 0) notes.push({ tone: 'good', text: 'Team share is ' + a.team + '% with ' + s.vesting + ' months of vesting' + (s.cliff > 0 ? ' and a ' + s.cliff + ' month cliff.' : '.') })
  if (a.team > 0 && s.cliff === 0 && s.vesting > 0) { score -= 4; notes.push({ tone: 'warn', text: 'There is no cliff, so team tokens start unlocking right away.' }) }
  if (s.tax > 10) { score -= 20; notes.push({ tone: 'bad', text: 'A ' + s.tax + '% buy or sell tax is very high and is a common trap sign.' }) }
  else if (s.tax > 5) { score -= 10; notes.push({ tone: 'warn', text: 'A ' + s.tax + '% tax eats into every trade. Most healthy tokens keep tax at 5% or less.' }) }
  if (s.chain === 'Solana' && !s.disableFreeze) { score -= 15; notes.push({ tone: 'bad', text: 'Freeze authority is active on Solana, so the creator could freeze holder wallets and block selling.' }) }
  else if (s.chain === 'Solana') notes.push({ tone: 'good', text: 'Freeze authority is disabled, so holder wallets cannot be frozen.' })
  if (a.liquidity < 10) { score -= 10; notes.push({ tone: 'warn', text: 'Only ' + a.liquidity + '% of supply goes to the liquidity pool, so even small trades will move the price a lot.' }) }
  if (a.backers > 20) { score -= 8; notes.push({ tone: 'warn', text: 'Early backers hold ' + a.backers + '%. If they sell together, the price can drop sharply.' }) }
  if (a.community < 20) { score -= 6; notes.push({ tone: 'warn', text: 'The community gets only ' + a.community + '%, so most tokens sit with insiders.' }) }
  score = Math.max(0, Math.min(100, score))
  const level = score >= 80 ? 'good' : score >= 55 ? 'warn' : 'bad'
  const label = level === 'good' ? 'Healthy setup' : level === 'warn' ? 'Some risk' : 'High rug risk'
  return { score, level, label, notes }
}

// ---------------------------------------------------------------- code snippets
type CodeLine = { text: string; key?: string }
const ident = (name: string) => {
  const parts = name.replace(/[^A-Za-z0-9 ]/g, ' ').trim().split(/\s+/).filter(Boolean)
  let id = parts.map(p => p[0].toUpperCase() + p.slice(1)).join('')
  if (!id || /^[0-9]/.test(id)) id = 'My' + id
  return id + 'Token'
}
const safe = (s: string) => s.replace(/["\\]/g, '')

export function solidityLines(s: TokenState): CodeLine[] {
  const L: CodeLine[] = []
  const push = (text: string, key?: string) => L.push({ text, key })
  push('// SPDX-License-Identifier: MIT')
  push('pragma solidity ^0.8.20;')
  push('')
  push('import "@openzeppelin/contracts/token/ERC20/ERC20.sol";', 'import')
  if (s.mintable) push('import "@openzeppelin/contracts/access/Ownable.sol";', 'ownable')
  push('')
  push('contract ' + ident(s.name) + ' is ERC20' + (s.mintable ? ', Ownable' : '') + ' {', 'contract')
  if (s.tax > 0) push('    uint256 public taxPercent = ' + s.tax + ';', 'tax')
  push('')
  push('    constructor()' + (s.mintable ? ' Ownable(msg.sender)' : ''), 'constructor')
  push('        ERC20("' + safe(s.name) + '", "' + safe(s.ticker) + '")', 'erc20')
  push('    {')
  push('        _mint(msg.sender, ' + s.supply + ' * 10 ** decimals());', 'mint')
  push('    }')
  if (s.mintable) {
    push('')
    push('    function mint(address to, uint256 amount) public onlyOwner {', 'mintMore')
    push('        _mint(to, amount);', 'mintMore')
    push('    }')
  }
  if (s.burnable) {
    push('')
    push('    function burn(uint256 amount) public {', 'burn')
    push('        _burn(msg.sender, amount);', 'burn')
    push('    }')
  }
  if (s.tax > 0) {
    push('')
    push('    function _update(address from, address to, uint256 value) internal override {', 'update')
    push('        uint256 tax = value * taxPercent / 100;', 'taxCalc')
    push('        super._update(from, to, value - tax);', 'update')
    push('        if (tax > 0) super._update(from, address(0), tax);', 'taxBurn')
    push('    }')
  }
  if (s.mintable) {
    push('')
    push('    // Call renounceOwnership() to give up minting forever.', 'renounce')
  } else {
    push('')
    push('    // No owner and no mint function: supply is fixed at ' + fmtInt(s.supply) + '.', 'fixed')
  }
  push('}')
  return L
}

export function anchorLines(s: TokenState): CodeLine[] {
  const L: CodeLine[] = []
  const push = (text: string, key?: string) => L.push({ text, key })
  push('use anchor_lang::prelude::*;')
  push('use anchor_spl::token::{self, Mint, MintTo, SetAuthority, Token};', 'import')
  push('')
  push('declare_id!("Practice111111111111111111111111111111111");')
  push('')
  push('#[program]', 'program')
  push('pub mod ' + ident(s.name).replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase() + ' {', 'program')
  push('    // ' + safe(s.name) + ' (' + safe(s.ticker) + '), total supply ' + fmtInt(s.supply))
  push('    pub fn create_token(ctx: Context<CreateToken>) -> Result<()> {', 'create')
  push('        let amount = ' + s.supply + '_u64', 'supply')
  push('            .checked_mul(10u64.pow(ctx.accounts.mint.decimals as u32))', 'decimals')
  push('            .unwrap();')
  push('        token::mint_to(', 'mint')
  push('            CpiContext::new(ctx.accounts.token_program.to_account_info(), MintTo {')
  push('                mint: ctx.accounts.mint.to_account_info(),')
  push('                to: ctx.accounts.creator_tokens.to_account_info(),')
  push('                authority: ctx.accounts.creator.to_account_info(),')
  push('            }),')
  push('            amount,')
  push('        )?;')
  if (!s.mintable && s.renounceMint) {
    push('        // Renounce mint authority: supply can never grow.', 'renounceMint')
    push('        token::set_authority(', 'renounceMint')
    push('            CpiContext::new(ctx.accounts.token_program.to_account_info(), SetAuthority {')
    push('                account_or_mint: ctx.accounts.mint.to_account_info(),')
    push('                current_authority: ctx.accounts.creator.to_account_info(),')
    push('            }),')
    push('            spl_token::instruction::AuthorityType::MintTokens,', 'renounceMint')
    push('            None,')
    push('        )?;')
  } else {
    push('        // Mint authority stays with the creator, so more tokens can be minted.', 'mintKept')
  }
  if (s.disableFreeze) {
    push('        // Freeze authority is never set, so wallets cannot be frozen.', 'freezeOff')
  } else {
    push('        // Freeze authority stays with the creator, who could freeze wallets.', 'freezeOn')
  }
  if (s.burnable) {
    push('        // Holders can burn tokens with the SPL Token burn instruction.', 'burn')
  }
  if (s.tax > 0) {
    push('        // Buy/sell tax of ' + s.tax + '% needs a Token-2022 transfer fee extension.', 'tax')
  }
  push('        Ok(())')
  push('    }')
  push('}')
  push('')
  push('#[derive(Accounts)]')
  push('pub struct CreateToken<\'info> {')
  push('    #[account(mut)] pub mint: Account<\'info, Mint>,')
  push('    /// CHECK: creator token account')
  push('    #[account(mut)] pub creator_tokens: UncheckedAccount<\'info>,')
  push('    pub creator: Signer<\'info>,')
  push('    pub token_program: Program<\'info, Token>,')
  push('}')
  return L
}

const EXPLAIN: Record<string, string[]> = {
  import: ['Imports', 'Brings in a ready-made, audited token library so you do not write the token rules from scratch.'],
  ownable: ['Ownable', 'Adds an owner role. Only the owner can call owner-only functions such as minting more tokens.'],
  contract: ['contract', 'Defines the token program. Everything between the braces is what the token can do.'],
  constructor: ['constructor', 'Runs once, when the token is created. It sets the starting supply.'],
  erc20: ['ERC20(name, symbol)', 'Sets the token name and ticker that wallets and explorers show.'],
  mint: ['Minting the supply', 'Creates the starting supply and gives it to the creator. This is the only time supply is created when minting is off.'],
  mintMore: ['mint', 'Lets the owner create new tokens later. Useful for rewards, but it dilutes holders, so many projects renounce it.'],
  burn: ['burn', 'Destroys tokens from the caller\'s own balance, lowering total supply forever.'],
  tax: ['taxPercent', 'The share of every transfer taken as a fee. High taxes are a common warning sign.'],
  update: ['_update', 'Runs on every transfer. Here it takes out the tax before the rest reaches the receiver.'],
  taxCalc: ['tax calculation', 'Works out the tax part of the transfer from the tax percentage.'],
  taxBurn: ['tax burn', 'Sends the taxed tokens to the zero address, which burns them.'],
  renounce: ['renounceOwnership', 'Gives up the owner role. After that nobody can mint more tokens or change owner-only settings.'],
  fixed: ['Fixed supply', 'There is no owner and no mint function, so total supply stays fixed.'],
  program: ['program', 'The Solana program that creates and manages the token.'],
  create: ['create_token', 'Runs when the token is created on Solana.'],
  supply: ['Total supply', 'The number of whole tokens that will exist at launch.'],
  decimals: ['decimals', 'Splits each token into smaller units, like cents in a dollar.'],
  renounceMint: ['Renounce mint authority', 'Sets the mint authority to None, so nobody can mint more tokens later.'],
  mintKept: ['Mint authority kept', 'The creator keeps the power to mint more tokens, which can dilute holders.'],
  freezeOff: ['Freeze authority off', 'No freeze authority is set, so nobody can freeze a holder\'s tokens.'],
  freezeOn: ['Freeze authority on', 'The creator could freeze wallets, which stops those holders from selling.'],
}
export const explainFor = (key?: string) => (key && EXPLAIN[key]) || null

// ---------------------------------------------------------------- launchpad math
export type Pool = { tokens: number; usd: number }
export const poolPrice = (p: Pool) => (p.tokens > 0 ? p.usd / p.tokens : 0)

export function launchPool(s: Pick<TokenState, 'supply' | 'lpShare' | 'lpFunding'>): Pool {
  return { tokens: s.supply * s.lpShare / 100, usd: s.lpFunding }
}

/** Constant-product buy: spend `spend` play USD, receive tokens. */
export function buyTokens(p: Pool, spend: number) {
  const k = p.tokens * p.usd
  const usd = p.usd + spend
  const tokens = k / usd
  return { pool: { tokens, usd }, out: p.tokens - tokens }
}
/** Constant-product sell: put `amount` tokens in, receive play USD. */
export function sellTokens(p: Pool, amount: number) {
  const k = p.tokens * p.usd
  const tokens = p.tokens + amount
  const usd = k / tokens
  return { pool: { tokens, usd }, out: p.usd - usd }
}

// ---------------------------------------------------------------- UI
let openDlg: HTMLDialogElement | null = null

export function openTokenLab(initialTab: TokenTab = 'builder', onClose?: () => void): void {
  document.querySelector('dialog.gd-token-lab')?.remove()
  state.tab = initialTab

  const dlg = el('dialog', '', 'gd-token-lab')
  dlg.setAttribute('aria-label', 'Token Studio, Token Creation and Tokenomics')
  dlg.addEventListener('keydown', e => e.stopPropagation())
  openDlg = dlg

  const head = el('div', '', 'tk-head')
  const headLeft = el('div', '', 'tk-head-left')
  headLeft.append(el('span', 'Token Studio', 'tk-title'))
  const tabs = el('div', '', 'tk-tabs')
  tabs.setAttribute('role', 'tablist')
  tabs.setAttribute('aria-label', 'Token Studio tab')
  const tabDefs: [TokenTab, string, string][] = [['builder', 'Builder', 'Guided Tokenomics Builder'], ['code', 'Code', 'Short Coding Path'], ['launch', 'Launchpad', 'Practice Launchpad']]
  const tabBtns = tabDefs.map(([id, short, full]) => {
    const b = btn('', 'tk-tab')
    b.setAttribute('role', 'tab')
    b.dataset.tab = id
    b.setAttribute('aria-label', full)
    b.append(el('span', short, 'tk-tab-short'), el('span', full, 'tk-tab-full'))
    b.onclick = () => { state.tab = id; render(); scroll.scrollTop = 0 }
    tabs.append(b)
    return b
  })
  headLeft.append(tabs, el('span', 'Practice only · Play money', 'tk-practice-badge'))
  const headRight = el('div', '', 'tk-head-right')
  const resetBtn = btn('Reset', 'tk-reset-btn')
  resetBtn.title = 'Reset the token to its starting setup'
  const closeBtn = btn('×', 'tk-close-btn')
  closeBtn.setAttribute('aria-label', 'Close Token Studio')
  headRight.append(resetBtn, closeBtn)
  head.append(headLeft, headRight)

  const scroll = el('div', '', 'tk-scroll')
  const body = el('div', '', 'tk-body')
  scroll.append(body)
  const foot = el('div', '', 'tk-foot')
  const feedback = el('div', '', 'tk-feedback')
  feedback.setAttribute('aria-live', 'polite')
  feedback.hidden = true
  foot.append(feedback, el('span', 'Practice only · Play money', 'tk-foot-badge'))
  const researchActions=el('div','','tk-research-actions');researchActions.style.cssText='display:flex;gap:8px;flex-wrap:wrap;padding:8px 12px';
  const exercise=btn('Token research exercise','gd-market-picker-button');exercise.onclick=()=>void import('./tokenResearchPractice.ts').then(m=>{if(dlg.open)m.openTokenResearchPractice()});
  researchActions.append(marketCatalogButton('Research existing coins'),exercise)
  dlg.append(head, researchActions, scroll, foot)

  const setFeedback = (text: string, kind: 'ok' | 'warn' | 'bad' = 'ok') => {
    feedback.textContent = text
    feedback.className = 'tk-feedback ' + kind
    feedback.hidden = !text
  }

  const card = (title: string, right?: HTMLElement) => {
    const c = el('section', '', 'tk-card')
    const h = el('div', '', 'tk-card-head')
    h.append(el('h3', title, 'tk-card-title'))
    if (right) h.append(right)
    c.append(h)
    return c
  }
  const chips = <T extends string | number>(items: { value: T; label: string; sub?: string }[], current: T, pick: (v: T) => void, cls = '') => {
    const row = el('div', '', 'tk-chips ' + cls)
    for (const it of items) {
      const b = btn('', 'tk-chip' + (it.value === current ? ' on' : ''))
      b.setAttribute('aria-pressed', String(it.value === current))
      b.append(el('span', it.label))
      if (it.sub) b.append(el('small', it.sub))
      b.onclick = () => { pick(it.value); render() }
      row.append(b)
    }
    return row
  }
  const stat = (label: string, value: string, cls = '') => {
    const s = el('div', '', 'tk-stat')
    s.append(el('span', label), el('b', value, cls))
    return s
  }
  const slider = (label: string, value: number, min: number, max: number, step: number, suffix: string, onChange: (v: number) => void, aria: string) => {
    const wrap = el('div', '', 'tk-slider-wrap')
    const top = el('div', '', 'tk-slider-top')
    const val = el('b', value + suffix)
    top.append(el('span', label), val)
    const input = document.createElement('input')
    input.type = 'range'
    input.className = 'tk-slider'
    input.min = String(min); input.max = String(max); input.step = String(step); input.value = String(value)
    input.setAttribute('aria-label', aria)
    input.oninput = () => { val.textContent = input.value + suffix }
    input.onchange = () => { onChange(Number(input.value)); render() }
    wrap.append(top, input)
    return wrap
  }
  const toggle = (label: string, hint: string, on: boolean, flip: () => void) => {
    const b = btn('', 'tk-toggle' + (on ? ' on' : ''))
    b.setAttribute('role', 'switch')
    b.setAttribute('aria-checked', String(on))
    b.setAttribute('aria-label', label)
    const copy = el('span', '', 'tk-toggle-copy')
    copy.append(el('b', label), el('small', hint))
    const sw = el('i', on ? 'On' : 'Off', 'tk-switch')
    b.append(copy, sw)
    b.onclick = () => { flip(); render() }
    return b
  }

  const lessonBtn = (id: string, title: string) => {
    const b = btn('', 'tk-lesson')
    b.dataset.lesson = id
    b.append(el('span', 'Read the lesson'), el('b', title), el('i', '›'))
    b.onclick = () => {
      document.querySelectorAll<HTMLDialogElement>('dialog[open]').forEach(d => { if (d !== dlg) d.close() })
      dlg.close()
      document.getElementById('gd-modal')?.remove()
      window.dispatchEvent(new CustomEvent('gd:course', { detail: id }))
    }
    return b
  }
  const lessonsRow = () => {
    const wrap = el('div', '', 'tk-lessons')
    wrap.append(lessonBtn('scams', 'Spotting scams & rug pulls'), lessonBtn(state.chain === 'Solana' ? 'solCheck' : 'memes', state.chain === 'Solana' ? 'Check a token before you buy' : 'Memecoins'))
    return wrap
  }

  // ------------------------------------------------------------ health meter
  const healthCard = () => {
    const h = healthOf(state)
    const c = card('Tokenomics Health & Rug-Risk Meter', el('span', h.label, 'tk-tag ' + h.level))
    const top = el('div', '', 'tk-health ' + h.level)
    top.append(el('b', String(h.score)), el('small', '/ 100'))
    const meter = el('div', '', 'tk-meter')
    const fill = el('div', '', 'tk-meter-fill ' + h.level)
    fill.style.width = h.score + '%'
    meter.append(fill)
    const list = el('ul', '', 'tk-notes')
    for (const n of h.notes) list.append(el('li', n.text, n.tone))
    c.append(top, meter, list)
    return c
  }

  // ------------------------------------------------------------ Builder tab
  function renderBuilder() {
    const left = el('div', '', 'tk-col')
    const c1 = card('Your token')
    const grid = el('div', '', 'tk-form')
    const nameF = el('label', '', 'tk-field')
    nameF.append(el('span', 'Token name'))
    const name = document.createElement('input')
    name.type = 'text'; name.maxLength = 24; name.value = state.name
    name.setAttribute('aria-label', 'Token name')
    name.oninput = () => { state.name = name.value }
    name.onchange = () => { state.name = name.value.trim() || 'Grind Coin'; render() }
    nameF.append(name)
    const tickF = el('label', '', 'tk-field')
    tickF.append(el('span', 'Ticker'))
    const tick = document.createElement('input')
    tick.type = 'text'; tick.maxLength = 8; tick.value = state.ticker
    tick.setAttribute('aria-label', 'Ticker')
    tick.oninput = () => { state.ticker = tick.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); tick.value = state.ticker }
    tick.onchange = () => { state.ticker = state.ticker || 'GRIND'; render() }
    tickF.append(tick)
    grid.append(nameF, tickF)
    c1.append(grid)
    c1.append(el('div', 'Practice chain', 'tk-sublabel'))
    c1.append(chips(CHAINS.map(c => ({ value: c, label: c, sub: c === 'Solana' ? 'SPL token' : 'ERC-20' })), state.chain, v => { state.chain = v }))
    c1.append(el('div', 'Total supply', 'tk-sublabel'))
    c1.append(chips(SUPPLIES.map(v => ({ value: v, label: compact(v) })), state.supply, v => { state.supply = v }))
    left.append(c1)

    const total = allocTotal(state.alloc)
    const c2 = card('Allocation splits', el('span', 'Total ' + total + '%', 'tk-tag ' + (total === 100 ? 'good' : 'bad')))
    const bar = el('div', '', 'tk-alloc-bar')
    bar.setAttribute('aria-hidden', 'true')
    for (const k of ALLOC_KEYS) {
      const seg = el('i', '', 'tk-seg')
      seg.style.width = state.alloc[k] + '%'
      seg.style.background = ALLOC_COLOR[k]
      seg.title = ALLOC_LABEL[k] + ' ' + state.alloc[k] + '%'
      bar.append(seg)
    }
    c2.append(bar)
    for (const k of ALLOC_KEYS) {
      const row = slider(ALLOC_LABEL[k], state.alloc[k], 0, 100, 1, '%', v => { state.alloc = rebalance(state.alloc, k, v) }, ALLOC_LABEL[k] + ' allocation percent')
      row.classList.add('tk-alloc', 'tk-alloc-' + k)
      row.querySelector('.tk-slider-top span')?.prepend(Object.assign(el('i', '', 'tk-dot'), { style: 'background:' + ALLOC_COLOR[k] }))
      const amt = el('small', compact(state.supply * state.alloc[k] / 100) + ' ' + state.ticker, 'tk-alloc-amt')
      row.append(amt)
      c2.append(row)
    }
    c2.append(el('p', 'Move one slider and the others rebalance, so the splits always add up to 100%.', 'tk-hint'))
    left.append(c2)

    const right = el('div', '', 'tk-col')
    const c3 = card('Team vesting & safety')
    c3.append(slider('Team vesting', state.vesting, 0, 48, 1, ' months', v => { state.vesting = v; if (state.cliff > v) state.cliff = v }, 'Team vesting months'))
    c3.append(slider('Team cliff', state.cliff, 0, 24, 1, ' months', v => { state.cliff = Math.min(v, state.vesting) }, 'Team cliff months'))
    c3.append(el('p', 'Vesting releases team tokens slowly over time. A cliff is a waiting period before any team tokens unlock.', 'tk-hint'))
    const toggles = el('div', '', 'tk-toggles')
    toggles.append(
      toggle('Lock liquidity pool', 'Stops the creator pulling the pool.', state.lockLp, () => { state.lockLp = !state.lockLp }),
      toggle('Renounce mint authority', 'Nobody can print more tokens.', state.renounceMint, () => { state.renounceMint = !state.renounceMint; state.mintable = !state.renounceMint }),
    )
    if (state.chain === 'Solana') toggles.append(toggle('Disable freeze authority', 'Holder wallets cannot be frozen.', state.disableFreeze, () => { state.disableFreeze = !state.disableFreeze }))
    c3.append(toggles)
    c3.append(slider('Max buy/sell tax', state.tax, 0, 25, 1, '%', v => { state.tax = v }, 'Maximum buy or sell tax percent'))
    right.append(c3, healthCard())
    body.append(left, right)
  }

  // ------------------------------------------------------------ Code tab
  function renderCode() {
    const sol = state.chain === 'Solana'
    const lines = sol ? anchorLines(state) : solidityLines(state)
    const left = el('div', '', 'tk-col')
    const c1 = card(sol ? 'SPL token (Rust / Anchor)' : 'ERC-20 token (Solidity)', el('span', state.chain, 'tk-tag'))
    c1.append(el('p', 'This snippet follows your Builder choices. Tap a line to see what it does.', 'tk-hint'))
    const opts = el('div', '', 'tk-toggles tk-code-opts')
    opts.append(
      toggle('Mint function', 'Owner can create more tokens.', state.mintable, () => { state.mintable = !state.mintable; state.renounceMint = !state.mintable; state.codePick = -1 }),
      toggle('Burn function', 'Holders can destroy their tokens.', state.burnable, () => { state.burnable = !state.burnable; state.codePick = -1 }),
    )
    c1.append(opts)
    c1.append(slider('Buy/sell tax', state.tax, 0, 25, 1, '%', v => { state.tax = v }, 'Buy or sell tax percent'))
    const pre = el('div', '', 'tk-code')
    pre.setAttribute('role', 'list')
    lines.forEach((ln, i) => {
      const row = btn('', 'tk-line' + (explainFor(ln.key) ? ' keyed' : '') + (state.codePick === i ? ' on' : ''))
      row.setAttribute('role', 'listitem')
      row.append(el('span', String(i + 1), 'tk-ln'), el('code', ln.text || ' '))
      if (explainFor(ln.key)) row.onclick = () => { state.codePick = state.codePick === i ? -1 : i; render() }
      else row.tabIndex = -1
      pre.append(row)
    })
    c1.append(pre)
    const actions = el('div', '', 'tk-btn-row')
    const copy = btn('Copy snippet', 'tk-primary')
    copy.onclick = async () => {
      const text = lines.map(l => l.text).join('\n')
      try { await navigator.clipboard.writeText(text); setFeedback('Snippet copied. Practice only, nothing was deployed.') }
      catch {
        const ta = document.createElement('textarea')
        ta.value = text
        document.body.append(ta); ta.select()
        let ok = false
        try { ok = document.execCommand('copy') } catch { ok = false }
        ta.remove()
        setFeedback(ok ? 'Snippet copied. Practice only, nothing was deployed.' : 'Copy is blocked in this browser. Select the snippet to copy it.', ok ? 'ok' : 'warn')
      }
    }
    const check = btn('Run safety check', 'tk-secondary')
    check.onclick = () => { safety.hidden = false; safety.scrollIntoView({ block: 'nearest' }); const h = healthOf(state); setFeedback('Safety check: ' + h.label + ' (' + h.score + '/100).', h.level === 'good' ? 'ok' : h.level === 'warn' ? 'warn' : 'bad') }
    actions.append(copy, check)
    c1.append(actions)
    left.append(c1)

    const right = el('div', '', 'tk-col')
    const picked = state.codePick >= 0 ? explainFor(lines[state.codePick]?.key) : null
    const c2 = card('What this line means')
    if (picked) {
      c2.append(el('b', picked[0], 'tk-explain-title'), el('p', picked[1], 'tk-explain'))
    } else {
      c2.append(el('p', 'Tap any highlighted line in the snippet to read a plain-English explanation.', 'tk-explain'))
    }
    const glossary = el('dl', '', 'tk-glossary')
    const terms: [string, string][] = [
      ['totalSupply', 'How many tokens exist in total.'],
      ['mint', 'Creates new tokens. If the creator can still mint, supply can grow and dilute holders.'],
      ['burn', 'Destroys tokens, lowering the supply forever.'],
      ['renounceOwnership', 'Gives up control, so nobody can mint more or change the rules.'],
    ]
    for (const [t, d] of terms) glossary.append(el('dt', t), el('dd', d))
    c2.append(glossary)
    right.append(c2)

    const safety = healthCard()
    safety.classList.add('tk-safety')
    safety.hidden = !safetyShown
    right.append(safety)
    body.append(left, right)
  }
  let safetyShown = false

  // ------------------------------------------------------------ Launchpad tab
  let pool: Pool | null = null
  let rugged = false
  let log: { title: string; text: string; tone: 'good' | 'warn' | 'bad' }[] = []

  function resetPool() {
    pool = launchPool(state)
    rugged = false
    log = []
  }

  function renderLaunch() {
    if (!pool) resetPool()
    const p = pool!
    const left = el('div', '', 'tk-col')
    const c1 = card('Launch setup', el('span', state.ticker + ' on ' + state.chain, 'tk-tag'))
    const fund = el('label', '', 'tk-field')
    fund.append(el('span', 'Initial liquidity (play USD)'))
    const wrap = el('div', '', 'tk-input-wrap')
    const input = document.createElement('input')
    input.type = 'number'; input.min = '1'; input.step = 'any'; input.value = String(state.lpFunding)
    input.setAttribute('aria-label', 'Initial liquidity pool funding in play USD')
    input.onchange = () => { const v = Number(input.value); state.lpFunding = Number.isFinite(v) && v > 0 ? Math.min(v, 10_000_000) : 5000; resetPool(); render() }
    wrap.append(input, el('span', 'play', 'tk-unit'))
    fund.append(wrap)
    c1.append(fund)
    c1.append(slider('Supply paired to the pool', state.lpShare, 1, 100, 1, '%', v => { state.lpShare = v; resetPool() }, 'Percent of supply paired to the liquidity pool'))
    const start = launchPool(state)
    const price0 = poolPrice(start)
    const stats = el('div', '', 'tk-stats')
    stats.append(
      stat('Tokens in pool', compact(start.tokens) + ' ' + state.ticker),
      stat('Initial token price', fmtUsd(price0), 'hi'),
      stat('Market cap at launch', fmtUsd(price0 * start.tokens)),
      stat('FDV (all supply)', fmtUsd(price0 * state.supply)),
    )
    c1.append(stats)
    c1.append(el('p', 'Price starts as play USD in the pool divided by tokens in the pool. FDV is that price times every token, including locked ones.', 'tk-hint'))
    const restart = btn('Restart launch', 'tk-secondary')
    restart.onclick = () => { resetPool(); setFeedback('Launch restarted at the starting price.'); render() }
    c1.append(restart)
    left.append(c1)

    const right = el('div', '', 'tk-col')
    const now = rugged ? 0 : poolPrice(p)
    const change = price0 > 0 ? (now / price0 - 1) * 100 : 0
    const c2 = card('Live market', el('span', rugged ? 'Rugged' : state.lockLp ? 'LP locked' : 'LP unlocked', 'tk-tag ' + (rugged ? 'bad' : state.lockLp ? 'good' : 'warn')))
    const live = el('div', '', 'tk-stats')
    live.append(
      stat('Current price', fmtUsd(now), rugged ? 'dn' : ''),
      stat('Change from launch', rugged ? '-100.0%' : fmtPct(change), change < 0 || rugged ? 'dn' : change > 0 ? 'up' : ''),
      stat('Pool play USD', fmtUsd(rugged ? 0 : p.usd)),
      stat('Pool tokens', compact(rugged ? 0 : p.tokens)),
    )
    c2.append(live)
    const row = el('div', '', 'tk-stress')
    const whale = btn('Simulate 10% Whale Buy', 'tk-secondary')
    whale.disabled = rugged
    whale.onclick = () => {
      finishStandalonePractice('launchpad')
      const before = poolPrice(pool!)
      const spend = pool!.usd * 0.1
      const r = buyTokens(pool!, spend)
      pool = r.pool
      const after = poolPrice(pool)
      const impact = (after / before - 1) * 100
      log.unshift({ title: 'Whale buy', tone: 'good', text: 'A whale spent ' + fmtUsd(spend) + ' and got ' + compact(r.out) + ' ' + state.ticker + '. Price rose ' + fmtPct(impact) + ' to ' + fmtUsd(after) + '. Big buys in a small pool push the price up fast, and the same whale selling later pushes it down just as fast.' })
      render()
    }
    const team = btn('Simulate Team Unlock Dump', 'tk-secondary')
    team.disabled = rugged
    team.onclick = () => {
      finishStandalonePractice('launchpad')
      const before = poolPrice(pool!)
      const teamTokens = state.supply * state.alloc.team / 100
      const locked = state.vesting >= 12 && state.cliff >= 1
      const sold = locked ? teamTokens * 0.25 : teamTokens
      const r = sellTokens(pool!, sold)
      pool = r.pool
      const after = poolPrice(pool)
      const impact = (after / before - 1) * 100
      const vestNote = locked
        ? ' Vesting of ' + state.vesting + ' months' + (state.cliff ? ' with a ' + state.cliff + ' month cliff' : '') + ' means only part unlocks at once, so this test sells a quarter of the team share.'
        : ' With short vesting, the whole team share can hit the market at once.'
      log.unshift({ title: 'Team unlock dump', tone: impact < -40 ? 'bad' : 'warn', text: 'The team sold ' + compact(sold) + ' ' + state.ticker + ' (' + state.alloc.team + '% team share) for ' + fmtUsd(r.out) + '. Price fell ' + Math.abs(impact).toFixed(1) + '% to ' + fmtUsd(after) + '.' + vestNote })
      render()
    }
    const rug = btn('Simulate Rug Pull', 'tk-secondary tk-danger')
    rug.disabled = rugged
    rug.onclick = () => {
      finishStandalonePractice('launchpad')
      if (state.lockLp) {
        log.unshift({ title: 'Rug pull blocked', tone: 'good', text: 'The liquidity pool is locked, so the creator cannot withdraw it. Holders can still sell. Locked liquidity is one of the first things to check before buying.' })
      } else {
        const taken = pool!.usd
        rugged = true
        log.unshift({ title: 'Rug pull', tone: 'bad', text: 'The creator withdrew all ' + fmtUsd(taken) + ' of play USD from the unlocked pool. The price dropped to $0.00 and holders are left with tokens nobody can sell.' })
      }
      render()
    }
    row.append(whale, team, rug)
    c2.append(row)
    const logs = el('div', '', 'tk-log')
    logs.setAttribute('aria-live', 'polite')
    if (!log.length) logs.append(el('p', 'Run a stress test to see how the price reacts.', 'tk-hint'))
    for (const l of log.slice(0, 4)) {
      const item = el('div', '', 'tk-log-item ' + l.tone)
      item.append(el('b', l.title), el('p', l.text))
      logs.append(item)
    }
    c2.append(logs)
    right.append(c2, lessonsRow())
    body.append(left, right)
  }

  function render() {
    for (const b of tabBtns) b.setAttribute('aria-selected', String(b.dataset.tab === state.tab))
    body.replaceChildren()
    body.className = 'tk-body tk-' + state.tab
    if (state.tab === 'builder') renderBuilder()
    else if (state.tab === 'code') renderCode()
    else renderLaunch()
  }

  // Track whether the safety check was run, through the click itself.
  dlg.addEventListener('click', e => {
    const t = e.target
    if (t instanceof Element && t.closest('.tk-secondary')?.textContent === 'Run safety check') safetyShown = true
  }, true)

  resetBtn.onclick = () => {
    const tab = state.tab
    Object.assign(state, defaults(), { tab })
    safetyShown = false
    resetPool()
    setFeedback('Token reset to the starting setup.')
    render()
  }
  closeBtn.onclick = () => dlg.close()
  dlg.onclose = () => { dlg.remove(); if (openDlg === dlg) openDlg = null; onClose?.() }

  resetPool()
  render()
  document.body.append(dlg)
  dlg.showModal(); beginStandalonePractice('launchpad')
}
