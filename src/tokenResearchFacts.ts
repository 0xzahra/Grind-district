/** Invented classroom snapshots. No quotes, mints or liquidity pools are fetched. */
export type TokenSample = {
  name: string
  price: number
  circulating: number
  total: number
  max: number | null
  depth: number
  unlock: { units: number; inDays: number; allocation: string }
  mint: string | null
  freeze: string | null
  audit: { reviewer: string; scope: string; version: string; exclusions: string } | null
}

export const tokenSamples = [
  {
    name: 'Canopy Pass', price: .25, circulating: 2_000_000, total: 8_000_000, max: null, depth: 86_000,
    unlock: { units: 1_200_000, inDays: 30, allocation: 'Team vesting' },
    mint: 'Project multisig', freeze: 'Operations signer',
    audit: { reviewer: 'Lantern Review', scope: 'Vesting program', version: 'v1', exclusions: 'Token permissions, liquidity pool and later versions' },
  },
  {
    name: 'Jetty Credit', price: .25, circulating: 6_000_000, total: 9_000_000, max: 9_000_000, depth: 3_500,
    unlock: { units: 300_000, inDays: 60, allocation: 'Community treasury' },
    mint: null, freeze: null, audit: null,
  },
] as const satisfies readonly TokenSample[]

export const marketCap = (sample: TokenSample) => sample.price * sample.circulating
// This lab uses known maximum supply. Some providers use total supply instead.
export const fdvAtMax = (sample: TokenSample) => sample.max === null ? null : sample.price * sample.max
export const unlockShare = (sample: TokenSample) => sample.unlock.units / sample.circulating

export type ResearchOption = { label: string; evidence: string; correct?: true }
export type ResearchQuestion = { title: string; brief: string; lens: 'market' | 'evidence'; options: readonly ResearchOption[] }

export const researchQuestions: readonly ResearchQuestion[] = [
  {
    title: 'Same price. Same size?',
    brief: 'Both tokens cost $0.25 in the snapshot. What is Jetty Credit’s circulating market cap?',
    lens: 'market',
    options: [
      { label: '$2.25 million. Multiply by the maximum supply.', evidence: 'That is the lab’s FDV, not the circulating market cap. Use the 6 million already in circulation.' },
      { label: '$1.5 million. Multiply by the circulating supply.', evidence: '$0.25 × 6 million = $1.5 million. At the same price, Canopy’s smaller circulating supply puts its market cap at $500,000.', correct: true },
      { label: '$500,000. Same price means the same market cap.', evidence: 'That is Canopy’s market cap. Price is only half the calculation; the circulating supplies are different.' },
    ],
  },
  {
    title: 'Leave a blank where the facts stop',
    brief: 'Canopy says 20 million is its target, but the evidence does not show an enforced maximum. What goes in the FDV field?',
    lens: 'market',
    options: [
      { label: '$5 million. Treat the team’s target as a hard cap.', evidence: 'A target is not an enforced cap. It might support a separately labelled what-if, not an FDV based on a known maximum.' },
      { label: '$2 million. Use the 8 million already issued.', evidence: 'Some data providers use total supply. This lab uses known max supply, so replacing it with total would change the meaning of the number.' },
      { label: 'Unavailable. Keep the max-supply assumption explicit.', evidence: 'Canopy’s current total supply and market cap are known. Its max-supply FDV is not. Jetty’s known max gives $0.25 × 9 million = $2.25 million.', correct: true },
    ],
  },
  {
    title: 'Read the permissions, not the badge',
    brief: 'Canopy has a published sample report. Jetty has removed its mint and freeze authorities. Which note is supported?',
    lens: 'evidence',
    options: [
      { label: 'Canopy’s token permissions and pool are cleared by the report.', evidence: 'The report reviewed vesting program v1. It did not cover the token permissions or the pool. Check scope and version before citing an audit.' },
      { label: 'Canopy retains two controls. Jetty removes those controls, not every risk.', evidence: 'Canopy’s mint authority can increase supply; its freeze authority can freeze individual token accounts. Jetty revoked both in this snapshot, but liquidity, supply concentration and audit evidence remain separate questions.', correct: true },
      { label: 'Jetty’s revoked authorities prove the entire project is safe.', evidence: 'They narrow the permissions on this mint. They do not prove the pool has depth or that the project’s other contracts have been audited.' },
    ],
  },
  {
    title: 'Put the unlock in perspective',
    brief: 'Canopy is scheduled to unlock 1.2 million units in 30 days. Jetty shows just $3,500 of nearby buy-side depth. What can you write?',
    lens: 'market',
    options: [
      { label: 'The unlock is 60% of Canopy’s current float. Jetty has thinner depth.', evidence: 'Divide 1.2 million by today’s 2 million circulating: 60%. It is a comparison, not a forecast of circulation or selling. Jetty’s market cap is larger here, but its shallow depth could mean more price impact.', correct: true },
      { label: 'Canopy’s price must fall by 60% at the unlock.', evidence: 'The 60% compares token quantities. An unlock makes tokens eligible to move; it does not tell you who sells or where the price goes.' },
      { label: 'Jetty’s $1.5 million market cap means that much cash is available.', evidence: 'Market cap is a multiplication, not a pool of cash. Inspect market depth separately to understand the amount available near the quoted price.' },
    ],
  },
]
