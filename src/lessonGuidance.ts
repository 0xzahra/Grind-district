import { SKILL_META, type SkillId } from './logic.ts'
import { projects } from './labScenarios.ts'
import { practical } from '../api/_practice.ts'
type Guide = { plain:string; technical:string; surprise:[string,string] }
const g=(plain:string,technical:string,q:string,a:string):Guide=>({plain,technical,surprise:[q,a]})
// Examples describe this lesson, not an unrelated lab or a test answer.
const guides:Record<string,Guide>={
 internet:g('Draw what happens when you tap a timetable link on your phone.','Trace the request and reply. What would you show if the server timed out?','A timetable link asks for your password on an unfamiliar site. What now?','Close it. Open the school portal yourself and check the address.'),
 money:g('Make a weekly budget for food, transport and a small reserve.','Subtract fixed costs from income, then compare two plans for the remainder.','Your income changes next week. What should you update?','Recalculate available money before committing to spending.'),
 webEras:g('Compare reading a page, posting to a platform and controlling a digital item.','For each example, identify who controls access and what can be transferred.','A site calls itself Web3. What would you check?','Check who holds the keys and what rights the service actually gives you.'),
 chainBlocks:g('Follow one transaction from submission to a recorded block.','Draw a block and identify the link to its predecessor and the transaction evidence.','A screenshot claims a transfer succeeded. What now?','Check the transaction status on the correct explorer.'),
 chainTypes:g('Compare a public network with a permissioned business ledger.','List who can read, submit and validate on each example.','A private network is described as fully public. What should you inspect?','Check its actual access and validation rules.'),
 chainTraits:g('Compare who runs the computers that check a transaction.','Map the validators and identify where control is concentrated.','One operator controls every validator. What does that tell you?','Validation is concentrated even if the ledger is replicated.'),
 chainHistory:g('Place early Bitcoin and later application platforms on a timeline.','Separate a proposal date, a launch date and a later network upgrade.','A timeline gives a proposal date as the launch. How do you check?','Compare the original proposal with the first live records.'),
 trilemma:g('Compare two networks with different speed and validator requirements.','List security, decentralisation and throughput assumptions for each.','A fast network has very few validators. What trade-off should you examine?','Check how validator access and control affect decentralisation.'),
 layers:g('Place a user app, a settlement network and a data layer in a diagram.','Trace where execution, settlement and data availability occur.','An app displays a balance before settlement. What should you check?','Check the underlying settlement status, not just the app display.'),
 apps:g('Choose a real problem and decide whether a shared ledger helps.','Compare a shared ledger with a normal database for the same workflow.','A single trusted office owns all records. Is a blockchain necessary?','Not necessarily. A conventional database may be simpler.'),
 useCases:g('Compare a health record system with a public payment receipt.','List what must stay private and which parties need to verify each record.','A public ledger would expose patient details. What should change?','Keep sensitive details off-chain and review access requirements.'),
 staking:g('Compare staking rewards with the risks of locking up an asset.','Check the reward source, lock period and slashing conditions.','A staking offer promises a fixed return with no risk. What now?','Check the terms and the risks before trusting the promise.'),
 defi:g('Trace a swap from the quoted amount to the amount received.','Compare the quote, fees and price impact in a simulated pool.','The quote changes before execution. What can cause it?','Liquidity and other trades can change the execution price.'),
 liquidity:g('Compare the value of a two-token pool with simply holding both tokens.','Calculate the effect of a price change on a constant-product pool.','A pool shows fees earned. Is that the whole result?','Compare the full position with holding the original tokens.'),
 swapFees:g('Inspect a swap quote before approving a practice trade.','Separate the pool fee, price impact and network cost.','The displayed fee is small but the received amount is low. What else matters?','Check price impact and slippage as well as explicit fees.'),
 wallets:g('Practise identifying a public address and a secret recovery phrase.','Trace a mock transfer and distinguish signing from receiving.','Support asks for your recovery phrase. What now?','Do not share it. Contact support through its official channel.'),
 custody:g('Compare holding your own keys with using a custodian.','Identify who can authorise transfers and what recovery options exist.','A platform freezes withdrawals. What does that show?','Custody and access depend on the platform’s controls.'),
 explorer:g('Find a practice transaction using its hash on the correct explorer.','Inspect status, sender, recipient, amount and chain.','A screenshot says paid. What evidence is stronger?','The transaction record on the correct chain.'),
 records:g('Read the fields on a sample transfer.','Compare the recipient and amount against the original request.','The status is pending. Has it settled?','Wait for the required confirmation status.'),
 spot:g('Place a simulated spot order and compare bid and ask.','Compare a limit order with a market order and the spread.','A market order fills above the last price. Why?','Available sell orders and liquidity determine the fill.'),
 risk:g('Set a loss limit before a simulated position.','Calculate position size using the planned exit and account risk.','A stop fills worse than planned. What should the model include?','Allow for gaps, fees and slippage.'),
 tradeFoundations:g('Compare a limit order and a market order in a simulation.','Read the order book and identify the spread before placing an order.','A limit order is not filled. Is the order broken?','A matching price and available liquidity are required.'),
 tradeLabRisk:g('Size a practice position using a loss budget.','Compare planned loss, fees and a worse fill scenario.','An exit is guaranteed at the stop price. Is that always true?','No. Gaps and low liquidity can worsen the fill.'),
 agents:g('Describe a task an agent can do and where a person must approve it.','Map the inputs, tools, checks and stopping conditions.','An agent asks for a payment. What should you check?','Verify the recipient and budget, then require approval.'),
}
export function lessonGuidance(id:string):Guide{
 const own=guides[id];if(own)return own
 if(practical(id))return projects[id]
 const title=SKILL_META[id as SkillId]?.title??'this topic'
 return g('Explain '+title+' in your own words using a concrete example.','Identify the evidence, assumptions and a way to test your example.','What would make you revise your answer?','Look for new evidence or an assumption that does not hold.')
}
