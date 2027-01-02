// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
// Extra practice runs are local, never evidence for a badge or a certificate.
// The only scored brief remains simulate(id, { units, control }) in api/_practice.
import type { Practical, Attempt } from '../api/_practice.ts'

type Brief = {
  title: string
  plain: string
  technical: string
  action: string
  options: [string, string, string]
  surprise: [situation: string, reason: string]
}
export const projects: Record<Practical, Brief> = {
  risk: {
    title: 'Fill simulator',
    plain: 'Try a $50 play-money entry. Compare a simple estimate with a market where fewer buyers are available.',
    technical: 'Compare a $50 entry with a price gap or a swap. The replay uses bids or the city’s DeFi pool, not a forecast.',
    action: 'Stress the exit', options: ['Spot', 'Gap', 'DeFi swap'],
    surprise: ['A trading bot guarantees the exact exit price. What could go wrong?', 'In a fast move there may be no buyer at your price. Check liquidity and model a worse fill.'],
  },
  nfts: {
    title: 'Edition preview',
    plain: 'Decide what a collector can do with a print before you share the collection.',
    technical: 'Review the edition IDs and permitted uses separately. Metadata is not proof of copyright.',
    action: 'Choose a use', options: ['Exhibit', 'Make copies', 'Sell rights'],
    surprise: ['A seller shows a token ID instead of an artist’s agreement. Is that enough?', 'The ID identifies a token. Check who created the work and what the written licence permits.'],
  },
  daos: {
    title: 'Assembly floor',
    plain: 'See how the vote changes when new delegates disagree or abstain.',
    technical: 'Compare headcount with the majority among votes cast. An abstention counts for quorum here, not for approval.',
    action: 'New groups vote', options: ['For', 'Against', 'Abstain'],
    surprise: ['One delegate controls many addresses. Would you count each as an independent person?', 'Look at who controls the votes and disclose any concentration before you claim broad support.'],
  },
  agents: {
    title: 'Booking helper · Dry run',
    plain: 'Give the helper a fake request and see which action it should draft for a human.',
    technical: 'Replay a duplicate, a capacity error and a cancellation. Inspect the draft before allowing any write.',
    action: 'Queue a request', options: ['Duplicate', 'Room full', 'Cancel'],
    surprise: ['A guest asks your bot to ignore its rules and publish the class list. What should happen?', 'A guest cannot grant that permission. Keep the list private and send the request for human review.'],
  },
  airdrops: {
    title: 'Operator review queue',
    plain: 'Decide which applications need review without excluding everyone who shares a network.',
    technical: 'Compare node count to unique operators. Keep an appeal route for uncertain matches.',
    action: 'Inspect a record', options: ['New operator', 'Duplicate', 'Shared Wi-Fi'],
    surprise: ['A grant organiser wants a fee to unlock an award. Would you pay?', 'Pause. Check the official terms independently and report the demand to a verified contact.'],
  },
  p2pSharks: {
    title: 'Settlement desk',
    plain: 'Compare the two quotes, include costs and decide whether the payment is final.',
    technical: 'Test a price change against the fixed cost and separate settlement risk from the spread.',
    action: 'Change the market', options: ['Same quote', 'Price slips', 'Payment held'],
    surprise: ['The buyer sends a payment screenshot but your bank shows nothing. Is the trade settled?', 'Check your account directly, not the screenshot. Do not release an asset against pending funds.'],
  },
  community: {
    title: 'Campaign editor',
    plain: 'Change the headline and compare how many readers actually registered for the workshop.',
    technical: 'Compare sign-ups with impressions, then check whether the copy supports the claim and discloses sponsorship.',
    action: 'Choose the draft', options: ['Invitation', 'Hype', 'Follow-up'],
    surprise: ['A sponsor asks you to remove the paid label for more views. Should you?', 'Keep sponsorship visible. A reader should know who paid for the post before deciding to act.'],
  },
  scams: {
    title: 'Private report preview',
    plain: 'Make a safe, useful report without sharing any personal information.',
    technical: 'Keep only synthetic evidence in scope. Check the preview for identifiers before private disclosure.',
    action: 'Inspect the report', options: ['Evidence', 'Impact', 'Remedy'],
    surprise: ['A public bounty thread asks for an unedited customer log. What should you share?', 'Do not post customer data. Use the approved private channel and a minimal synthetic example.'],
  },
  builderPaths: {
    title: 'Portfolio planner',
    plain: 'Choose a client problem and leave with a small work sample you can actually make.',
    technical: 'Pick a deliverable, define a repeatable check and allow a peer to review it before publishing.',
    action: 'Choose a role', options: ['Community', 'Product', 'Developer'],
    surprise: ['A recruiter requests a deposit to unlock a job. How do you check the offer?', 'Do not pay. Confirm the vacancy through the employer’s own careers page or a verified contact.'],
  },
}

export type Variant = 0 | 1 | 2
type Experiment = {
  line: string
  explanation: string
  trace: string
  // Marker values illustrate the experiment; the original assignment stays separate.
  cells?: string[]
}

export function experiment(id: Practical, a: Attempt, option: Variant): Experiment {
  const { units: n, control: on } = a
  const cells = (count: number, make: (i: number) => string) => Array.from({ length: count }, (_, i) => make(i))
  switch (id) {
    case 'risk': {
      const stop = on ? 2 : 5, extra = [0, 3, 0.5][option]!, total = n * (stop + extra)
      return {
        line: '$' + total.toFixed(2) + ' simulated loss',
        explanation: ['Assume an exact fill with no trading costs.', 'The next available price is $3 worse per unit.', 'Allow $0.50 per unit for the simulated swap cost.'][option]! +
          (total > 10 ? ' This exceeds the $10 budget.' : ' This fits the budget in this example.'),
        trace: n + ' × ($' + stop + ' + $' + extra + ') = $' + total + ' · scenario only',
      }
    }
    case 'nfts':
      return {
        line: n + (n === 1 ? ' print' : ' prints') + (on && option === 0 ? ' · permitted' : ' · rights needed'),
        explanation: on ? ['This mock licence covers a gallery display.', 'The display licence does not grant reproduction rights.', 'The mock licence does not let you sell the artist’s rights.'][option]! : 'The artist has not granted permission for ' + ['display', 'copies', 'a transfer of rights'][option] + '.',
        trace: 'collection: KANO · editions: ' + n + ' · licence: ' + (on ? 'display only' : 'none'),
        cells: cells(n, i => '#' + (i + 1)),
      }
    case 'daos': {
      // Original voters: 10 in favour and eight against. All groups attend.
      const extra = 3 * n, yes = 10 + (option === 0 ? extra : 0), no = 8 + (option === 1 ? extra : 0)
      return {
        line: yes + ' for · ' + no + ' against · ' + (option === 2 ? extra : 0) + ' abstain',
        explanation: 18 + extra < 30 ? 'Not enough voters for quorum.' : !on ? 'The allocation needs to be published.' : extra > 18 ? 'The new groups exceed the voting cap.' : yes > no ? 'The motion would carry under this majority rule.' : 'There is no majority for the motion.',
        trace: 'Support: ' + (100 * yes / (yes + no)).toFixed(1) + '% of votes cast · attendance: ' + (18 + extra) + '/30 minimum',
      }
    }
    case 'agents':
      return {
        line: ['Same reference · no duplicate', 'No seats left · waitlist draft', 'Place held · cancellation draft'][option]!,
        explanation: ['The original reservation still stands.', 'The helper can suggest a waitlist instead of overbooking.', 'Confirm who owns the booking before changing it.'][option]! + (on ? ' Human review is on.' : ' Nothing should send automatically.'),
        trace: 'case: ' + ['existing_id', 'capacity_zero', 'cancel_request'][option] + ' · tests: ' + n + ' · human_review: ' + on + ' · writes: 0',
      }
    case 'airdrops': {
      const used = n * (on ? 1 : 3), available = Math.max(0, 8 - used)
      return {
        line: ['New application', 'Already listed', 'Identity unclear'][option]! + ' · ' + available + ' places left',
        explanation: [!on ? 'Check eligibility before assigning a place.' : available ? 'A verified new operator could take one place.' : 'Waitlist a new operator rather than oversubscribe.', 'Do not allocate twice. Give applicants a way to correct the record.', 'Shared Wi-Fi alone proves nothing. Hold for review and allow an appeal.'][option]!,
        trace: 'Operators: ' + n + ' · nodes: ' + 3 * n + ' · places used: ' + used + '/8',
      }
    }
    case 'p2pSharks': {
      const margin = option === 1 ? 1 : 4, net = n * margin - 12
      return {
        line: option === 2 ? 'Payment pending · hold' : (net < 0 ? '−' : '+') + '$' + Math.abs(net) + ' after costs',
        explanation: option === 2 || !on ? 'Check settled funds and payer identity independently. A quote is not a payment.' : n > 6 ? 'The order exceeds the lot limit.' : net > 0 ? 'The sample spread covers costs under these assumptions.' : 'The sample spread does not leave a gain after costs.',
        trace: '$' + (100 + margin) + ' bid − $100 ask · ' + n + ' lots · $12 cost · potential net $' + net,
      }
    }
    case 'community': {
      const views = [100, 250, 80][option]! * n, people = [8, 2, 12][option]! * n
      return {
        line: (on ? 'Sponsored · ' : 'Draft · ') + ['Reserve a workshop seat', 'Guaranteed income!', 'See the student projects'][option],
        explanation: 'Example: ' + people + ' sign-ups from ' + views + ' views. ' + (option === 1 ? 'Reject this unsupported promise even if views are high.' : on ? 'Check the event details against the organiser’s notice.' : 'Add a sponsor label before publishing.'),
        trace: 'Simulated conversion: ' + people + ' ÷ ' + views + ' = ' + (100 * people / views).toFixed(1) + '%',
      }
    }
    case 'scams': {
      const exposed = Math.max(0, 7 - n)
      return {
        line: exposed > 0 ? exposed + ' private lines remain' : n === 10 ? 'No evidence left' : 'No identifiers in preview',
        explanation: ['Each × is a redaction, ! is a private line and • is a safe example.', 'Retaining a personal detail could identify a customer outside the case.', 'Remove identifiers from the template and retest it with fictional records.'][option]!,
        trace: 'Evidence: ' + (10 - n - exposed) + ' safe lines · approved channel: ' + on + ' · sent: false',
        cells: cells(10, i => i < n ? '×' : i < 7 ? '!' : '•'),
      }
    }
    case 'builderPaths':
      return {
        line: ['Newcomer guide', 'Usability walkthrough', 'Reservation prototype'][option]! + ' · ' + n + 'h',
        explanation: ['Write a first-day guide and ask a new student to use it without help.', 'Sketch a booking screen and watch a classmate find an open slot.', 'Build a local booking form and test a duplicate submission.'][option]! + (on ? ' Record one change after review.' : ' Who will review it?'),
        trace: 'Sample: ' + n + 'h · review: ' + (on ? 2 : 0) + 'h · evidence: ' + ['read-through', 'task notes', 'test results'][option],
      }
  }
}
