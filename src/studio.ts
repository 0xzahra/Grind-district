import { workedCutaway, type Cutaway } from './campusWorkedVisuals.ts'
import { VIBE_CHAPTERS, VIBE_READING } from './vibeCodingData.ts'
import { COURSES, type Question } from './courses.ts'
import type { SkillId } from './logic.ts'
import { lessonDisplayTitle } from './lessonDisplayTitle.ts'
import { biteCards } from './mentorLines.ts'
import { notes, type Scene } from './studioNotes.ts'
import { LIFE } from './lifeLessons.ts'

export type Beat = { text: string; heading: string; scene: Scene; labels: string; level: string; ha?: string; yo?: string; campusChart?: 'probe' | 'replay'; cutaway?: Cutaway; cutawayStage?:0|1|2 }
export type Film = { id: string; title: string; beats: Beat[]; checks: Question[]; anchors: number[]; sources: string; course?: SkillId }
const cases: [string,Scene,string,string,string,string,string][] = [
 ['Spot the scam','chat','Urgent DM|Stop|Verify','A dean’s voice asks you to pay a new number before noon. Audio can be cloned. Verify the request through a number from the school directory.','How do you verify the fee?','Call the published office number','Ask the same sender again'],
 ['Follow the payment','wire','Hash|Status|Recipient','A client shows a success screen. Paste the hash into the correct network explorer. A successful transfer to another address does not pay your invoice.','The recipient differs. Deliver the file?','Wait and reconcile the address','Deliver because it says success'],
 ['Price the bounty','bars','₦30k prize|₦4k cost|₦26k net','A single winner gets ₦30,000. You spend ₦4,000 on data. You could net ₦26,000 or lose ₦4,000 plus your time. Read who owns rejected entries.','What income is guaranteed?','None','₦26,000'],
 ['What do you own?','venn','Equity|Price|Claim','The terms promise cash linked to a share price. There is no transfer of shares or voting rights. Your claim depends on the issuer paying.','Can you vote at the company meeting?','No, the terms only track price','Yes, the ticker matches'],
]
const lifeAnchors: Record<string,number[]> = {
 growth:[1,3,0], discipline:[1,0,2], consistency:[1,2,4], psychology:[0,1,2], procrastination:[0,1,4],
 listening:[1,3,4], conversation:[0,1,3], speaking:[0,2,4], temperament:[0,2,3], ethics:[2,1,4],
}
const sides: Partial<Record<SkillId,[string, Scene, string, string, string, string, string]>> = {
 internet:['Your data budget','matrix','Need|Want|Later','Draw two axes, essential vs optional and now vs later. Reserve data for today’s application before a video subscription. Plan for next month’s fees.','What gets funded first?','The application due today','Another streaming plan'],
 money:['Money habits','scale','Income|Needs|Reserve','Split a one-off fee into essentials, a reserve and flexible spending. A good month does not make the next invoice certain.','A new device needs monthly payments. What first?','Check recurring income','Count an unpaid invoice as cash'],
 web2Skill:['Client etiquette','chat','Scope|Deadline|Fee','A client asks for a logo by Friday. Confirm formats, revision limits, price and a payment milestone in writing before starting.','Which reply protects both parties?','One design, two edits, Friday. Can we agree the fee?','I can do anything you want.'],
 builderPaths:['Ship safely','steps','Prototype|Test|Pilot','A generated timetable works on your laptop. Invite one class to try it on cheap phones with slow data. Provide a paper fallback.','What would show reliability?','Students finding the right bus under poor coverage','The demo loading once'],
 community:['Listen first','chat','Hear|Reflect|Ask','A student says the wallet is broken. Repeat the issue, then ask what they saw. Never ask for recovery words or a screenshot with secrets.','Choose your first reply.','Did it fail before or after confirmation?','Send everything on your screen.'],
 stockTokens:['Read a company','bars','Sales|Profit|Cash','An NGX-listed firm reports ₦10m sales and ₦2m profit. If customers owe ₦7m, check cash flow, debt and the auditor’s notes before assuming it can pay a dividend.','Which report traces actual cash movements?','Cash flow statement','A chart of the share price'],
 moneyPaths:['Real-world claims','chain','Issuer|Asset|Rights','For gold, ask who holds the bars and who can redeem. For property, look up the legal title. A token in a fund holding government bills may represent fund units.','Where are the rights defined?','Legal terms and underlying records','The token name'],
 agents:['AI work without coding','wire','Brief|Draft|Review','Pair a language student with a DAO researcher. Agree on a glossary, compare the draft to the original proposal and mark unresolved numbers before quoting a fee.','What belongs in the portfolio?','An approved sample with corrections explained','The private source folder'],
}
const resources: Partial<Record<SkillId,string>> = {
 nfts:'Uploading stores a file. Minting records a token. Listing sets an asking price. None of these means a sale. Compare the costs in the NFT creator workshop. Sources: Zahra’s creator guide, Ethereum and IPFS documentation.',
 stockTokens:'SEC Nigeria · Registered operators | NGX · Find a Broker | Investor.gov · Stocks | SEC · Statement on tokenization',
 risk:'BabyPips · Position sizing', spot:'BabyPips · Japanese candlesticks | Zahra’s library · Candlestick Patterns',
 solCheck:'Solana documentation · Set Authority | CoinGecko · Onchain markets',
 agents:'Rank two replies by comparing them. Rate one reply against a rubric. Check what the source says, what the tool returned and what the agent was allowed to do. Try both roles in AI studio. Sources: Grind District’s agent rules and OpenAI’s evaluation and safety guides.',
 quantumKeys:'NIST · Post-quantum cryptography standards', topDown:'Zahra’s library · Moving Averages and Ilimin Trading a Matakin Farko',
 flowRead:'Coinalyze, CoinGlass and CoinAnk · Derivatives dashboards', builderPaths:'The Builder Transformation Playbook | Getting Started in Tech',
}
const corrections: Partial<Record<SkillId,Record<number,string>>> = {
 stockTokens:{0:'Some tokenised securities convey ownership. Others only track a price. In this worked example, you hold a tracker with no shareholder vote.',1:'The example issuer holds shares through a custodian and promises economic exposure. Actual terms vary by product and jurisdiction.',3:'In this example dividends are reinvested through a changing share-to-token ratio. Other products can pay cash or exclude dividends.',4:'An issuer may limit eligibility, require identity checks, restrict transfers or pause redemptions.',6:'Find the issuer’s own list and check the network and contract. A share identifier alone cannot identify a token.',8:'Share and token trading hours may differ. Compare timestamps and the share-to-token ratio before comparing prices.',9:'Weekend token prices can differ from the last share price. The next market opening can change that gap.',10:'A premium or discount can reflect stale quotes, trading fees or limited redemption. There is no guaranteed arbitrage.',12:'A $5,000 order in a $150,000 pool may move the price materially. Simulate the exact trade because available liquidity depends on pool design.'},
 quantumKeys:{2:'Imagine seeing a post claiming a breakthrough in computing.',3:'A famous name and an urgent deadline make the post travel quickly.',4:'First separate the prediction from a published demonstration.',5:'Check whether independent researchers reproduced it and which key sizes they tested.',6:'Warnings about future risk do not prove a present break. A real demonstration needs a clear method, parameters and evidence.'},
 w4Boss:{3:'A unique ticket can be represented by an NFT. A DAO can organise votes. The organiser still decides which tickets it honours.'},
 flowRead:{12:'Heatmap levels depend on assumptions about entry prices and leverage. Positions can close or add margin before price reaches a coloured zone.'},
 earnWays:{3:'Choose one way to start. Use the Earning Map on your path to find a first task.'},
}
const intro = (heading:string,scene:Scene,labels:string,text:string,level:string):Beat => ({heading,scene,labels,text,level})
const decision = (i:number,prompt:string,yes:string,no:string,hint:string):Question => ({prompt,choices:i%2?[no,yes]:[yes,no],answer:i%2,hint})
export const teenLessons=['internet','chainBlocks','listening','speaking','ethics']
export function filmFor(id:string): Film | null {
 if (id==='challenge') return {id,title:'Campus Challenge',beats:cases.map(([h,s,l,t],i)=>intro(h,s,l,t,['BUILD','EARN','EARN','OWN'][i]!)),checks:cases.map((c,i)=>decision(i,c[4],c[5],c[6],c[3])),anchors:[0,1,2,3],sources:'FTC · Crypto scams | Ethereum.org · Transactions | SEC · Tokenization'}
 const x=LIFE.find(x=>x.id===id)
 if (x) return {id,title:x.title,beats:x.cards.map(c=>({...intro(c.h,c.scene,c.labels,c.t,'LIFE SKILLS'),cutaway:workedCutaway(id,c.t)})),checks:x.quiz.map(q=>({prompt:q.q,choices:q.options,answer:q.right,hint:q.why})),anchors:lifeAnchors[id]!,sources:x.turn}
 const course=COURSES.find(c=>c.id===id)
 if (!course||course.id==='w1Boss'||course.id==='marketing') return null
 const key=course.id
 const [anchors,pillar,scene,labels,example,deeper,ha,yo]=notes[key]
 const title=lessonDisplayTitle(key)
 const agentChapters = key === 'agents' ? [
 'Start with AI',
 'From AI to agents',
 'Agent, bot or sniper bot?',
 'How the loop works',
 'Recognise a city agent',
 'Consoles and frameworks',
 'What Markdown files do',
 'Hermes and OpenClaw files',
 'Hosting, VPS and model providers',
 'Compute versus inference credits',
 'Web2 and on-chain agents',
 'Jobs, prompts and payments',
 'x402, pronounced ex four-oh-two',
 'Tokens, revenue and costs',
 'Build your first practice agent'
 ] : []
 const agentCards = key === 'agents' ? course.paragraphs.map(p => biteCards([p])) : []
 const vibeBeats = key === 'building' ? VIBE_CHAPTERS.flatMap(chapter => biteCards([chapter.te]).map(text => ({text, heading:chapter.title}))) : []
 const beatInputs = key === 'building'
   ? [...vibeBeats, ...biteCards(course.paragraphs.slice(VIBE_CHAPTERS.length)).map(text => ({text, heading:'Show what you built'}))]
   : key === 'agents'
   ? agentCards.flatMap((cards, chapter) => cards.map(text => ({text, heading:agentChapters[chapter] ?? title})))
   : biteCards(key === 'wallets' ? course.paragraphs.slice(0,4) : course.paragraphs).map(text => ({text, heading:title}))
 const beats=beatInputs.map(({text:t,heading},i)=> {
   const text=key==='agents' ? t : corrections[key]?.[i]??t
   const [mode,names]=key==='chainTraits'&&i===0 ? ['network','Independent node A|Independent node B|Independent node C'] as const : direction(text,scene,labels,i)
   return intro(heading,mode,names,text,pillar+' · Basics')
 })
 beats.push({...intro('Try it on campus',scene,labels,example,pillar+' · Applied'),ha,yo},intro('Look closer',scene,labels,deeper,pillar+' · Advanced'))
 // Put the narrated chart on screen, not a decorative price series.
 if (key==='tradeCandles') {
   beats[0]!.campusChart='probe'
   for (const beat of beats.slice(1)) {
     if (beat.text.includes('closes 98') || beat.text.startsWith('A bar that does close')) beat.campusChart='replay'
     else if (beat.text.includes('reaches 102') || beat.text.includes('touches 102')) beat.campusChart='probe'
   }
 }
 // Keep the existing illustrated wallet film and its spoken checks aligned. Add wallet types as separate reading beats.
 if (key==='wallets') beats.push(...biteCards(course.paragraphs.slice(4)).map(text => intro('Wallet types',scene,labels,text,pillar+' · Basics')))
 // Show the rollup receipt before asking what inclusion means, then introduce the layer labels.
 if(key==='layers'){ const receipt=beats.splice(9,1)[0]!; beats.splice(8,0,receipt) }
 for(const beat of beats){
   beat.cutaway=workedCutaway(key,beat.text)
   if(beat.cutaway==='diamond'&&beat.text.startsWith('In a simulated diamond'))beat.cutawayStage=1
 }
 const checks=course.questions.slice(), points=anchors.map(i=>i+vibeBeats.length)
 if(key==='agents') {
   const lastCard=(chapter:number)=>agentCards.slice(0,chapter+1).reduce((n,cards)=>n+cards.length,0)-1
   const city=lastCard(4)
   points.splice(0,points.length,lastCard(3)+1,city-1,city,city-2,lastCard(8),lastCard(9),lastCard(12))
 }
 const side=sides[key]
 if (side) {
   // The Internet budget example remains part of the film/reading, but isn't an extra graded internet decision.
   if(key!=='internet')points.push(beats.length)
   beats.push(intro(side[0],side[1],side[2],side[3],'INTERLUDE'))
   if(key!=='internet')checks.push(decision(beats.length,side[4],side[5],side[6],side[3]))
 }
 return {id,title,beats,checks,anchors:points,course:key,sources:resources[key]??course.paragraphs.find(p=>/^Sources?:/i.test(p))??'Grind District · Practice with play money'}
}
function direction(text:string,base:Scene,names:string,i:number):[Scene,string] {
 if(!i)return [base,names]
 const rules:[RegExp,Scene,string][]=[
 [/server|packet|protocol/i,'wire','Request|Server|Reply'],[/phrase|private key|recovery/i,'shield','Secret|Private|Backup'],
 [/candle|RSI|moving average/i,'candle','Open|High & low|Close'],[/urgency|support|scam|messages?/i,'chat','Message|Pause|Check'],
 [/hash|previous block|ledger/i,'chain','Record|Hash|Next block'],[/fee|slippage|spread/i,'bars','Quoted|Cost|Received'],
 [/holder|supply|dominance/i,'pie','Part|Rest|Total'],[/inflation|volatil|price falls/i,'line','Start|Change|End'],
 [/portfolio|demonstrate|project/i,'steps','Task|Sample|Proof'],[/decentral|security|trade.off/i,'venn','Access|Trust|Control'],
 [/payment|invoice|address|transfer/i,'wire','Sender|Network|Recipient'],[/risk|loss|borrow/i,'scale','Risk|Budget|Limit'],
 ]
 const match=rules.find(([pattern])=>pattern.test(text))
 return match?[match[1],match[2]]:[base,names]
}

// Reading and market examples open only when the learner selects a link.
const links = [
 ...VIBE_READING.map(([label,url]): [string,string,string] => [label,url,'building']),
 ['OpenAI · Token pricing', 'https://developers.openai.com/api/docs/pricing', 'building'],
 ['Anthropic · Claude pricing', 'https://platform.claude.com/docs/en/about-claude/pricing', 'building'],
 ['Google · Gemini API pricing', 'https://ai.google.dev/gemini-api/docs/pricing', 'building'],
 ['Vercel · Preview and production', 'https://vercel.com/docs/deployments/environments', 'building'],
 ['Ethereum · Transactions', 'https://ethereum.org/en/developers/docs/transactions/', 'explorer wallets custody chainBlocks chainHistory records layers challenge defi swapFees'],
 ['Binance Academy · Spot markets', 'https://www.binance.com/en/academy/articles/what-is-a-spot-market-and-how-to-do-spot-trading', 'spot liquidity swapFees'],
 ['Coinbase · Stablecoins', 'https://www.coinbase.com/learn/crypto-basics/what-is-a-stablecoin', 'stables earnWays p2pSharks'],
 ['Investor.gov · Stocks', 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/stocks', 'stockTokens moneyPaths money'],
 ['SEC Nigeria · Check an operator', 'https://sec.gov.ng/', 'stockTokens moneyPaths scams'],
 ['Nigerian Exchange', 'https://ngxgroup.com/exchange/', 'stockTokens moneyPaths'],
 ['Coinalyze', 'https://coinalyze.net/', 'flowRead'],
 ['CoinGlass', 'https://www.coinglass.com/', 'flowRead'],
 ['OpenAI · Comparing and rating answers', 'https://developers.openai.com/api/docs/guides/evaluation-best-practices', 'agents'],
 ['Ethereum.org · Decentralized apps', 'https://ethereum.org/en/developers/docs/dapps/', 'apps useCases'],
 ['Ethereum.org · Stablecoins', 'https://ethereum.org/en/stablecoins/', 'apps stables'],
 ['AGENTS.md · How to guide coding agents', 'https://agents.md/', 'agents'],
 ['Nous Research · Hermes agent files', 'https://github.com/NousResearch/hermes-agent/blob/main/website/docs/user-guide/which-file-does-what.md', 'agents'],
 ['OpenClaw · Workspace files', 'https://docs.openclaw.ai/concepts/agent-workspace', 'agents'],
 ['Khronos · OpenCL compute standard', 'https://www.khronos.org/opencl/', 'agents'],
 ['Virtuals · Agent Token mechanics', 'https://os.virtuals.io/agent-identity/token/overview', 'agents'],

 ['Hugging Face · Inference and compute credits', 'https://huggingface.co/docs/inference-providers/main/pricing', 'agents'],
 ['IBM · What is AGI?', 'https://www.ibm.com/think/topics/artificial-general-intelligence', 'agents'],
 ['x402 Foundation · Payment protocol', 'https://github.com/x402-foundation/x402', 'agents stables'],
 ['OpenAI · Tools, approvals and safety', 'https://developers.openai.com/api/docs/guides/agent-builder-safety', 'agents'],
 ['CoinGecko · Movers', 'https://www.coingecko.com/en/crypto-gainers-losers', 'marketCaps memes'],
 ['CoinMarketCap · Movers', 'https://coinmarketcap.com/gainers-losers/', 'marketCaps'],
 ['Binance · Markets', 'https://www.binance.com/en/markets/overview', 'marketCaps spot'],
 ['Crypto Bubbles', 'https://cryptobubbles.net/', 'marketCaps'],
 ['CoinAnk', 'https://coinank.com/', 'flowRead'],
 ['DYOR', 'https://dyor.io/', 'memes'],
 ['FTC · Crypto scams', 'https://consumer.ftc.gov/articles/what-know-about-cryptocurrency-and-scams', 'scams redFlags w2Boss custody p2pSharks challenge airdrops'],
 ['Solana · Token authorities', 'https://solana.com/docs/tokens/basics/set-authority', 'solCheck memes'],
 ...VIBE_READING.map(([label,url]): [string,string,string] => [label,url,'building']),
 ['OpenAI · Token pricing', 'https://developers.openai.com/api/docs/pricing', 'building'],
 ['Anthropic · Claude pricing', 'https://platform.claude.com/docs/en/about-claude/pricing', 'building'],
 ['Google · Gemini API pricing', 'https://ai.google.dev/gemini-api/docs/pricing', 'building'],
 ['Vercel · Development, preview and production', 'https://vercel.com/docs/deployments/environments', 'building'],
 ['Solana · Practice networks', 'https://solana.com/developers/docs/references/clusters', 'building'],

 ['BabyPips · Position sizing', 'https://www.babypips.com/learn/forex/position-sizing', 'risk cycleRisk'],
 ['Investor.gov · Bonds', 'https://www.investor.gov/introduction-investing/investing-basics/investment-products/bonds-or-fixed-income-products/bonds', 'moneyPaths'],
 ['BabyPips · Candlesticks', 'https://www.babypips.com/learn/forex/what-is-a-japanese-candlestick', 'topDown spot'],
 ['US SEC · Statement on tokenization', 'https://www.sec.gov/newsroom/speeches-statements/peirce-statement-tokenized-securities-070925', 'stockTokens challenge'],
 ['Zahra’s creator guide · 2024 marketplace examples', 'https://0xzahra.medium.com/how-to-upload-your-artwork-mint-sell-your-nfts-complete-guide-205566173b08', 'nfts'],
 ['ERC-721 · Ownership and approvals', 'https://eips.ethereum.org/EIPS/eip-721', 'nfts'],
 ['IPFS · Keeping artwork available', 'https://docs.ipfs.tech/concepts/persistence/', 'nfts'],
 ['ERC-2981 · Royalty requests', 'https://eips.ethereum.org/EIPS/eip-2981', 'nfts'],
] as const
export const readingFor = (id: string) => links.filter(([, , lessons]) => lessons.split(' ').includes(id))
