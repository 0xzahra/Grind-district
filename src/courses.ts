// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
import { VIBE_CHAPTERS } from './vibeCodingData.ts'
import { marketing } from './marketing/course.ts'
import { MORE_COURSES } from './coursesMore.ts'
import { ACADEMY_COURSES } from './academyCourses.ts'
import { corporateRecordsCourse } from './corporateRecordsData.ts'
import { WORLD_COURSES } from './worldCourses.ts'
import { SKILL_ORDER, type Season, type SkillId } from './logic.ts'

export type Question = {
  prompt: string
  choices: string[]
  answer: number
  hint: string
  /** Presentation only: sort / match chips or a slider. Graded like any other choice. */
  kind?: 'sort' | 'match' | 'slider'
}

export type Course = {
  id: SkillId
  minutes: string
  paragraphs: string[]
  questions: Question[]
}

const BASE_COURSES: Course[] = [
  {
    id: 'spot',
    minutes: '11 min',
    paragraphs: [
      'A spot trade is a trade for the asset itself, for delivery now, at the price someone will actually deal. When a buy of a coin fills on the spot desk, you hold that coin. A futures or perpetual contract is a different instrument: it can give you price exposure without handing you the asset.',
      'The bid is the highest price a buyer will pay. The ask, or offer, is the lowest price a seller will accept. The spread is ask minus bid. Crossing it is a cost before any fee. A tight spread usually means a deeper book. A wide spread means it costs more to get in or out, which is common when few people are quoting.',
      'The spot price is the price for that immediate trade. It moves as orders fill. A market order takes the quotes that are already there, so a large order in a thin book can fill at worse prices as it walks up the offers. That gap between the price you saw and the price you got is slippage. A limit order waits for your price or better, and it can also wait forever.',
      'Reading the trade screen: the chart is made of candles, each one a slice of time with its open, high, low and close. Green closed higher than it opened, red lower. Cash is what you can spend, Held is what you own, and Open P&L is your profit or loss if you sold right now at the market price, before fees.',
      'Futures and perpetuals ("perps") are contracts on the price, not the coin. A future has an expiry date. A perp never expires; a small funding payment between buyers and sellers every few hours keeps its price near spot. Contracts can use leverage. With simple 10× linear exposure, a 10% adverse move equals the starting margin before costs. In practice a venue can liquidate earlier under its maintenance margin, fee and price rules.',
      'On a DEX you set two more things. Slippage tolerance is the worst price move you will accept before the swap cancels itself. A priority fee is a tip to the network, paid on top of the normal fee, so your transaction is picked up sooner when the chain is busy. A bigger tip buys speed, not a better price.',
      'Market makers are traders and firms that quote a bid and an ask all day, earning the spread for keeping the book easy to trade. Arbitrage is buying where a coin is cheaper and selling where it is dearer at the same moment. Arbitrage traders are why the same coin costs almost the same on every exchange.',
      'On this street the book is practice coins and tokens. Owning the clip is not the same thing as being right about the next mark. Size it before you care about the story.',
      'Sources: Investopedia, spot market, bid-ask spread, market makers and arbitrage; Crypto.com, spot ownership versus a futures contract; ethereum.org, gas and priority fees.',
    ],
    questions: [
      {
        prompt: 'You buy a coin on the spot desk and the trade fills. What do you hold?',
        choices: ['A contract that expires Friday', 'The coin itself', 'A debt to the house', "Someone else's wallet"],
        answer: 1,
        hint: 'Spot is the asset itself, not a contract and not a debt.',
      },
      {
        prompt: 'The spread is:',
        choices: ['A fee the city adds on every transfer', 'The gap between the best bid and the best offer', 'Proof the trade will profit', 'Your rank'],
        answer: 1,
        hint: 'Look at the gap between what buyers bid and what sellers offer.',
      },
      {
        prompt: 'A wider spread usually means:',
        choices: ['The book is deeper and cheaper to cross', 'It costs more to get in or out, often because the book is thin', 'The city guarantees the fill', 'Rank moves up'],
        answer: 1,
        hint: 'A wide bid-ask gap is a sign of a thinner market and a higher cost to cross.',
      },
      {
        prompt: 'Slippage is:',
        choices: ['A seed phrase', 'The fill landing away from the price you were looking at', 'A course certificate', 'The stipend'],
        answer: 1,
        hint: 'The fill can walk through several offers when the book is thin or the order is large.',
      },
    ],
  },
  {
    id: 'risk',
    minutes: '10 min',
    paragraphs: [
      'Position size answers how much you can lose if the idea is wrong. Decide that before the story gets loud. Van Tharp’s teaching split is simple: the cash at risk is a fraction of equity, and the number of units is that cash divided by the distance from entry to the stop. A $10,000 account risking 1% can lose $100 on the idea. If the entry is $50 and the stop is $48, each unit risks $2, so the size is 50 units. Those units cost $2,500. The planned loss if the stop is hit is still $100.',
      'The 1% figure is a teaching cap, not a law of markets. Investopedia’s one-percent rule is the same family of advice: keep one idea from ending the account. Many people risk well under 1% while they are new. The percent is the loss if you are stopped, not a promise about the cash you spend to open.',
      'This city’s practice ledger starts at zero. The first Spot pass can put $25 of practice funds on it. One percent of $25 is a quarter, which is smaller than the book will trade. The street’s own first clip is about $5 to $10, so a loss is not the end of the day. That is a size for a tiny ledger. It is not the 1% formula pretending $25 is a trading account.',
      'A strong opinion can still be the wrong size. Losing the whole practice ledger on one fill ends the session. The ladder does not score a lucky all-in, and it does not mark you down for a red close that was sized.',
      'Sources: Van Tharp Institute, position size as cash at risk divided by risk per unit; Investopedia, the one-percent rule as a cap, not a statute.',
    ],
    questions: [
      {
        prompt: 'A $10,000 account risks 1%. Entry is $50, stop is $48. How many units keep the planned loss at $100?',
        choices: ['50', '200', '10,000', '2'],
        answer: 0,
        hint: 'Cash at risk is $100. Each unit can lose $2. 100 divided by 2 is 50.',
      },
      {
        prompt: 'In that example, the $2,500 you spend to open is:',
        choices: ['The amount you have agreed to lose', 'The cost of the units. The planned loss is still the $100 down to the stop', 'Your rank', 'A fee the city keeps'],
        answer: 1,
        hint: 'What you invest and what you risk are different numbers when a stop is in the plan.',
      },
      {
        prompt: 'You have $25 of practice funds. A sized first trade on this street is closest to:',
        choices: ['All $25, because conviction', 'About $5 to $10, so a loss is not the end of the day', 'Borrowing to make it $100', 'Waiting for a guarantee'],
        answer: 1,
        hint: 'The point of size is that a loss does not end the day. One percent of $25 is too small for this book.',
      },
      {
        prompt: 'The price falls after a small buy. The useful read is:',
        choices: ['The lesson failed', 'You were sized so you can still decide again', 'Rank drops to zero', 'The city closes'],
        answer: 1,
        hint: 'Rank does not mark to the last price. Size is what keeps the next decision open.',
      },
    ],
  },
  {
    id: 'staking',
    minutes: '10 min',
    paragraphs: [
      'On a proof-of-stake network, staking is how the chain picks who may vote on blocks. Ethereum’s own docs describe it as both the security mechanism and a way to earn rewards for taking part honestly. The ether a validator puts at stake is what makes the vote costly to fake. Rewards are variable. They are not a bank rate posted on a door.',
      'Honesty is enforced with penalties. Going offline misses rewards and can lose a little ether. Provable misbehavior, such as signing two conflicting blocks, can be slashed: part of the stake is destroyed and the validator is removed. A price drop is not slashing. Slashing is a protocol penalty for breaking the rules.',
      'Running a validator yourself on Ethereum means staking 32 ETH, with the penalties above. Pools exist for people who will not do that. A liquid staking token is a receipt. Ethereum.org describes it as a token that stands for staked ether and the rewards, while the underlying stake stays locked with the pool’s validators. You can often sell the receipt on a market. Its price can sit away from the ether it claims, especially when an exit queue is long and people would rather sell than wait.',
      'The receipt adds risks the protocol stake did not have by itself: the pool’s contracts, the pool’s operators, and the chance you sell at a discount because redemption is slow. Read what the receipt is before you treat it as cash.',
      'Sources: ethereum.org, staking and liquid staking; the receipt can trade away from the coin it claims when exits are slow.',
    ],
    questions: [
      {
        prompt: 'Staking rewards are:',
        choices: ['A fixed bank interest rate', 'Variable, and the stake can be locked or penalized', 'Guaranteed by the plaza', 'The same thing as an airdrop'],
        answer: 1,
        hint: 'Variable rewards, plus lockup and penalty risk. Not a bank rate.',
      },
      {
        prompt: 'A liquid staking receipt is:',
        choices: ['Always worth exactly the coin, every second', 'A token that stands for a staked position and can trade at its own price', 'Your seed phrase', 'A rank'],
        answer: 1,
        hint: 'The receipt can move, and its price can drift from the staked coin.',
      },
      {
        prompt: 'Slashing is:',
        choices: ['Any day the price falls', 'A protocol penalty for provable misbehavior, such as signing two conflicting blocks', 'The spread', 'A course you failed'],
        answer: 1,
        hint: 'Ethereum.org separates a price move from a penalty for breaking validator rules.',
      },
      {
        prompt: 'You want out of a liquid staking token while the exit queue is long. The fast path can be:',
        choices: ['A guaranteed redeem at the full coin, this second', 'Selling the receipt on a market, possibly below the coin it claims', 'Sending your seed to the pool', 'Waiting inside the gym'],
        answer: 1,
        hint: 'Redemption waits on the queue. A market sale does not, and the price can be a discount.',
      },
    ],
  },
  {
    id: 'airdrops',
    minutes: '9 min',
    paragraphs: [
      'An airdrop is a distribution of a real token under rules the project has actually announced. A points program is different. Points are usually an off-chain score for using a product: volume, time, tasks. Galaxy’s write-up of points programs says they often have no stated cash value, and the project may not have said what a point redeems for, or when. A leaderboard is not an invoice.',
      'Until a project publishes the formula, a guess about what a point is worth is a guess about other people’s hopes. Rules can change. Some points never become a token.',
      'Claim pages are where the theft is. Coinbase’s warning is plain: a legitimate campaign does not need your seed phrase or private key. A site that asks you to type either one is the scam, including when the art matches a real project. CoinGecko describes the other hook: a lookalike domain, then a wallet connection that asks you to approve a contract. An unlimited token approval can let that contract move the tokens later. Read the prompt. A signature is not a formality.',
      'This city will never ask for a seed. A real claim will not either. If the only announcement is a hurried post, and the project’s own channels are quiet, leave it.',
      'Sources: Galaxy, crypto points programs; Coinbase, claim-page scams; CoinGecko, seed phrases and unlimited approvals.',
    ],
    questions: [
      {
        prompt: 'A points program means:',
        choices: ['You are already owed a payout', 'You have a score a project might, or might not, reward', 'Your rank is now whale', 'The trade is risk-free'],
        answer: 1,
        hint: 'Points are a score. They are not an invoice the project must pay.',
      },
      {
        prompt: 'A claim page asks for your seed phrase. You should:',
        choices: ['Paste it so you do not miss the drop', 'Close it. A real claim does not need your seed', 'Send half the phrase', 'Post it for the timeline to check'],
        answer: 1,
        hint: 'This city will never ask. A real claim will not either.',
      },
      {
        prompt: 'A site matches a project’s art, but the domain is one letter off. You:',
        choices: ['Connect quickly, because the art is right', 'Leave. Lookalike domains are how fake claim pages travel', 'Type the seed to see if it is real', 'Send the link to your cousin to test'],
        answer: 1,
        hint: 'Matching art is not a check. The domain is.',
      },
      {
        prompt: 'An unlimited token approval on a claim page can:',
        choices: ['Only decorate your profile', 'Let that contract move the approved tokens later', 'Raise your rank', 'Retire a carbon credit'],
        answer: 1,
        hint: 'Approving a contract can hand it the right to transfer the token. Read the prompt.',
      },
    ],
  },
  {
    id: 'memes',
    minutes: '8 min',
    paragraphs: [
      'A memecoin is a token wrapped around a joke, a character, or a moment. People buy it for the crowd, the bit, and the chance the crowd gets larger. In February 2025 the SEC’s Division of Corporation Finance described typical meme coins as bought for entertainment and priced by market demand, and said that kind of coin usually does not pay a yield or a claim on a business. That text is a staff statement. It is not a statute, and it does not make a coin safe.',
      'Investor.gov warns about the version that is a pump: promoters tout a coin, the price rises on that attention, and the promoters sell into the buyers. After they sell, the price often collapses. The people who bought the hurry are the ones left in it.',
      'There is often no cash flow under the joke. Attention can double a price in an hour and leave in the next. The Meme Gallery market desk here is practice, with wilder swings on purpose. Sizing small is the skill. A loss does not touch your rank. A story that says you must hurry does not either.',
      'Sources: SEC staff statement on meme coins, 27 February 2025, which is not a Commission rule; Investor.gov, pump-and-dump warnings.',
    ],
    questions: [
      {
        prompt: 'The main thing you are trading in a memecoin is:',
        choices: ["A claim on a company's profits", 'Attention, which can leave', 'An insured deposit', 'Your CV'],
        answer: 1,
        hint: 'Attention moves the price, and attention can leave.',
      },
      {
        prompt: 'The price goes to nearly zero. What happens to your rank?',
        choices: ['It is wiped, because balance is rank', 'Nothing by itself. Rank comes from skill and consistency, not from the mark', 'You are removed from the city', 'Your CV is deleted'],
        answer: 1,
        hint: 'The ladder does not read the practice mark.',
      },
      {
        prompt: 'Investor.gov’s pump-and-dump warning says the promoters:',
        choices: ['Hold forever with the buyers', 'Tout the coin, then sell into the demand they stirred up', 'Register a savings rate', 'File your course'],
        answer: 1,
        hint: 'The tout pulls buyers in. The sale is the promoters leaving.',
      },
      {
        prompt: 'A staff statement that describes meme coins is:',
        choices: ['A statute that makes the trade safe', 'A description, not a law, and not a floor under the price', 'Your seed phrase', 'Proof of a cash flow'],
        answer: 1,
        hint: 'The February 2025 text is staff. It does not insure the coin.',
      },
    ],
  },
  {
    id: 'agents',
    minutes: '13 min',
    paragraphs: [
      'Artificial intelligence (AI) is software that performs tasks like recognising speech, classifying images or drafting text. A model is the part trained to recognise patterns and make predictions. Generative AI uses those patterns to produce new text, images or other output.',
      'Ask a chatbot for a market-stall poster and it might write a draft. Give an agent the same goal and it can read a brief, use approved tools, check its draft against the brief and ask a person for approval. The model is one part of the agent, not the whole agent.',
      'A rule-based bot follows a fixed trigger and response, like posting a reminder every Monday. An AI agent can choose its next step from several tools and adjust to the result. A sniper bot is designed to place trades as soon as a market trigger appears. Speed is not intelligence, and an AI agent can use a bot as a tool.',
      'Give the agent a goal and instructions. It reads what is available, chooses a permitted action, checks the result and either repeats, stops or asks for help. Memory can hold useful context, but the agent can still make mistakes. AGI is a debated term for broadly capable artificial general intelligence, not a product you have to buy to run an agent.',
      'In Grind District, agents stand on labelled robot avatars. Look for Unit 4 and its Agent plaque. The people on the east row are neighbours, not robots. Outside the game an avatar or label cannot authenticate anyone. Never share a seed phrase or rush to sign just because someone asks. Even a labelled robot can move value only with a tool and a permission explicitly granted to it. A read-only wallet view cannot send a payment.',
      'A console is where you configure an agent and inspect logs, settings and usage. A terminal is a text console for commands. Hermes Agent and OpenClaw are agent frameworks with their own controls and workspace conventions. OpenCL, without “aw,” is a parallel-computing standard, not an agent console.',
      'Markdown is plain text with formatting and typically uses an MD file extension. SOUL.md can describe the agent’s voice and boundaries; AGENTS.md can describe working rules and project instructions. USER.md holds useful user preferences and MEMORY.md can hold durable notes. A handbook.md can be a team playbook, but the name alone does not make a framework load it.',
      'Hermes has a global SOUL.md and can use the hidden file named .hermes.md or AGENTS.md as project context; check its file priority. OpenClaw uses workspace files such as SOUL.md, AGENTS.md, TOOLS.md and sometimes IDENTITY.md and daily memory notes. File names and loading rules vary. Never put passwords, keys or recovery phrases in these documents.',
      'The host keeps the agent program running: your computer, a managed service, or a VPS, a rented virtual computer you administer. The hosting fee pays for that environment. The model provider serves the AI model, often over an API, and might be a different company.',
      'Inference means running a trained model to get a result. An inference credit may pay for model requests, often metered by tokens or requests. A compute credit may cover CPU, GPU or server time, depending on its terms. Running a model on your own machine can replace API charges with hardware and electricity costs.',
      'Both kinds can make things and use approved tools, a browser, computer or email account. Either can do paid work. An on-chain agent adds blockchain tools such as a wallet, contract calls or public settlement. The AI usually runs off-chain. A wallet is optional; a person or policy must limit what it can sign and spend.',
      'A customer can hand an agent a task through a website or API. An agent marketplace can help it find jobs, send work back and receive payment, including on-chain. Prompts are requests, not authority. Validate inputs, give the minimum tool access and require human approval for sensitive actions.',
      'A paid API can answer an unpaid request with HTTP 402, Payment Required, and its terms. If the request fits the allowlist and budget, a compatible client can send payment and retry. Stablecoins are one possible payment method. For this lesson, imagine a pretend invoice and stop if it exceeds your approved limit.',
      'A token launch is optional and separate from the model and the agent’s service. Some platforms share a portion of token trading fees. That is not the same as charging for a job or an inference request, and none of these guarantee revenue. Income can offset hosting, model usage and maintenance; it may not cover them. Budget for the model you actually use; AGI is a concept, not another fee.',
      '1. Choose one task, like drafting a market-stall poster. 2. Pick a model and framework. 3. Write the task and limits. 4. Add only the tools it needs, starting read-only. 5. Test with sample data and inspect the log. 6. Add approval and a budget before any posting or spending. 7. Try it in Playground with fake inputs and play money; review the result and know how to stop it.',
      'Sources: Nous Research Hermes Agent file guide; OpenClaw workspace documentation; Khronos OpenCL; x402 Foundation; Virtuals Agent Commerce Protocol; Hugging Face Inference Providers billing.',
    ],
    questions: [
      {
        prompt: 'Where do agents belong in Grind District?',
        choices: ["Inside a player's head, unlabeled", 'On a robot, with a label', 'Only on the trading floor, in silence', 'They replace the learning center'],
        answer: 1,
        hint: 'Labeled, and on a robot. Unit 4 is the example.',
      },
      {
        prompt: 'An unlabeled figure asks you to approve a signature "for the grind." You:',
        choices: ['Approve quickly', 'Stop. An avatar cannot verify identity, and this city does not rush signatures', 'Send your seed to verify them', 'Ignore the ladder'],
        answer: 1,
        hint: 'Never treat an avatar as proof of identity or rush to sign.',
      },
      {
        prompt: 'An agent can move value when:',
        choices: ['It feels early', 'A person has granted that permission', 'The season is bull', 'The café says so'],
        answer: 1,
        hint: 'Tools and value move only with a grant. The grant is the risk.',
      },
      {
        prompt: 'Someone at a house on the east row is:',
        choices: ['An unlabeled agent', 'A person. The labeled agent in the plaza is Unit 4', 'A liquid staking receipt', 'A carbon credit'],
        answer: 1,
        hint: 'Neighbors are people. Unit 4 is the robot with the label.',
      },
      {
        prompt: 'A VPS runs your agent. Another company answers its model API requests. Which company is the model provider?',
        choices: ['The company answering model requests', 'The company renting you the VPS', 'The terminal app', 'The author of AGENTS.md'],
        answer: 0,
        hint: 'Hosting runs the agent. A model provider serves model requests, even when the host is elsewhere.',
      },
      {
        prompt: 'Your plan gives you inference credits, but does not cover virtual servers. What can the credits pay for?',
        choices: ['A VPS by default', 'Any cloud product', 'Model requests covered by the plan', 'Permission to use someone else’s API key'],
        answer: 2,
        hint: 'Inference credits apply to model usage. Read the plan to see what else, if anything, it covers.',
      },
      {
        prompt: 'A paid API quotes a price above the agent’s approved budget. What should the agent do?',
        choices: ['Raise its own budget', 'Stop and ask a person before spending', 'Pay without checking because it uses x402', 'Ask for the owner’s seed phrase'],
        answer: 1,
        hint: 'A payment protocol is not permission. An agent must stop at its spending limit.',
      },
    ],
  },
  {
    id: 'building',
    minutes: '18 min',
    paragraphs: [
      ...VIBE_CHAPTERS.map(chapter => chapter.te),
      'A portfolio here is a list of things you did: a course you passed, a bounty you wrote, a pledge you made, a set you logged. The city writes those lines from the actions. You can copy them. They are not a degree, and they are not a balance.',
      'People who hire, grant, or collaborate still ask what you finished. A small shipped thing beats a large story that never left the group chat. “Passed risk sizing. Posted a bounty. Practice ledger only.” is a line. “I am early” is not.',
      'Leave the seed phrase out of every line. Leave guaranteed yield out too. The work can be practice and still be real work, as long as the page says it is practice.',
      'The houses count. Knocking on a neighbor’s door, claiming your room, sitting through the campus talk: those are visits and notes. The courses are the spine. Finish one before you narrate ten.',
      'Sources: Zahra’s VibeCamp notes, official provider pricing and Vercel preview documentation, plus the city’s profile. A completed test and an honest demo belong in a portfolio; a local simulation is not a published app.',
    ],
    questions: [
      {
        prompt: 'Your portfolio here is built from:',
        choices: ['A purchased certificate', 'Actions you actually took in the city', 'Your practice balance alone', 'Follower count'],
        answer: 1,
        hint: 'Actions, not a certificate and not a balance.',
      },
      {
        prompt: 'A strong portfolio line is closest to:',
        choices: ['"I am early"', '"Passed risk sizing. Posted a bounty on Influencer Row. Practice ledger only."', '"Seed phrase available on request"', '"Guaranteed yield"'],
        answer: 1,
        hint: 'Name the work. Leave the seed and the guarantee out.',
      },
      {
        prompt: 'A certificate you could buy without doing the course is:',
        choices: ['The portfolio', 'Not this city’s record. The hall files a pass only after the exercises', 'A VCU', 'Unit 4'],
        answer: 1,
        hint: 'The hall writes the line when you pass. A purchase does not.',
      },
      {
        prompt: 'The better proof of building is:',
        choices: ['A long description of a product that does not exist', 'A small thing you finished and can point at', 'Your practice balance', 'A hurried signature'],
        answer: 1,
        hint: 'Shipped and named. The story of a large unbuilt thing does not file itself.',
      },
    ],
  },
  {
    id: 'carbon',
    minutes: '9 min',
    paragraphs: [
      'A carbon credit is a claim that a project reduced or removed greenhouse gas, measured against a method, checked by someone who is not the project, and recorded on a registry. Verra’s Verified Carbon Unit is one example: one VCU is one metric tonne of carbon dioxide reduced or removed, and the registry tracks issuance and retirement. Gold Standard projects are held to additionality too: the cut is supposed to be below what would have happened without the project.',
      'Additionality, in Verra’s own FAQ, means the reduction or removal came from an activity that would not have happened without the revenue from selling the credits. A first check is that the activity is not already required by law. A logo does not answer that. The method, the registry, and the retirement of a specific serial do.',
      'Buying a practice pledge in this city does not retire a serial number on any registry. The desk records that you backed a named project with practice funds: coastal mangrove, clean cookstoves, or row trees. It says so. Spending does not move your rank. Reputation notes that you came.',
      'Outside, a credit you cannot match to a method and a retirement is a story. Inside, the pledge is allowed to be a story, because the page never calls it a tonne.',
      'Sources: Verra, a VCU is one tonne and additionality means the activity needed the credit revenue; Gold Standard, additionality against what would have happened otherwise.',
    ],
    questions: [
      {
        prompt: 'A practice pledge at the carbon desk:',
        choices: ['Retires a real credit on a registry', 'Records that you backed a project inside the game, and says so', 'Increases a token allocation', 'Is required to leave the plaza'],
        answer: 1,
        hint: 'It is a record inside the game. It says so. It does not retire a real tonne.',
      },
      {
        prompt: 'Before you trust a carbon claim outside this city, you want:',
        choices: ['Only the logo', 'The method, the registry, and what the credit actually says', 'A celebrity', 'A memecoin ticker'],
        answer: 1,
        hint: 'Method, registry, and the wording of the claim. Not a logo.',
      },
      {
        prompt: 'One Verified Carbon Unit, as Verra defines it, is:',
        choices: ['A rank', 'One metric tonne of CO₂ reduced or removed, issued on their registry', 'A liquid staking receipt', 'A practice dollar'],
        answer: 1,
        hint: 'One VCU, one tonne, tracked on the registry. This desk does not issue one.',
      },
      {
        prompt: 'Additionality means the reduction:',
        choices: ['Was already required by law', 'Would not have happened without the credit revenue, and is not just business as usual', 'Is whatever the logo says', 'Moves your rank'],
        answer: 1,
        hint: 'Verra’s FAQ: the activity needed the carbon revenue, and it is not already the law.',
      },
    ],
  },
  {
    id: 'custody',
    minutes: '8 min',
    paragraphs: [
      'A recovery phrase, often twelve or twenty-four words in the BIP-39 pattern, is a backup of the private keys. Anyone who can read it can move what those keys control. Typing it into a website to "verify" the grind hands the keys over. A real wallet does not need that.',
      'An ERC-20 approval lets another contract transfer a token up to a limit you set. An unlimited approval stays until you revoke it. A drain often spends an approval you already signed. It does not need your phrase a second time.',
      'A signature can be a login, a permit, or a transaction. Read the site, the spender, and the amount before you confirm. Speed is not a reason. This city never asks you to sign.',
      'The practice ledger lives in this browser. It is not a wallet. If a sheet, a neighbor, or a link asks for a phrase, stop.',
      'Sources: BIP-39, the mnemonic that backs up a key; ERC-20 approve, the allowance another contract can spend. ethereum.org documents token approvals.',
    ],
    questions: [
      {
        prompt: 'Someone asks for your recovery phrase "to verify the grind." You:',
        choices: ['Send the words', 'Stop. The phrase is the keys, and this city never asks for it', 'Paste it into a form titled Verify', 'Trade it for a bonus'],
        answer: 1,
        hint: 'The phrase restores the keys. Verification does not need it.',
      },
      {
        prompt: 'A token approval is:',
        choices: ['Your rank', 'Permission for a contract to move tokens up to a limit', 'A course certificate', 'The practice ledger'],
        answer: 1,
        hint: 'ERC-20 approve sets an allowance. It is not a rank and not this ledger.',
      },
      {
        prompt: 'An unlimited approval:',
        choices: ['Expires when you close the tab', 'Stays until it is revoked', 'Is the same thing as a seed phrase', 'Moves your rank'],
        answer: 1,
        hint: 'The allowance remains. Closing a tab does not revoke it.',
      },
      {
        prompt: 'This city’s ledger is:',
        choices: ['A wallet that needs a phrase to open', 'Practice USD in the browser. It is not a chain and not a phrase', 'A mainnet balance', 'A carbon credit'],
        answer: 1,
        hint: 'Local practice funds. No phrase, no chain.',
      },
    ],
  },
  {
    id: 'stables',
    minutes: '8 min',
    paragraphs: [
      'A stablecoin is a token built to track a reference, usually one US dollar. The peg is a claim. It holds while people can redeem, or while the market believes redemption will work.',
      'Fiat-backed designs say an issuer holds reserves, often cash and short government debt, and issues tokens against them. You are trusting the issuer, the reserves, and the attestation. You are not trusting a law of arithmetic.',
      'Crypto-collateralized designs lock other assets, often more than the tokens issued, and liquidate if that collateral falls. The peg can still gap when the market moves faster than the liquidation.',
      'Pegs with little or no reserve have broken in public. TerraUSD in May 2022 is the plain example: the design could not redeem at a dollar when the rush came. A logo that says stable is not a redemption window. This city does not sell one.',
      'People use stablecoins for remittances, for holding a balance linked to a currency, and to pay suppliers or settle invoices. Some software can use them to pay for an API request. That convenience does not make them insured savings.',
      'Check the provider and the network, fees and redemption terms. A dollar-linked token can lose its peg, and the dollar value can still move against the naira.',
      'Sources: Federal Reserve notes on stablecoins; ethereum.org on stablecoin payments and remittances; the x402 Foundation specification.',
    ],
    questions: [
      {
        prompt: 'A stablecoin’s peg is:',
        choices: ['A promise from this city', 'A claim that the token tracks a reference, only as good as reserves and redemption', 'Your rank', 'A seed phrase'],
        answer: 1,
        hint: 'The peg is a claim. Redemption and reserves are what hold it.',
      },
      {
        prompt: 'A fiat-backed stablecoin depends on:',
        choices: ['The gym set', 'An issuer, the reserves, and someone checking them', 'The café headlines', 'Prayer focus'],
        answer: 1,
        hint: 'Reserves and the issuer. Not a headline and not a set.',
      },
      {
        prompt: 'An under-reserved algorithmic peg:',
        choices: ['Cannot break', 'Has broken in public when redemption was not there', 'Is the same as holding a dollar bill', 'Files your CV'],
        answer: 1,
        hint: 'TerraUSD in May 2022 is the public break.',
      },
      {
        prompt: 'This city:',
        choices: ['Mints a stablecoin when you pass the course', 'Does not sell one. The practice ledger is not a peg', 'Needs a wallet before you can read this', 'Retires a tonne when you finish'],
        answer: 1,
        hint: 'Practice USD is a local note. It is not a stablecoin.',
      },
    ],
  },
  {
    id: 'liquidity',
    minutes: '9 min',
    paragraphs: [
      'A liquidity pool is a shared pot holding two tokens, for example ETH and USDC. When you swap, you put one token in and take the other out. A simple rule keeps the pot balanced (in the Uniswap v2 design, the amount of one times the amount of the other stays about the same), so the price you get is just the ratio of what is in the pot.',
      'A small swap barely moves the ratio. A large swap walks it. The fill lands away from the price you were looking at. That gap is slippage, the same idea as a thin order book on the spot desk.',
      'People who deposit both assets earn a share of the fees. If the traded price diverges, the pool rebalances them toward more of the asset that fell. That inventory change is called impermanent loss. It becomes a real loss when they withdraw and the fees did not cover the move.',
      'A pool is not a savings account. The deposit can shrink from the price move, from a hostile token in the pair, or from a fee that was too small. This city has no pool. Practice trades sit on the spot desk and in the trenches.',
      'Sources: the Uniswap v2 constant-product design; the usual account of impermanent loss for a liquidity provider.',
    ],
    questions: [
      {
        prompt: 'In a constant-product pool, the price comes from:',
        choices: ['Your rank', 'The ratio of the two reserves', 'The café board', 'A seed phrase'],
        answer: 1,
        hint: 'x times y stays roughly constant. The ratio is the price.',
      },
      {
        prompt: 'A large swap:',
        choices: ['Cannot move the price', 'Walks the reserves, so the fill can land away from the price you saw', 'Files a course by itself', 'Removes inventory risk'],
        answer: 1,
        hint: 'Walking the pool is slippage.',
      },
      {
        prompt: 'Impermanent loss is:',
        choices: ['A fee this city adds', 'The inventory change when the pool rebalances after prices diverge', 'Proof the deposit profited', 'A carbon credit'],
        answer: 1,
        hint: 'The pool shifts you toward the asset that fell. Fees may not cover it.',
      },
      {
        prompt: 'This city:',
        choices: ['Hides a pool behind the fountain', 'Has no pool. Practice trades are the spot desk and the trenches', 'Needs a signature to finish this lesson', 'Retires a tonne when you deposit'],
        answer: 1,
        hint: 'No pool. The books you can open are the coins and tokens on the trading desks.',
      },
    ],
  },
  {
    id: 'swapFees',
    minutes: '6 min',
    paragraphs: [
      'The rate on a swap button is not the whole cost. A swap on a decentralised exchange can lose value in five places: the pool fee paid to the people who supplied the liquidity, the price impact of your own trade moving the pool, slippage while your transaction waits, the network fee (gas), and any extra fee added by the app or by code attached to the pool.',
      'Uniswap v4, live since January 2025, lets anyone attach a hook to a pool. A hook is a small smart contract that runs before or after each swap. Hooks can do useful things, such as raising the fee when the market is wild to protect the people who supplied the liquidity. A hook can also set its own fee, change the fee from one swap to the next, or keep a slice of what you send or receive.',
      'That slice is easy to miss. A swap screen usually shows the amount you will receive with every cut already taken out, and there is rarely a separate line for the hook. The only way to see it is to compare: the same swap on a pool without a hook, or the market price on a price site, against what you actually get.',
      'Before you swap: read the "minimum received" and the price impact line, and check the rate against a price site or a second app. Find the pool\'s hook address. In v4 it is part of the pool\'s identity, and an address of all zeros means the pool has no hook. If the rate is worse than the market by more than the pool fee and a little impact, something else is taking a cut. Start with a small test swap.',
      'After you swap, the receipt is the truth. On a block explorer the transaction shows exactly what left your wallet and what arrived. Divide one by the other and compare it with the market price at that minute. The gap, after the pool fee and gas, is what the route cost you. Keep a tight slippage tolerance so a bad fill is cancelled instead of going through.',
      'This city has no pool and no hooks: practice trades on the spot desk use in-game cash only. The habit is the lesson. Price every swap from the receipt, not from the button.',
      'Sources: Uniswap v4 documentation on hooks, dynamic fees and custom accounting, and the pool key, which names the hook address.',
    ],
    questions: [
      {
        prompt: 'A Uniswap v4 hook is:',
        choices: ['A fee this city adds to every trade', 'A small smart contract attached to a pool that runs before or after swaps', 'A kind of wallet', 'A stablecoin'],
        answer: 1,
        hint: 'Hooks are code on the pool. They can change the fee or add their own.',
      },
      {
        prompt: 'Why is a hook fee easy to miss?',
        choices: ['It is printed in red on every app', 'The quote usually shows only what you receive, with the cut already taken', 'It only applies at weekends', 'Gas pays it for you'],
        answer: 1,
        hint: 'One number on the screen, with everything already taken out of it.',
      },
      {
        prompt: 'How can you tell whether a v4 pool has a hook?',
        choices: ["From the token's logo", "Its hook address: all zeros means no hook", 'From the number of holders', 'From your rank'],
        answer: 1,
        hint: 'The hook address is part of the pool key.',
      },
      {
        prompt: 'After a swap, the most honest record of what it cost is:',
        choices: ['The quote you saw before you tapped', 'A screenshot from the app', 'The transaction on a block explorer: what left your wallet and what arrived', 'A post saying the swap was fine'],
        answer: 2,
        hint: 'Receipts, not quotes: amount out against amount in.',
      },
      {
        prompt: 'The rate is far worse than the market, by much more than the pool fee and impact. A sensible move?',
        choices: ['Raise slippage to 50% so it goes through', 'Compare another pool or app and try a small test swap first', 'Swap everything at once to get it over with', 'Ignore it, fees are always fair'],
        answer: 1,
        hint: 'A gap you cannot explain is a cost. Compare first, and test small.',
      },
    ],
  },
  {
    id: 'solCheck',
    minutes: '6 min',
    paragraphs: [
      'Anyone can create a new token on Solana in seconds, for a few cents, on a launchpad. Thousands appear every day. Most are worth nothing within days, and many are built only to take buyers\' money. Before you buy one, read it. It takes two minutes, and every answer is public.',
      'Every Solana token has a mint account: the record of the token itself on the chain. Two switches on it matter most. The mint authority: if it is still set, someone can create more tokens at any time and shrink the share of everyone who holds. The freeze authority: if it is set, someone can freeze the tokens in your wallet so you cannot sell. For a token meant to trade freely, both should say none.',
      'Newer tokens may use Token-2022, a newer token program with optional extras. Some are harmless, such as the name and picture. Others change what happens to your tokens: a transfer fee takes a percentage of every transfer, a permanent delegate can move tokens out of any wallet, and a transfer hook runs extra code each time the token moves. These show on an explorer, never on the price chart.',
      'Then the pool. A token is only worth what you can sell it for. Check the liquidity: in a pool holding $5,000, a $500 sale moves the price by about 17%. Check whether the liquidity is locked or burned: liquidity that is not locked can be pulled out by whoever added it, leaving holders with tokens nobody can buy. That is the classic rug pull.',
      'Then the age and the people. Most rug pulls happen in the first day. If the top 10 wallets hold more than half the supply, a few sellers can crash the price. And if the wallet that created the token still holds a big share, ask why.',
      'Where to read it: a block explorer such as Solana Explorer or Solscan shows the mint account and its two authorities. CoinGecko\'s on-chain pages show the pools, the liquidity, the lock and the holders. In this city, Trade > Solana reads all of it live for any token and turns it into plain checks. A good score is not a promise. A bad one is a strong reason to walk away.',
      'Sources: the Solana token program and Token-2022 extension documentation, and CoinGecko\'s on-chain API documentation for token info (mint and freeze authority, holders) and pools (locked liquidity).',
    ],
    questions: [
      {
        prompt: 'A Solana token still has its mint authority set. That means:',
        choices: ['The token is verified', 'Someone can still create more of it at any time', 'It can never be traded', 'Its price is fixed'],
        answer: 1,
        hint: 'Mint means create. While the authority is set, more can be printed.',
      },
      {
        prompt: 'The freeze authority is on. What is the risk to you?',
        choices: ['The tokens in your wallet could be frozen so you cannot sell', 'Lower fees', 'A safer token', 'None at all'],
        answer: 0,
        hint: 'Freeze: your tokens stop moving, by someone else\'s choice.',
      },
      {
        prompt: 'A pool holds $5,000. Roughly how far does a $500 sale move the price?',
        choices: ['Less than 1%', 'About 17%', 'Exactly 50%', 'Not at all'],
        answer: 1,
        hint: 'About $2,500 sits on each side. $500 against $3,000 is about a sixth.',
      },
      {
        prompt: 'Why does it matter whether the liquidity is locked or burned?',
        choices: ['It makes the token famous', 'Liquidity that is not locked can be pulled out, leaving holders unable to sell', 'It lowers the network fee', 'It changes the logo'],
        answer: 1,
        hint: 'A rug pull is the pool being pulled away.',
      },
      {
        prompt: 'A token is 2 hours old, its top 10 wallets hold 70%, and it takes a 5% fee on every transfer. A sensible move?',
        choices: ['Buy fast before it pumps', 'Walk away, or practise with in-game cash only', 'Borrow to buy more', 'Send your seed phrase to check it'],
        answer: 1,
        hint: 'Three red flags at once. Never share a seed phrase with anyone.',
      },
    ],
  },
  {
    id: 'stockTokens',
    minutes: '6 min',
    paragraphs: [
      'A tokenized stock is a token on a blockchain that follows the price of a company\'s share. Since August 2026, Coinbase has issued hundreds of them on Base, from NVIDIA and Apple to Tesla. Each one is a certificate from a Coinbase company that holds the real shares with a regulated custodian, so the token gives you the economic exposure: when the share goes up or down, so does the token.',
      'What it does not give you matters as much. You do not own the share itself, and you get no vote at the company\'s meetings. Dividends are not paid out as cash: they are reinvested, and the number of shares each token stands for (the share-to-token ratio) slowly grows. The issuer can pause a token, and it is offered only to eligible people outside the United States, sometimes after identity checks.',
      'Check that it is the real token. Anyone can create a token called "NVIDIA" in a minute. The genuine ones are on Coinbase\'s published list, with the company\'s ISIN, the international code for the share. Always compare the contract address with the official list before you buy, never a link from a post or a message.',
      'Check the price against the share. The token trades on decentralised exchanges all day, every day, but the share trades only during US market hours. At night and at weekends the token\'s price can drift away from the share\'s last price, then jump when the market opens. A gap of a fraction of a percent is normal. A gap of several percent means you pay more, or get less, than the share is worth.',
      'Check the pool. Like any token, a stock token is only as easy to sell as its pool is deep. On a pool holding $150,000, a $5,000 trade moves the price by several percent. Read the receipt before you confirm: the pool fee, the price impact and the network fee, as in Hidden swap fees.',
      'In this city, Trade > Base lists Coinbase\'s stock tokens with the price on the exchange next to the share price, and checks any token on Base for you. Practise there with earned in-game cash. Owning a real stock token is a real investment with real risk: this lesson is not financial advice.',
      'Sources: Coinbase\'s Tokenized Stocks list and token descriptions (issuer, custody, share-to-token ratio, eligibility), and Base\'s developer documentation for tokenized stocks.',
    ],
    questions: [
      {
        prompt: 'A Coinbase stock token on Base gives you:',
        choices: ['The share itself, with a vote at the company meeting', 'Exposure to the share\'s price, with dividends reinvested and no vote', 'A fixed interest rate', 'A share of Coinbase'],
        answer: 1,
        hint: 'Economic exposure, not ownership of the share, and no vote.',
      },
      {
        prompt: 'How do you know a token called "NVIDIA" is the genuine one?',
        choices: ['It has the most followers', 'Its contract address is on Coinbase\'s official list, with the company\'s ISIN', 'Its logo is green', 'A friend sent the link'],
        answer: 1,
        hint: 'Anyone can copy a name. Only the official list proves the contract.',
      },
      {
        prompt: 'It is Saturday. The token trades 4% above the share\'s last price. Why might that be?',
        choices: ['The share market is closed, so the token\'s price drifts until it opens', 'Tokens always cost 4% more', 'The company paid a dividend in cash', 'Base is offline'],
        answer: 0,
        hint: 'The token never sleeps; the stock market does.',
      },
      {
        prompt: 'What happens to dividends on these tokens?',
        choices: ['They are paid in cash to your wallet', 'They are reinvested, and each token comes to stand for a little more of the share', 'They are lost', 'They are paid in a new token'],
        answer: 1,
        hint: 'The share-to-token ratio grows.',
      },
      {
        prompt: 'The pool holds $150,000 and you want to sell $5,000. What should you check first?',
        choices: ['Nothing, stocks are always liquid', 'The price impact and fees on the receipt', 'The token\'s logo', 'How many likes the post had'],
        answer: 1,
        hint: 'A thin pool moves a lot when you trade into it.',
      },
    ],
  },
  {
    id: 'quantumKeys',
    minutes: '7 min',
    paragraphs: [
      'A quantum computer works differently from the computers we use today. A large enough one could solve certain maths problems that keep online secrets safe today. People call the day that happens "Q-day". Nobody knows when it will come. In April 2026, Cloudflare, which carries a large share of the web\'s traffic, brought its own deadline for full post-quantum security forward to 2029, pointing to new research that shortens the expected timeline.',
      'In December 2026 Cloudflare\'s CEO, Matthew Prince, warned in public: "Do not ignore this. Do not underestimate it." He said the company had been briefed on something he could not share yet, and urged everyone to move encrypted systems to post-quantum standards; he suggested "post-AI" might be the better name. Reposts quote him telling people to assume anything that uses RSA or elliptic-curve cryptography is affected. What is known: as of early December 2026 there is no public evidence that RSA-2048 has been broken, and the details have not been published. Treat it as a strong reason to upgrade, not a reason to panic.',
      'What is at risk is public-key cryptography: the maths behind digital signatures and secure connections. RSA protects much of the web; Bitcoin, Ethereum and Solana wallets sign with elliptic-curve keys (ECDSA, Schnorr, Ed25519). A large quantum computer running Shor\'s algorithm, or a new mathematical shortcut, could work backwards from a public key to the private key, and then sign as you.',
      'What is less at risk: hash functions such as SHA-256. Quantum computers speed up attacks on them only a little, so they stay strong. That is why an address that never revealed its public key is safer than one that did. On Bitcoin, the public key becomes visible when you spend from an address; the oldest coins, including many mined in the first years, show it openly.',
      '"Harvest now, decrypt later": attackers can record encrypted traffic today and read it once a quantum computer exists. That is why web companies are switching now. Cloudflare reports that most human traffic through its network already uses post-quantum key agreement.',
      'The fixes exist. In August 2024 the US standards body NIST published the first post-quantum standards: ML-KEM (FIPS 203) for agreeing keys, and ML-DSA (FIPS 204) and SLH-DSA (FIPS 205) for signatures. Blockchains are preparing too: Bitcoin developers have a proposal (BIP-360) for a quantum-resistant address type, Ethereum researchers have written out an emergency plan, and Solana has an optional vault based on hash signatures. Moving a whole chain takes years, and users will have to move their own coins.',
      'What you can do today: do not reuse addresses (most wallets give a fresh receive address by themselves); keep your wallet app updated so you can move to new signature types when your chain adopts them; follow your chain\'s and your wallet\'s official announcements, not influencers.',
      'Scammers love a scary headline. Anyone who messages you to "migrate your coins before the quantum attack" through their link is stealing, and so is anyone selling a "quantum-proof coin" with guaranteed safety. When a big name says "move to post-quantum now", read it as a deadline for engineers, not a reason to panic-sell: open the company\'s own blog, see what changed, and remember that the encryption you use every day is being upgraded behind the scenes.',
      'Sources: NIST FIPS 203, 204 and 205 (August 2024); Cloudflare\'s post-quantum roadmap (April 2026) and Matthew Prince\'s posts on X (December 2026); Bitcoin\'s BIP-360 proposal; Solana\'s Winternitz vault design.',
    ],
    questions: [
      { prompt: 'A famous CEO warns: "assume RSA and elliptic-curve cryptography are affected", with no details yet. The sensible reaction?', choices: ['Panic-sell everything tonight', 'Take it seriously: keep wallets updated, avoid address reuse, follow official announcements, and ignore anyone selling a quick fix', 'Ignore it completely', 'Send your coins to a "quantum-safe" address someone DMs you'], answer: 1, hint: 'Serious, not panic. Scammers love scary headlines.' },
      { prompt: 'What could a large quantum computer break that crypto wallets rely on?', choices: ['Signatures like ECDSA and Ed25519: it could work out a private key from a public key', 'The internet\'s cables', 'The block size', 'Gas fees'], answer: 0, hint: 'Shor\'s algorithm attacks public-key maths.' },
      { prompt: 'Why is reusing a Bitcoin address riskier in a quantum future?', choices: ['It leaves your public key exposed on-chain for longer', 'It costs more in fees', 'It is slower', 'It changes your seed phrase'], answer: 0, hint: 'Spending reveals the public key; fresh addresses hide the next one.' },
      { prompt: '"Harvest now, decrypt later" means:', choices: ['Recording encrypted data today to read it once quantum computers arrive', 'Mining coins and selling later', 'A farming game', 'Staking rewards paid later'], answer: 0, hint: 'Old secrets can leak in the future.' },
      { prompt: 'Which are post-quantum standards NIST published in 2024?', choices: ['ML-KEM and ML-DSA', 'SHA-1 and MD5', 'RSA-2048', 'ECDSA'], answer: 0, hint: 'FIPS 203 and 204.' },
    ],
  },
  {
    id: 'marketCaps',
    minutes: '8 min',
    paragraphs: [
      'TOTAL is the market value of every cryptocurrency added together: the big number on top of every market site. Charting sites call it TOTAL, and you can read it like the chart of a coin. It is the simplest picture of the whole market. When it rises, money is coming in; when it falls, money is leaving.',
      'TOTAL2 is the same number with Bitcoin taken out: the value of all the altcoins. TOTAL3 also takes out Ether, which leaves the large and small altcoins. Comparing them shows where the money goes. If TOTAL3 rises faster than Bitcoin, people are reaching for risk. If Bitcoin holds up while TOTAL3 sinks, they are hiding in the biggest coin.',
      'Bitcoin dominance (BTC.D) is Bitcoin\'s share of TOTAL, in percent. It is not a price. It can rise while everything falls, because altcoins fall faster, and it can fall while everything rises, because altcoins rise faster. Always read it together with TOTAL.',
      'In many past cycles the money rotated: first into Bitcoin, then Ether, then large altcoins, then small coins and memecoins. Bitcoin dominance falling while TOTAL rises is the classic sign of an "altseason". It does not always come, and it can end within weeks.',
      'Stablecoin dominance is the share of the market held in dollar tokens like USDT and USDC. When it rises, people are selling coins for dollars and waiting. When it falls, those dollars are buying coins again. Traders often read it upside down: stablecoin dominance up usually means the market is going down.',
      'Ether\'s dominance and the ETH/BTC price tell you whether Ether is leading. A rising ETH/BTC has often come before money spread out to the other altcoins.',
      'How to use them: start every session with the big picture (the TOTAL trend, Bitcoin dominance and stablecoins), then look at your coin. A beautiful chart on a small coin is swimming against the tide if TOTAL3 is falling and Bitcoin dominance is rising.',
      'In this city, Trade > Spot opens with the Market pulse: TOTAL, TOTAL2, TOTAL3, the dominances and the Fear & Greed index, live from CoinGecko. Sources: CoinGecko\'s global market data; the TOTAL, TOTAL2, TOTAL3 and BTC.D market-cap indexes found on charting sites.',
    ],
    questions: [
      { prompt: 'TOTAL2 is:', choices: ['The value of all crypto, Bitcoin included', 'The value of all crypto without Bitcoin', 'The value of stablecoins only', 'Bitcoin and Ether only'], answer: 1, hint: 'TOTAL2 takes Bitcoin out; TOTAL3 also takes Ether out.' },
      { prompt: 'The whole market rises while Bitcoin dominance falls. What is most likely happening?', choices: ['Altcoins are rising faster than Bitcoin', 'Bitcoin is crashing on its own', 'Stablecoins are growing', 'Nothing at all'], answer: 0, hint: 'Dominance is a share: if it falls in a rising market, the rest grew faster.' },
      { prompt: 'Stablecoin dominance is climbing fast. It usually means:', choices: ['People are selling coins for dollars and waiting', 'New coins are being launched', 'Bitcoin is mined faster', 'Fees are falling'], answer: 0, hint: 'Money moving into dollar tokens is money leaving coins.' },
      { prompt: 'TOTAL3 leaves out:', choices: ['Bitcoin and Ether', 'Stablecoins', 'Memecoins', 'NFTs'], answer: 0, hint: 'TOTAL minus the two biggest coins.' },
      { prompt: 'A small coin\'s chart looks great, but TOTAL3 is falling and Bitcoin dominance is rising. A sensible move?', choices: ['Ignore the market and buy big', 'Size smaller or wait: the tide is against small coins right now', 'Borrow to buy more', 'Buy more because others are scared'], answer: 1, hint: 'The big picture comes first.' },
    ],
  },
  {
    id: 'flowRead',
    minutes: '8 min',
    paragraphs: [
      'Volume is how much of a coin traded in a period. The price tells you where; volume tells you how many people agreed. A breakout on high volume is believed by many traders. A breakout on thin volume is easy to push back down.',
      'Read volume against its own average: this week against the last 30 days. Price up with volume rising is healthy. Price up with volume falling is a move getting tired. A big red day on huge volume means sellers are in charge, or, after a long fall, that panic has finally run out (capitulation).',
      'Liquidity is how much you can buy or sell without moving the price. On an exchange it is the depth of the order book: the orders waiting near the price. On a decentralised exchange it is the size of the pool. Thin liquidity means slippage: you pay more going in and get less coming out. Daily volume divided by market cap (turnover) is a quick health check.',
      'Volume can be faked. Wash trading is when the same people trade with themselves to look busy. Compare volume across exchanges and with real liquidity: a tiny pool reporting huge volume is a red flag.',
      'On perpetual futures, traders borrow to bet bigger (leverage). If the price moves against them far enough, the exchange closes the position by force: a liquidation. A liquidation is a market order, so it pushes the price further, which can force out the next traders too: a cascade.',
      'A liquidation heatmap estimates, price by price, where those forced exits sit. Bright bands are clusters. Price is often pulled to the biggest nearby cluster before it turns (a "liquidity grab" or "stop hunt"), because that is where the orders are.',
      'Open interest (how many futures are open) and funding rates (what the long side pays the short side, or the reverse) show how crowded a side is. Open interest rising fast with very high funding means many traders borrowed to bet on a rise: fuel for a sharp drop.',
      'Use it: do not put your stop exactly where everyone does, just under a round number or an obvious low; prefer coins you can get out of easily; and doubt any move on thin volume. In this city, each coin\'s Full analysis shows its volume against its average and its daily turnover. Sources: exchange documentation on order books, liquidations and funding; CoinGecko volume data.',
    ],
    questions: [
      { prompt: 'The price breaks above resistance on volume far below its average. How strong is that move?', choices: ['Very strong', 'Weaker, and easier to reverse', 'Volume does not matter', 'It is always fake'], answer: 1, hint: 'Few people agreed with the move.' },
      { prompt: 'A liquidation happens when:', choices: ['An exchange force-closes a leveraged position that lost too much', 'Someone sells coins on the spot market', 'A coin is removed from an exchange', 'A wallet is hacked'], answer: 0, hint: 'Leverage has a limit; past it, the exchange closes you.' },
      { prompt: 'On a liquidation heatmap, a bright band just below the price usually means:', choices: ['Many leveraged longs would be forced out there, and price may be pulled toward it', 'A guaranteed floor for the price', 'Nothing useful', 'The coin\'s all-time high'], answer: 0, hint: 'Clusters of forced exits act like magnets.' },
      { prompt: 'A token reports $50 million of daily volume, but its only pool holds $20,000. What do you think?', choices: ['It is very liquid', 'A red flag: the volume may be fake', 'Completely normal', 'A reason to buy'], answer: 1, hint: 'Real volume needs real liquidity.' },
      { prompt: 'Funding is very positive and open interest is rising fast. That means:', choices: ['Many traders borrowed to bet on a rise, and a drop could cascade', 'The market is empty', 'Nobody uses leverage', 'Spot fees are falling'], answer: 0, hint: 'A crowded, borrowed side is fragile.' },
    ],
  },
  {
    id: 'topDown',
    minutes: '10 min',
    paragraphs: [
      'A full analysis looks at a coin from several sides, because any one of them alone misleads you. The Full analysis key in this city follows the same order as this lesson: fundamental, technical, timeframes, volume, sentiment, contract security, macro, then risk and psychology.',
      'Fundamental: what is it, who uses it, and how does it capture value? Then the numbers. Market cap is the price times the coins in circulation. Fully diluted value (FDV) is the price times every coin that will ever exist. When FDV is several times the market cap, many tokens are still to be unlocked, and new supply tends to press the price down. Look at the supply schedule, the age of the project and how far it trades from its all-time high.',
      'Technical: the chart. Trend first. Price above a rising 50-day average, with the 50-day above the 200-day, is an uptrend; the reverse is a downtrend. Then the structure: higher highs and higher lows, or lower highs and lower lows. Support is where buyers stepped in before; resistance is where sellers did. The RSI measures how stretched a move is: above 70 is overbought, below 30 oversold. Stretched is a warning, not a buy or sell signal on its own.',
      'Top-down timeframes: start with the weekly chart for the direction, use the daily to find the area, and only then the 4-hour or hourly chart to time an entry. Trade in the direction of the bigger timeframe. When the timeframes disagree, the bigger one usually wins.',
      'Sentiment is how people feel: the Fear & Greed index, community votes, how loud social media is, and the funding rate on futures. Extreme moods are where turns happen. When everyone is already greedy, who is left to buy?',
      'Contract security is part of the analysis for any token: can more be minted, can transfers be frozen, are there hidden fees, is the liquidity locked, how few wallets hold most of it? Native coins such as BTC, ETH and SOL have no token contract; their risks are the chain itself, its validators, the bridges and where you keep them. Always check a contract address on the project\'s official site.',
      'Macro: crypto trades inside the world economy. Interest rates, the US dollar, the amount of money in the system, flows into crypto funds and regulation move every risk asset. In past cycles Bitcoin\'s halving, every four years, also shaped the rhythm.',
      'Put it together as a plan, not a prediction: "Weekly up, daily pulled back to support, volume normal, sentiment neutral, macro supportive: a practice buy near support, a stop just below it, a target at the last high." Then check that the reward is at least twice the risk. In this city, every listed coin and any coin from CoinGecko has a Full analysis key. Sources: CoinGecko market data; standard definitions of moving averages and the RSI (J. Welles Wilder).',
    ],
    questions: [
      { prompt: 'A coin\'s fully diluted value is 5 times its market cap. What does that suggest?', choices: ['Many tokens are still to be unlocked, and new supply may press the price', 'The coin is cheap', 'There is no supply left', 'It is a stablecoin'], answer: 0, hint: 'FDV counts every token that will ever exist.' },
      { prompt: 'Analysing top-down means:', choices: ['The weekly for direction, the daily for the area, a short timeframe only for the entry', 'Only the one-minute chart', 'Buying whatever trends on social media', 'Ignoring charts'], answer: 0, hint: 'Big picture first, then zoom in.' },
      { prompt: 'The RSI is 78. What does that mean?', choices: ['The move is stretched: chasing it risks buying the top', 'A crash is guaranteed', 'It is oversold', 'The coin is safe'], answer: 0, hint: 'Above 70 is overbought: a warning, not a signal on its own.' },
      { prompt: 'Which of these is a contract security check for a token?', choices: ['Whether the mint authority can still create more tokens', 'The colour of its logo', 'How many followers it has', 'A celebrity\'s post about it'], answer: 0, hint: 'Who can change the token after you buy it?' },
      { prompt: 'The weekly trend is down, but the hourly chart looks great. What usually wins?', choices: ['The bigger timeframe: size smaller or wait', 'The hourly, always', 'Borrow the maximum', 'Neither matters'], answer: 0, hint: 'Trade with the tide, not the ripple.' },
    ],
  },
  {
    id: 'cycleRisk',
    minutes: '10 min',
    paragraphs: [
      'A bull market is a long rise with higher highs; a bear market is a long fall with lower lows. In crypto both are extreme: rises of several times, and falls of 70 to 90% for many coins. Knowing which one you are in changes everything. In a bull market, dips get bought; in a bear market, rallies get sold.',
      'A bull checklist (the more you can tick, the stronger it is): Bitcoin above its 200-day average; the 50-day above the 200-day (a "golden cross"); new highs on Bitcoin, then on large coins; TOTAL rising while the stablecoin share falls; money flowing into Bitcoin and Ether funds; interest rates falling or expected to. The bear checklist is the mirror: below the 200-day, a "death cross", lower highs, the stablecoin share rising, money leaving the funds, rates rising.',
      'Late-cycle warning signs: everyone around you talks about crypto, small coins double in a day, extreme greed for weeks, very high funding, new coins launched every minute. Early-cycle signs are the opposite: boredom, fear, and nobody asking.',
      'Risk management keeps you in the game. Risk a small, fixed part of your money on each trade; many traders use 1 to 2%. Decide the stop first, then the size: position size = money at risk ÷ distance to the stop. Example: with $1,000 and 1% risk, you risk $10; with the stop 5% away, the position is $200. Take only trades where the target is at least twice as far away as the stop.',
      'Rules that save accounts: never move a stop further away; never add to a losing trade unless that was the plan before you entered; never trade money you need; and remember that leverage multiplies mistakes faster than it multiplies skill.',
      'Trading psychology: FOMO is buying because it is moving. Revenge trading is trying to win a loss back fast, with a bigger trade. Confirmation bias is reading only what agrees with you. Overconfidence comes after a winning streak. The defences: a written plan before every click, a journal of every trade and why you took it, and a break after a loss.',
      'Do not trust leaderboards and PnL screenshots. One trick was posted openly: open two anonymous accounts, put a huge long on one and an equal short on the other (so the owner barely loses overall), wait until one of them tops a public leaderboard, abandon the other, and show the winner as proof of skill. Others hide their losses or run many accounts and post only the best. Judge a trader by a long, public, checkable record, and your own decisions by your plan, never by someone else\'s screenshot.',
      'In this city, the Market pulse ticks the bull checklist live, and each coin\'s Full analysis sizes a practice trade at 1% of your earned cash. Practise with in-game cash only. This lesson is education, not financial advice. Sources: common fixed-fraction position sizing; public posts describing how trading leaderboards are gamed (December 2026).',
    ],
    questions: [
      { prompt: 'You have $1,000, risk 1% per trade, and your stop is 5% below the entry. How big is the position?', choices: ['$200', '$1,000', '$50', '$10'], answer: 0, hint: 'Money at risk ($10) divided by the distance to the stop (5%).' },
      { prompt: 'Which of these is a bull-market sign?', choices: ['Bitcoin above its 200-day average and making new highs', 'The stablecoin share rising fast', 'A death cross', 'Lower highs every month'], answer: 0, hint: 'Trend up, new highs.' },
      { prompt: 'Someone shows a giant PnL from the top of a leaderboard. The best reading?', choices: ['It proves they are a genius', 'Leaderboards can be gamed, for example a long and a short on two accounts, keeping the winner: judge a long, checkable record', 'Copy every trade they make', 'Send them money to manage'], answer: 1, hint: 'One winning account can hide a losing twin.' },
      { prompt: 'Your trade hits its stop. What is revenge trading?', choices: ['Opening a bigger trade at once to win it back', 'Writing it in your journal', 'Taking a break', 'Reviewing your plan'], answer: 0, hint: 'The urge to get even fast.' },
      { prompt: 'Which rule protects you most?', choices: ['Risk a small, fixed part per trade, with the stop decided first', 'Move the stop further away when losing', 'Always add to losers', 'Use maximum leverage'], answer: 0, hint: 'Survive first; profits come from still being in the game.' },
    ],
  },
  {
    id: 'records',
    minutes: '7 min',
    paragraphs: [
      'A public explorer shows a transfer that was already sent: status, sender, receiver, asset, and chain. A screenshot can say anything. The fields are the record.',
      'Match the address character by character. A nickname in an app is not the address. The wrong chain can show a similar transfer that is not the one you meant.',
      'Failed is not success. Pending has not landed. "It went through" is a sentence someone can type. Success is a status on the transaction itself.',
      'Nothing in this city writes a transaction. The practice ledger, the CV, and a pledge are local notes. Do not treat them as a hash, and do not send a phrase to anyone who offers to "put them on-chain" for you.',
      'Sources: the fields a block explorer records (status, from, to, value, chain). This city’s own rule that the ledger stays local.',
    ],
    questions: [
      {
        prompt: 'A careful read of a transfer starts with:',
        choices: ['A cropped screenshot', 'The fields: status, from, to, asset, and chain', 'The sender’s rank', 'The theme song'],
        answer: 1,
        hint: 'Those fields are the record. A caption is not.',
      },
      {
        prompt: 'A nickname in an app:',
        choices: ['Is the address', 'Is not the address. Compare the characters', 'Is a course pass', 'Moves the ladder'],
        answer: 1,
        hint: 'Names are labels. The address is the characters.',
      },
      {
        prompt: 'A pending transaction:',
        choices: ['Has already paid you', 'Has not landed. Success is a status, not a caption', 'Is a seed phrase', 'Files your CV'],
        answer: 1,
        hint: 'Pending means it has not landed.',
      },
      {
        prompt: 'Grind District’s ledger:',
        choices: ['Is a mainnet transaction', 'Is a local practice note. It is not a hash and not a wallet', 'Needs a signature before the menu opens', 'Retires carbon when you copy it'],
        answer: 1,
        hint: 'Local notes. Not a chain record.',
      },
    ],
  },
]

// The café board: today's market talk in plain words, each with what it means for you.
const BULL: Array<[string, string]> = [
  ['Prices are climbing and the trading floor is busy.', 'Rising prices tempt people to bet big. Decide how much you can lose before you trade, not after.'],
  ['Campus is paying stipends for passed courses.', 'Learning pays here. Understand a thing before you put money on it.'],
  ['Influencer Row is buzzing with hot tips.', 'A loud post is not research. Ask who is talking, and what they gain if you buy.'],
  ['The Carbon desk has a queue for pledges.', 'Pledges here are practice. A real carbon credit needs proof of what was cut and who measured it.'],
  ['Homes on the house row are in demand.', 'When everything feels hot, slow down. A good deal is still there after a night of thinking.'],
]

const BEAR: Array<[string, string]> = [
  ['Prices are falling, but the city is open.', 'Down markets are a good time to learn and build. Your skills keep their value.'],
  ['Risky trades get louder when people lose money.', 'Trying to win it all back fast is how losses grow. You can walk past.'],
  ['Nobody gets paid for panic.', 'Selling in fear locks in a loss. Take a walk, train at the gym, come back calm.'],
  ['Your CV does not drop when prices do.', 'Courses, certificates and the work you have done stay yours, whatever the market does.'],
  ['Homes stay open when prices fall.', 'Real life goes on in a down market. Pay your bills first, then save.'],
]

export const COURSES: Course[] = [...BASE_COURSES, ...MORE_COURSES, ...WORLD_COURSES, ...ACADEMY_COURSES, marketing, corporateRecordsCourse]

export function courseById(id: SkillId): Course | undefined {
  return COURSES.find((course) => course.id === id)
}

/** Today's three lines on the café board, each with what it means (the same three all day). */
export function cafeBoard(season: Season, day: string): Array<[string, string]> {
  const pool = season === 'bull' ? BULL : BEAR
  const start = [...day].reduce((sum, char) => sum + char.charCodeAt(0), 0) % pool.length
  return [0, 1, 2].map((offset) => pool[(start + offset) % pool.length] ?? pool[0]!)
}

export function headlines(season: Season, day: string): string[] {
  return cafeBoard(season, day).map(([h]) => h)
}

export function grade(course: Course, picks: number[]): { ok: boolean; hints: string[] } {
  const hints = course.questions.map((question, index) => (picks[index] === question.answer ? '' : question.hint))
  return { ok: hints.every((hint) => hint === ''), hints }
}

export function everySkillHasCourse(): boolean {
  const ids = new Set(COURSES.map((course) => course.id))
  return SKILL_ORDER.every((id) => ids.has(id)) && ids.size === SKILL_ORDER.length
}
