// Real-time, context-aware Playground mentor lines for Zahra.
// It watches which practice space is open and what the player just did,
// rotates through varied lines so the same line never plays twice in a row,
// and offers a gentle nudge when the player pauses.

export type MentorKind = 'enter' | 'action' | 'win' | 'miss' | 'idle' | 'hint'

type Bank = Partial<Record<MentorKind, string[]>>

const spaces: Record<string, Bank> = {
  home: {
    enter: [
      'Welcome to the Playground. Tap any card to start, and nothing here uses real money.',
      'Pick whatever looks interesting. You can come back to all spaces anytime.',
      'Start with Chart Lab if you like charts, or Wallets if you want to try sending first.',
    ],
    idle: [
      'Take your time. Chart Lab, Wallets and Trading at the top are good first picks.',
      'Still looking? Every space below opens a short practice you can tap through.',
    ],
    hint: [
      'New here? Open Chart Lab and tap a candle to see its prices.',
      'If you want to practise wallets, tap Wallets and try Receive first.',
    ],
  },
  careerReality: { enter: ['Welcome to Career Reality Lab. Read each fictional file before deciding.'], idle: ['Compare the evidence and select a responsible action. No money is at risk.'], hint: ['Attention, funding and revenues are not the same thing as verified cash or safety.'] },
  chart: {
    enter: [
      'This is Chart Lab. Each red or green candle is one slice of time on the chart.',
      'Chart Lab is open. Green means the price went up in that candle, red means it went down.',
    ],
    idle: [
      'Try tapping one candle. Its open, high, low and close will show up.',
      'Want to see how a chart builds? Start Bar Replay and watch the candles form one by one.',
      'Switching timeframes changes how much time each candle covers. Try 1h, then 1D.',
    ],
    hint: [
      'Tap a candle to read its prices, or press Play in Bar Replay to watch it form.',
      'Turn on Volume below the chart to see how busy each candle was.',
    ],
  },
  wallets: {
    enter: [
      'This is the practice wallet. Nothing here touches a real account or real funds.',
      'Wallets are open. Receive shows your practice address, and Send lets you try a transfer.',
    ],
    idle: [
      'Try the Send tab and look at the fee before you confirm anything.',
      'Connected apps shows which apps you allowed. You can practise removing access there.',
    ],
    hint: [
      'Before any send, check the recipient, the amount and the fee on the review screen.',
      'On a cold wallet, only approve if the device screen matches what your phone shows.',
    ],
  },
  trading: {
    enter: [
      'Trading has three parts. Spot buys the coin itself, Perps bet on the price, and DeFi runs on apps.',
      'Pick Spot, Perps or DeFi and try one small practice action.',
    ],
    idle: [
      'Not sure where to start? Spot is the simplest, you just buy or sell play coins.',
      'Try comparing a Spot buy with a Perps position to see how they differ.',
    ],
    hint: [
      'Spot means you own the coin. Perps means you hold a contract on its price, often with leverage.',
      'In DeFi, look at what goes into a pool and what you get back when you remove it.',
    ],
  },
  spot: {
    action: ['You bought play coins on Spot, so those coins are yours to hold or sell.'],
    idle: ['Tap Buy or Sell and watch your play balance change.'],
    hint: ['Spot is simple ownership. Buy low is the hope, but prices can fall too.'],
  },
  perps: {
    action: ['That was a Perps practice position. Leverage makes both gains and losses bigger.'],
    idle: ['Change the leverage and see how the liquidation price moves closer.'],
    hint: ['Higher leverage means a smaller price move can wipe out the position.'],
  },
  defi: {
    action: ['Nice, you tried a DeFi action with play money.'],
    idle: ['Try adding to the pool, then remove it and compare what comes back.'],
    hint: ['Pools pay fees to people who add funds, but prices moving apart can cost you.'],
  },
  nft: {
    enter: ['This is a practice NFT marketplace. Browse the items, open one, then try a play-money offer.'],
    idle: ['Tap an item to see its details before you buy or make an offer.'],
    hint: ['Check the price and the traits before you buy. An offer lets the seller decide.'],
  },
  launchpad: {
    enter: ['Here you can sketch a practice token. Give it a name, a supply and a lock-up.'],
    idle: ['Try changing the supply and see how it changes the story of your token.'],
    hint: ['A locked supply means some tokens cannot be sold right away, which builds trust.'],
  },
  agents: {
    enter: ['AI agents can do tasks for you. Here you decide what they are allowed to do.'],
    idle: ['Give the agent a task, then choose whether it needs your approval first.'],
    hint: ['Keep a person approving anything that sends or spends. Never share a wallet key with an agent.'],
  },
  vibe: {
    enter: ['Vibe coding means describing what you want and letting AI draft the code.'],
    idle: ['Write a short idea and see a draft. Then check it before you trust it.'],
    hint: ['Always test an AI draft. It can look right and still have mistakes.'],
  },
  dao: {
    enter: ['A DAO lets members vote on decisions together.'],
    idle: ['Cast a practice vote and see how the tally changes.'],
    hint: ['Check how many votes each member holds. A few big holders can decide the result.'],
  },
  brand: {
    enter: ['Your profile is often the first thing people see. Try shaping a short bio.'],
    idle: ['Pick a bio style and see how it reads to someone new.'],
    hint: ['Say what you do and what you can help with in one clear line.'],
  },
  bounty: {
    enter: ['Bug bounty hunters report security problems privately to the team.'],
    idle: ['Choose where to send the practice report. Private is the safe choice.'],
    hint: ['Never post a security bug in a public chat. Report it privately and keep data out.'],
  },
  airdrop: {
    enter: ['Airdrops give free tokens, and scammers copy them. Practise spotting the fake.'],
    idle: ['Look at each claim page and decide if it looks safe.'],
    hint: ['A real airdrop never asks for your recovery phrase or an unlock fee.'],
  },
  p2p: {
    enter: ['P2P trading is buying from another person, with the platform holding the crypto in escrow.'],
    idle: ['Check the practice payment before you release anything.'],
    hint: ['Only release escrow after you see the money in your own account, not from a screenshot.'],
  },
  arbitrage: {
    enter: ['Arbitrage means buying where it is cheaper and selling where it is higher.'],
    idle: ['Compare the two practice prices and subtract the fees.'],
    hint: ['A gap only counts as profit after fees. Small gaps can disappear quickly.'],
  },
  contracts: {
    enter: ['Smart contracts are programs that run on a blockchain. You do not need to code to use them.'],
    idle: ['Read what a contract does, then look at the transaction steps below.'],
    hint: ['Before you approve a contract, check what it can access and what it will do.'],
  },
}

const generic: Record<MentorKind, string[]> = {
  enter: ['Take a look around and tap whatever you want to try.'],
  action: [
    'Good, keep going and see what changes.',
    'That worked. Try the next option and compare.',
    'Nice try. Notice what changed on the screen.',
  ],
  win: [
    'That is it. You got that one right.',
    'Well done, that was the safe choice.',
    'Yes, that is how it should go.',
  ],
  miss: [
    'Not quite, but that is what practice is for. Look again and try another option.',
    'Close. Check the details once more before you choose.',
    'That one was risky. See if another option looks safer.',
  ],
  idle: ['Still thinking? Tap Hint if you want a pointer.'],
  hint: ['Look at what is on screen and try one small action.'],
}

export function createMentor() {
  const cursor = new Map<string, number>()
  const history: string[] = []
  let last = ''
  let space = 'home'

  const pick = (lines: string[], key: string) => {
    if (!lines.length) return ''
    let i = cursor.get(key) ?? 0
    for (let n = 0; n < lines.length; n++) {
      const line = lines[(i + n) % lines.length]
      if (line !== last) { cursor.set(key, i + n + 1); return line }
    }
    return lines[i % lines.length]
  }

  return {
    get space() { return space },
    get history() { return history.slice() },
    setSpace(next: string) { space = next },
    line(kind: MentorKind, overrideSpace?: string) {
      const key = overrideSpace ?? space
      const bank = spaces[key] ?? {}
      const lines = bank[kind] ?? (kind === 'hint' ? bank.idle : undefined) ?? generic[kind]
      const text = pick(lines, key + ':' + kind)
      last = text
      history.push(text)
      return text
    },
  }
}
