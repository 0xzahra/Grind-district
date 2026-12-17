// Local counterfactuals only. No score, account, model request, wallet or write.
// Keep the graded plan in api/_practice separate from everything in this file.
import type { Attempt, Practical } from '../api/_practice.ts'
import { minOut, swapQuote } from './defiCore.ts'
import type { Variant } from './labScenarios.ts'

export const replayActions: Record<Practical, string> = {
  risk: 'Try a thinner market',
  nfts: 'Add a delivery cost',
  daos: 'Remove one delegation',
  agents: 'Replay the request',
  airdrops: 'Review the appeal',
  p2pSharks: 'Raise the fixed cost',
  community: 'Check attendance',
  scams: 'Review the revised log',
  builderPaths: 'Shorten the week',
}

const money = (n: number) => '$' + n.toFixed(2)
const budget = (loss: number) => loss > 10 ? 'Over the $10 limit.' : 'Within the $10 limit.'

/** Walk the fictional bids until the order fills or the book runs out.
 * Never value an unfilled unit at zero or count it as a closed position. */
export function walkBids(units: number, best: number) {
  const fills: string[] = []
  let remaining = units, proceeds = 0
  for (const discount of [0, 1, 3]) {
    if (!remaining) break
    const qty = Math.min(2, remaining), price = best - discount
    fills.push(qty + ' × $' + price)
    proceeds += qty * price
    remaining -= qty
  }
  return { remaining, proceeds, fills }
}

/** Quote, set a 1% minimum on the original output, then reprice against a
 * smaller pool at the same reference price. Reuse the in-game DeFi desk. */
export function repricePool(units: number, price: number) {
  const initial = swapQuote(units, price, 1, 50_000)
  const floor = minOut(initial.out, 1)
  const updated = swapQuote(units, price, 1, 20_000)
  return { initial, floor, updated, filled: updated.out >= floor }
}

// The trade breakdown is an optional explanation of this device's arithmetic. Both
// execution paths use the same fictional entry, target and number of units.
// No prediction, network request, real transaction or change in eligibility.
type Breakdown = {
  headline: string
  rows: [label: string, amount: string][]
  reason: string
  comparison: string
}
type Replay = { line: string; explanation: string; trace: string; breakdown?: Breakdown }

function exitReplay({ units: n, control }: Attempt, option: Variant): Replay {
  const entry = 50, target = entry - (control ? 2 : 5)
  const price = target - (option === 1 ? 3 : 0)
  const { remaining, proceeds, fills } = walkBids(n, price)
  const sold = n - remaining, onFills = sold * entry - proceeds
  const { initial, floor, updated, filled } = repricePool(n, target)
  if (option === 2) {
    const loss = entry * n - updated.out
    const impact = target * n - updated.feeUsd - updated.out
    return {
      line: filled ? money(loss) + ' simulated loss' : 'Swap blocked · no fill',
      explanation: 'A smaller pool offers ' + money(updated.out) + ' instead of ' + money(initial.out) +
        '. The minimum is ' + money(floor) + '. ' + (filled ? budget(loss) : 'All units stay open.'),
      trace: n + ' × $' + entry + ' entry · $' + target + ' pool price · depth $50k → $20k · quoted fee ' + money(updated.feeUsd) +
        ' · price impact ' + (updated.impact * 100).toFixed(2) + '% · minimum 99% of initial quote · no gas',
      breakdown: {
        headline: filled ? 'The whole swap clears' : 'The minimum stops the swap',
        rows: [
          ['Original pool quote', money(initial.out)],
          ['Minimum (99%)', money(floor)],
          ['Smaller pool quote', money(updated.out)],
          [filled ? 'Above minimum' : 'Below minimum', money(Math.abs(updated.out - floor))],
        ],
        reason: 'The flat estimate is replaced by a ' + money(updated.feeUsd) + ' fee and ' + money(impact) +
          ' of price impact in the quote. ' + (filled
            ? 'The 1% limit protects the quoted output, not the $10 loss budget.'
            : 'Nothing sells. The quoted fee is not charged. This example excludes gas.'),
        comparison: 'With the same exit target, the spot book fills ' + sold + '/' + n +
          '. A book can fill in parts. This pool accepts the entire swap or none of it.',
      },
    }
  }
  const expected = sold * (entry - target)
  const gap = sold * (target - price), depth = sold * price - proceeds
  return {
    line: sold + '/' + n + ' sold · ' + money(onFills) + ' loss on fills',
    explanation: 'Buyers take up to two units at each price. The average is ' + money(proceeds / sold) +
      ' per unit. ' + (remaining ? remaining + ' still open. The final loss is unknown.' : budget(onFills)),
    trace: 'Entry $' + entry + ' · exit target $' + target + (option === 1 ? ' · $3 gap' : '') +
      ' · ' + fills.join(' + ') + ' = ' + money(proceeds) + ' · no fee',
    breakdown: {
      headline: remaining ? 'Only part of the order sold' : onFills > 10 ? 'Over the $10 limit' : onFills === 10 ? 'Exactly at the $10 limit' : 'Inside the $10 limit',
      rows: [
        ['Planned loss on ' + sold + (sold === 1 ? ' unit' : ' units'), money(expected)],
        ['Gap below target', money(gap)],
        ['Lower bids', money(depth)],
        ['Loss on fills', money(onFills)],
      ],
      reason: (gap ? 'The first bid is $3 below the exit target.' : 'The first bid matches the exit target.') +
        (depth ? ' After two units, the next buyers pay less.' : ' The first buyer takes the whole order.') +
        (remaining ? ' Unsold units are not included in this loss.' : ''),
      comparison: 'At the original target, the smaller pool ' + (filled ? 'fills the whole swap.' : 'rejects the whole swap.') +
        ' It compares one quote against a minimum instead of filling each bid separately.',
    },
  }
}

export function replay(id: Practical, a: Attempt, option: Variant): Replay {
  const { units: n, control: on } = a
  switch (id) {
    case 'risk': return exitReplay(a, option)
    case 'nfts': {
      const cost = 4 * n + (on ? 5 : 0)
      const licensed = on && option === 0
      return {
        line: cost + '/20 credits · ' + (licensed ? 'display allowed' : 'permission missing'),
        explanation: 'Delivery adds one credit per print. ' + (!licensed
          ? 'A delivery fee cannot buy the missing rights.'
          : cost > 20 ? 'The prints are licensed, but delivery breaks the budget. Try collecting them locally.'
            : n < 4 ? 'The exhibition still needs four prints.' : 'The display and delivery fit the brief.'),
        trace: n + ' × (3 print + 1 delivery) + ' + (on ? 5 : 0) + ' licence · use: ' + ['display', 'copy', 'transfer'][option],
      }
    }
    case 'daos': {
      const extra = 3 * (n - 1), total = 18 + extra
      const yes = 10 + (option === 0 ? extra : 0), no = 8 + (option === 1 ? extra : 0)
      return {
        line: total + ' present · ' + yes + ' for · ' + no + ' against',
        explanation: 'One group of three leaves. ' + (total < 30 ? 'Too few members remain for the vote to count.'
          : !on ? 'Publish the allocation before a decision.' : extra * 2 > total ? 'New groups still hold over half the votes.'
            : yes > no ? 'The motion passes. Abstentions count for attendance only.' : 'Support does not exceed opposition.'),
        trace: (total - yes - no) + ' abstain · turnout ' + total + '/30 required · new voting power ' + (100 * extra / total).toFixed(1) + '%',
      }
    }
    case 'agents': {
      // All retries use one synthetic reference. A repeated cancellation or
      // waitlist request must never create a second draft.
      const pending = new Set<string>()
      const action = ['keep booking', 'waitlist', 'cancellation'][option]!
      for (let i = 0; i < n; i++) if (option !== 0) pending.add(action + ':campus-01')
      return {
        line: n + (n === 1 ? ' retry · ' : ' retries · ') + (pending.size ? '1 draft' : '0 drafts') + ' · 0 sent',
        explanation: option === 0 ? 'This booking already exists. Ignore every retry.'
          : 'The helper keeps just one ' + action + ' draft for the same booking. ' +
            (on ? 'It is waiting for a person to review.' : 'Without review it must stay blocked.'),
        trace: 'booking: campus-01 · action: ' + action + ' · suppressed: ' + (n - pending.size) + ' · review: ' + on + ' · writes: 0',
      }
    }
    case 'airdrops': {
      const distinct = option !== 1
      const seats = Math.min(8, n + Number(distinct)), waiting = Math.max(0, n + Number(distinct) - seats)
      return {
        line: seats + '/8 seats · ' + waiting + ' waiting',
        explanation: ['Review confirms a new independent operator.', 'The appeal confirms an existing operator. Keep one place only.',
          'Review confirms two people share a network. Shared Wi-Fi is not proof of abuse.'][option] + (on ? '' : ' This preview assumes individual checks first.'),
        trace: n + ' existing operators + ' + Number(distinct) + ' verified new · 3 nodes each · 1 seat each · no grants sent',
      }
    }
    case 'p2pSharks': {
      const gross = (option === 1 ? 1 : 4) * n
      const net = gross - 20, held = option === 2 || !on
      return {
        line: held ? 'Hold · payment not confirmed' : n > 6 ? 'Hold · over the lot limit'
          : (net < 0 ? '−' : '') + money(Math.abs(net)) + ' after costs',
        explanation: 'Costs rise from $12 to $20. ' + (held ? 'An attractive quote cannot replace verified settlement.'
          : n > 6 ? 'The order is too large for the desk.' : net === 0 ? 'The spread now only covers costs.'
            : net < 0 ? 'The costs are larger than the spread.' : 'This fictional quote still covers the costs.'),
        trace: 'Quoted spread $' + gross + ' − $20 = ' + (net < 0 ? '−' : '') + money(Math.abs(net)) + ' · no transfer',
      }
    }
    case 'community': {
      const views = [100, 250, 80][option]! * n
      const signed = [8, 2, 12][option]! * n, attended = [6, 1, 5][option]! * n
      return {
        line: attended + ' attended · ' + (signed - attended) + ' no-shows',
        explanation: 'Out of ' + signed + ' sign-ups, ' + (100 * attended / signed).toFixed(0) + '% attended. ' +
          (option === 1 ? 'Reject a misleading headline regardless of views.' : on ? 'Compare the invitation with the follow-up.' : 'Disclose the sponsor first.'),
        trace: 'Mock attendance per view: ' + attended + ' ÷ ' + views + ' = ' + (100 * attended / views).toFixed(1) + '%',
      }
    }
    case 'scams': {
      const privateLines = Math.max(0, 8 - n), safe = 10 - n - privateLines
      return {
        line: privateLines + ' private · ' + safe + ' safe lines left',
        explanation: 'Line eight now contains an identifier. ' + (privateLines ? 'Redact it before sharing.' : !safe
          ? 'Preserve a fictional example so reviewers have evidence.' : !on ? 'Choose the approved private channel.'
            : ['Only fictional evidence remains.', 'No customer details are needed to describe the impact.', 'Suggest a review of the reporting template.'][option]),
        trace: n + ' hidden · channel: ' + (on ? 'private' : 'not chosen') + ' · sent: false',
      }
    }
    case 'builderPaths': {
      const total = n + (on ? 2 : 0)
      return {
        line: total + '/6 hours · ' + ['Newcomer guide', 'Usability notes', 'Booking prototype'][option],
        explanation: 'You lose one hour. ' + (!on ? 'Leave time for someone to check your work.' : n < 4 ? 'The sample needs four hours.'
          : total > 6 ? 'Trim the scope, not the review.' : 'For your CV, show ' + ['a reader’s edit', 'one task you improved', 'a test you ran'][option] + ' as practice, not employment.'),
        trace: n + 'h build + ' + (on ? 2 : 0) + 'h review · ' + (6 - total) + 'h spare · no CV edit',
      }
    }
  }
}
