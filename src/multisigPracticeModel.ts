// Safe-style multisig practice model. Pure state, play money only.
// No keys, signatures, providers or network requests are created.
export type SafeProposal = {
  id: number
  to: string
  amount: number
  asset: string
  note: string
  approvals: number[]
  malicious: boolean
  status: 'pending' | 'executed' | 'rejected'
  when: string
}
export type SafeState = {
  treasury: number
  mode: '2of3' | '3of5'
  proposals: SafeProposal[]
  nextId: number
  seq: number
}
export const SAFE_START_TREASURY = 25000
export const SAFE_OWNERS = ['You (Owner 1)', 'Co-Founder (Owner 2)', 'Treasury Ops (Owner 3)', 'Advisor (Owner 4)', 'Backup Key (Owner 5)']
export const startSafe = (): SafeState => ({ treasury: SAFE_START_TREASURY, mode: '2of3', proposals: [], nextId: 1, seq: 0 })
export const ownerCount = (s: SafeState) => (s.mode === '2of3' ? 3 : 5)
export const threshold = (s: SafeState) => (s.mode === '2of3' ? 2 : 3)
export const owners = (s: SafeState) => SAFE_OWNERS.slice(0, ownerCount(s))
export const ready = (s: SafeState, p: SafeProposal) => !p.malicious && p.approvals.length >= threshold(s)
const stamp = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

/** Propose a play transfer. Owner 1 signs it straight away, so it starts at 1 of the threshold. */
export function propose(s: SafeState, to: string, amount: number, asset: string, note: string): [SafeState, string] {
  const recipient = to.trim()
  if (!recipient) return [s, 'Choose who receives the play transfer.']
  if (!Number.isSafeInteger(amount) || amount < 1) return [s, 'Enter a whole play amount of 1 or more.']
  if (amount > s.treasury) return [s, 'That is more than the Safe treasury holds. Nothing was proposed.']
  const p: SafeProposal = { id: s.nextId, to: recipient, amount, asset, note: note.trim().slice(0, 60), approvals: [0], malicious: false, status: 'pending', when: stamp() }
  return [{ ...s, proposals: [p, ...s.proposals], nextId: s.nextId + 1 }, 'Proposal #' + p.id + ' created and signed by You (Owner 1). It waits in the Pending Queue for more approvals.']
}

export function approve(s: SafeState, id: number, owner: number): [SafeState, string] {
  const p = s.proposals.find(x => x.id === id)
  if (!p || p.status !== 'pending') return [s, 'That proposal is no longer pending.']
  if (p.malicious) return [s, 'Owners refused to approve the suspicious proposal. Reject it instead.']
  if (owner < 0 || owner >= ownerCount(s)) return [s, 'That owner is not part of this Safe.']
  if (p.approvals.includes(owner)) return [s, SAFE_OWNERS[owner] + ' already approved proposal #' + id + '.']
  const approvals = [...p.approvals, owner]
  const next = { ...s, proposals: s.proposals.map(x => (x === p ? { ...p, approvals } : x)) }
  const need = threshold(s)
  return [next, approvals.length >= need
    ? SAFE_OWNERS[owner] + ' approved. Proposal #' + id + ' has ' + approvals.length + '/' + need + ' and is ready to execute.'
    : SAFE_OWNERS[owner] + ' approved. Proposal #' + id + ' has ' + approvals.length + '/' + need + ' signatures.']
}

export function reject(s: SafeState, id: number): [SafeState, string] {
  const p = s.proposals.find(x => x.id === id)
  if (!p || p.status !== 'pending') return [s, 'That proposal is no longer pending.']
  return [{ ...s, proposals: s.proposals.map(x => (x === p ? { ...p, status: 'rejected' as const } : x)) },
    p.malicious ? 'Suspicious proposal #' + id + ' rejected. The treasury is safe because one stolen key was never enough.' : 'Proposal #' + id + ' rejected. No play funds moved.']
}

export function execute(s: SafeState, id: number): [SafeState, string] {
  const p = s.proposals.find(x => x.id === id)
  if (!p || p.status !== 'pending') return [s, 'That proposal is no longer pending.']
  if (!ready(s, p)) return [s, 'Blocked. Proposal #' + id + ' has ' + p.approvals.length + '/' + threshold(s) + ' signatures, so the threshold is not met.']
  if (p.amount > s.treasury) return [s, 'The Safe treasury no longer holds enough play funds for proposal #' + id + '.']
  return [{ ...s, treasury: s.treasury - p.amount, proposals: s.proposals.map(x => (x === p ? { ...p, status: 'executed' as const, when: stamp() } : x)) },
    'Executed proposal #' + id + '. ' + p.amount.toLocaleString('en-US') + ' play ' + p.asset + ' moved to ' + p.to + '.']
}

/** A thief holding one owner key proposes to drain the treasury and signs with that single key. */
export function hackAttempt(s: SafeState): [SafeState, string] {
  const existing = s.proposals.find(p => p.malicious && p.status === 'pending')
  if (existing) return [s, 'The stolen key proposal #' + existing.id + ' is still blocked at 1/' + threshold(s) + ' signatures.']
  const p: SafeProposal = { id: s.nextId, to: 'Unknown attacker wallet', amount: s.treasury, asset: 'USDC', note: 'Drain treasury', approvals: [2], malicious: true, status: 'pending', when: stamp() }
  return [{ ...s, proposals: [p, ...s.proposals], nextId: s.nextId + 1 },
    'Blocked (' + p.approvals.length + '/' + threshold(s) + ' signatures, threshold not met). One stolen owner key cannot move the treasury.']
}

export function setMode(s: SafeState, mode: SafeState['mode']): SafeState {
  return { ...s, mode }
}
