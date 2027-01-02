// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
import type { SkillId } from './logic.ts'

// English visual prompts for the existing Campus path at fa8f14a91d11.
// These are original opening examples. They do not add teaching chapters,
// replace lesson narration, or supply the wording/answers of graded checks.
export type LessonOpeningScene = 'device' | 'notice' | 'exchange' | 'group' | 'measure' | 'verify'
export type LessonOpening = {
  readonly scene: LessonOpeningScene
  readonly subject: string
  readonly change: string
  readonly decision: string
  readonly status?: string
  readonly chart?: true
}

type OpeningLessonId = Exclude<SkillId, 'w1Boss' | 'marketing'>

export const lessonOpenings = {
  corporateRecords: { scene: 'verify', subject: 'A company reports a ₦15m profit', change: 'Its year-end cash is only ₦2m', decision: 'What records could explain the difference before you trust the pitch?', status: 'Fictional company file' },
  tradeAdvancedPatterns: { scene: 'measure', subject: 'Two boundaries move apart', change: 'They start moving closer again', decision: 'What would separate a broadening formation from a diamond?', status: 'Synthetic bars' },
  tradeSmcStructure: { scene: 'measure', subject: 'Price trades above two prior highs', change: 'The candle closes back below them', decision: 'Which parts are visible and which are guesses?', status: 'Synthetic bars' },
  tradeSmcZones: { scene: 'measure', subject: 'Three candles move through a level', change: 'The outer candles no longer overlap', decision: 'What can a gap in the outer wicks tell us?', status: 'Synthetic bars' },
  tradeFoundations: { scene: 'exchange', subject: 'The best ask covers one unit', change: 'The order asks for ten', decision: 'Can one quote fill the whole order?' },
  tradeCandles: { scene: 'measure', chart: true, subject: 'Price touches 102', change: 'The candle closes at 99', decision: 'What does a wick above 100 actually prove?', status: 'Synthetic bars' },
  tradeLabRisk: { scene: 'measure', subject: 'A play-money order is ready', change: 'Costs use some of the loss budget', decision: 'How many units fit after costs?' },
  aiReview: { scene: 'notice', subject: 'Two answers to the same request', change: 'The smoother answer breaks a rule', decision: 'What should your rubric reward?' },
  aiEvidence: { scene: 'verify', subject: 'A summary says 60% passed', change: 'The source names a smaller group', decision: 'Passed out of which group?' },
  aiAgentReview: { scene: 'device', subject: 'An agent says it sent the timetable', change: 'The lookup timed out', decision: 'Which step failed and what was allowed?' },
  // World 1
  internet: { scene: 'device', subject: "Campus timetable won’t load", change: "Library page still opens", decision: "One site works and the timetable doesn’t. Is the whole internet down?", status: "Same phone, same Wi-Fi" },
  money: { scene: 'measure', subject: "Design invoice marked paid", change: "Some of the cash pays costs", decision: "After you pay the costs, how much of the money is left?" },
  webEras: { scene: 'device', subject: "A campus website goes offline", change: "Token still on the ledger", decision: "What could you still prove if you couldn’t open the website?", status: "Website ≠ ownership" },
  // World 2
  redFlags: { scene: 'notice', subject: "Urgent lecturer voice note", change: "School lists another number", decision: "Does a familiar voice make a request for class dues trustworthy?", status: "Unverified voice note" },
  p2pSharks: { scene: 'exchange', subject: "Two open practice orders", change: "One receipt appears on both", decision: "How would you tell which order, if either, the payment belongs to?", status: "Practice only" },
  scams: { scene: 'verify', subject: "Gallery button says ‘View’", change: "Pop-up asks for spending access", decision: "What does the gallery want that you didn’t expect to give?", status: "Mock permission screen" },
  w2Boss: { scene: 'notice', subject: "Message claims a refund started", change: "No refund in account activity", decision: "Could you check the story without trusting the message itself?", status: "Practice inbox" },
  wallets: { scene: 'verify', subject: "Someone asks where to pay you", change: "Two cards on the desk", decision: "Which information is meant for receiving, and what is the other card for?", status: "No real wallet" },
  custody: { scene: 'verify', subject: "Account held by a provider", change: "Wallet you control yourself", decision: "Who controls access, and who could help restore it in each setup?" },
  explorer: { scene: 'device', subject: "Explorer says ‘Success’", change: "Action is labelled ‘Approval’", decision: "Did the action pay someone, or just give permission to spend?", status: "Example record" },
  solCheck: { scene: 'verify', subject: "Two tokens share a ticker", change: "Their mint addresses differ", decision: "What identifies the token when the two names look the same?", status: "Example tokens" },
  records: { scene: 'exchange', subject: "Invoice asks for 80 units", change: "80 arrives on another network", decision: "The amount matches. What else would you check before marking the invoice paid?", status: "Practice receipt" },
  // World 3
  chainBlocks: { scene: 'verify', subject: "Three pages in the class ledger", change: "Two pages have the same date", decision: "If the dates match, what else could tell you which page came first?", status: "Classroom model" },
  chainTraits: { scene: 'group', subject: "Donation records open to all", change: "Only a treasurer can approve", decision: "Does being able to see the donations mean you can spend them?" },
  chainTypes: { scene: 'group', subject: "Anyone can check a ticket", change: "Only staff can issue one", decision: "Who can look up a ticket, and who can create a new one?", status: "Example permissions" },
  chainHistory: { scene: 'notice', subject: "A shared record of payments", change: "A program checks a ticket rule", decision: "What can the program do that the earlier payment example didn’t show?", status: "Two historical examples" },
  trilemma: { scene: 'measure', subject: "The same payment queue", change: "Twice as many requests", decision: "What would you measure before calling a redesign an improvement?", status: "Classroom model" },
  // World 4
  layers: { scene: 'device', subject: "Rollup receipt says ‘Included’", change: "Base-layer status is separate", decision: "What does this receipt tell you, and what still needs checking?", status: "Example rollup" },
  apps: { scene: 'device', subject: "Club voting site won’t load", change: "Contract tally still readable", decision: "If the webpage stops working, does that mean the votes are gone?", status: "Mock club vote" },
  useCases: { scene: 'verify', subject: "Cocoa delivery recorded", change: "The recorded weight is disputed", decision: "Can the ledger tell you if the original scales were right?", status: "Practice record" },
  w4Boss: { scene: 'verify', subject: "A club keeps an event roster", change: "One sheet, three editors", decision: "When would this club need more than a shared spreadsheet?", status: "Campus club model" },
  defi: { scene: 'exchange', subject: "A loan backed by collateral", change: "Collateral loses value", decision: "Why could the pool sell the collateral before a payment is late?", status: "Practice only" },
  liquidity: { scene: 'measure', subject: "A pool holds 10 tokens", change: "A mock swap leaves 8", decision: "Why does the next price change when the pool holds fewer tokens?", status: "Simple pool model" },
  swapFees: { scene: 'exchange', subject: "One quote shows more units", change: "Fees leave it with fewer units", decision: "Which quote actually leaves more in your practice wallet after fees?", status: "Same amount sent" },
  stockTokens: { scene: 'notice', subject: "A share and a price tracker", change: "They don’t give the same rights", decision: "If two prices move together, do their holders have the same rights?", status: "Example products" },
  stables: { scene: 'measure', subject: "A token tracks one dollar", change: "Market price dips below it", decision: "What’s the difference between a target price and today’s price?", status: "Practice only" },
  nfts: { scene: 'notice', subject: "Two identical-looking artworks", change: "The listings name two creators", decision: "What would you check before assuming they came from the same artist?", status: "Mock listings" },
  daos: { scene: 'group', subject: "Proposal gets 25 yes votes", change: "Rules require 40 votes cast", decision: "If only 25 people voted, is that enough to pass the proposal?", status: "Mock club rules" },
  carbon: { scene: 'verify', subject: "Receipt for a carbon credit", change: "No retirement entry is shown", decision: "What record would show that the credit was retired for the school?", status: "Example registry" },
  // World 5
  earnWays: { scene: 'notice', subject: "One spare hour and a phone", change: "A help-page answer rewritten", decision: "What useful sample could you make with tools you already have?", status: "No payout assumed" },
  web2Skill: { scene: 'device', subject: "Unclear Open Day notice", change: "A classmate finds the room", decision: "What changed in the notice that made the room easier to find?", status: "Practice work sample" },
  timePaths: { scene: 'measure', subject: "Two tasks, one free evening", change: "Only one leaves a work sample", decision: "What would make the evening worthwhile even without a prize?", status: "Time is a cost" },
  moneyPaths: { scene: 'notice', subject: "Share, bond and pooled fund", change: "Three different kinds of claim", decision: "Which example gives you part of a company, and which lends money to an issuer?", status: "Example products" },
  builderPaths: { scene: 'group', subject: "Prototype shows a course checklist", change: "Learners can’t find their next step", decision: "What should the builder test before adding another feature?", status: "Prototype only" },
  w5Boss: { scene: 'group', subject: "Practice plan assumes six hours", change: "You only have one evening", decision: "Which part could you try first without overcommitting?", status: "Career planning exercise" },
  community: { scene: 'group', subject: "The same help question repeats", change: "One useful answer gets pinned", decision: "What should a moderator fix so the next student doesn’t have to ask?", status: "Mock help forum" },
  content: { scene: 'notice', subject: "A post says ‘great app’", change: "A before-and-after shows why", decision: "What could you show instead of asking someone to take your word for it?", status: "Original work sample" },
  airdrops: { scene: 'device', subject: "Campaign shows two deadlines", change: "Only one is for signing up", decision: "What terms would you read before deciding to spend time on it?", status: "Mock campaign" },
  staking: { scene: 'measure', subject: "100 tokens become 105", change: "Token price halves", decision: "How can you have more tokens and still have less value?", status: "Practice only" },
  building: { scene: 'verify', subject: "A prototype works on fast Wi-Fi", change: "A slow connection exposes a gap", decision: "What would you fix after watching someone try it on a slow phone?", status: "Mock usability test" },
  agents: { scene: 'notice', subject: "An AI draft lists a project", change: "The original names another one", decision: "Which source would you check before forwarding the draft?", status: "Mock proposal" },
  marketCaps: { scene: 'measure', subject: "Bitcoin’s value falls", change: "The total market falls further", decision: "Can Bitcoin take a bigger share of the market while losing value?", status: "Fictional chart" },
  flowRead: { scene: 'measure', subject: "Lots of trades this hour", change: "Open positions barely move", decision: "Why can trading activity rise without more positions being left open?", status: "Fictional chart" },
  topDown: { scene: 'measure', subject: "One token has a strong week", change: "Its sector chart is mixed", decision: "What context do you miss when you look at one token by itself?", status: "Fictional chart" },
  cycleRisk: { scene: 'measure', subject: "Practice balance drops to half", change: "Recovery bar is longer", decision: "Why wouldn’t a 50% rise undo a 50% drop?", status: "Practice only" },
  quantumKeys: { scene: 'verify', subject: "Post claims wallets fail today", change: "Original source calls it a forecast", decision: "What has been shown, and what is only a prediction?", status: "Check the claim" },
  // World 6
  spot: { scene: 'exchange', subject: "An order starts at one quote", change: "Next units cost more", decision: "Why can a single practice order fill at more than one price?", status: "Practice only" },
  risk: { scene: 'measure', subject: "Two same-size practice orders", change: "One has a farther planned exit", decision: "Which could lose more by the time it reaches the planned exit?", status: "Practice only" },
  memes: { scene: 'exchange', subject: "A coin’s price jumps after a post", change: "Few buy orders sit below it", decision: "What happens if many people try to sell and few buyers are waiting?", status: "Practice only" },
} as const satisfies Record<OpeningLessonId, LessonOpening>
