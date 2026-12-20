type Space = { id: string; name: string; line: string; icon: string }
export const playgroundSpaces: Space[] = [
  { id: 'trading', name: 'Trading', line: 'Compare Spot, Perps and DeFi with play money.', icon: 'trading' },
  { id: 'wallets', name: 'Wallets', line: 'Practice sending, receiving and app approvals safely.', icon: 'wallet' },
  { id: 'nft', name: 'NFT Marketplace', line: 'Browse items, then try a buy, list or offer.', icon: 'nft' },
  { id: 'launchpad', name: 'Token Studio', line: 'Token creation and tokenomics: build, read the code and test a launch.', icon: 'launch' },
  { id: 'agents', name: 'AI Agents', line: 'Practice LLM ranking, hallucination checks, rubrics and agent review.', icon: 'agents' },
  { id: 'vibe', name: 'Vibe Coding', line: 'Fix a sample app and rehearse publishing without spending credits.', icon: 'vibe' },
  { id: 'dao', name: 'DAO', line: 'Vote on a practice proposal and see the tally.', icon: 'dao' },
  { id: 'brand', name: 'Personal Brand', line: 'Shape a short profile bio people understand.', icon: 'brand' },
  { id: 'scamInbox', name: 'Scam Inbox', line: 'Check a familiar invite, a paid offer and a wallet permission.', icon: 'bounty' },
  { id: 'bounty', name: 'Bug Bounty', line: 'Report a practice bug safely and privately.', icon: 'bounty' },
  { id: 'airdrop', name: 'Airdrop Farming', line: 'Spot a fake claim page before you connect.', icon: 'airdrop' },
  { id: 'p2p', name: 'P2P', line: 'Check payment before releasing escrow.', icon: 'p2p' },
  { id: 'arbitrage', name: 'Arbitrage', line: 'Compare two prices and subtract the fees.', icon: 'arb' },
  { id: 'contracts', name: 'Smart Contracts', line: 'See what a contract does before approving.', icon: 'contract' },
]
