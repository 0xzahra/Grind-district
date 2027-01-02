// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
import { SKILL_META, type SkillId, type RankId, type Save } from './logic.ts'

// A private learning path alongside the existing city rank. Never reads rank XP,
// real wallet, purchases, balance, or grant eligibility; no progression migration.
type Decision = { prompt: string; options: readonly string[]; correct: number; why: string }
export type Milestone = { id: RankId; name: string; focus: string; skills: readonly SkillId[]; decisions: readonly Decision[] }
export const FINANCIAL_LADDER: readonly Milestone[] = [
  { id:'shrimp', name:'Foundation', focus:'Learn how money and the Internet work.', skills:['internet','money'], decisions:[
    {prompt:'Your first ₦20,000 comes in. Which plan protects your next week?',options:['Spend it all on a token','Separate essentials, a reserve and spending','Buy a course before checking the syllabus'],correct:1,why:'Know what must be paid first. A reserve reduces pressure to take bad risks.'},
    {prompt:'A link promises guaranteed earnings. What is your first step?',options:['Verify the source and the offer independently','Send your wallet recovery phrase','Pay before asking questions'],correct:0,why:'Verification comes before committing money or personal information.'}] },
  { id:'crab', name:'Stability', focus:'Protect your earnings, manage expenses and avoid traps.', skills:['redFlags','wallets'], decisions:[
    {prompt:'A fictional monthly income is ₦60,000 and essentials cost ₦45,000. What is the maximum left before other costs?',options:['₦105,000','₦45,000','₦15,000'],correct:2,why:'Income minus essentials leaves ₦15,000. It is not automatically safe to spend all of it.'},
    {prompt:'A familiar account requests a transfer urgently. What do you do?',options:['Verify through a separate trusted channel','Pay because the profile looks real','Share your authentication code'],correct:0,why:'Known accounts can be compromised; use an independent channel.'}] },
  { id:'fish', name:'Earn', focus:'Build reliable income through useful skills.', skills:['earnWays','web2Skill'], decisions:[
    {prompt:'A client praises your work but will not discuss payment. What establishes demand?',options:['A paid pilot with an agreed scope','More likes','A large but vague promise'],correct:0,why:'A specific paid commitment is stronger evidence than praise.'},
    {prompt:'A job offer asks you to pay a joining fee before explaining the role. What is safest?',options:['Borrow the fee','Verify the employer and written payment terms first','Send identity documents to speed up hiring'],correct:1,why:'A legitimate offer should have clear duties and terms; do not pay or share sensitive data blindly.'}] },
  { id:'dolphin', name:'Independence', focus:'Build marketable skills, a reserve and a work record.', skills:['w5Boss','marketing','moneyPaths'], decisions:[
    {prompt:'Your practice business earns ₦120,000 this month. Essential costs are ₦80,000 and future bills need ₦20,000. What remains?',options:['₦20,000','₦40,000','₦120,000'],correct:0,why:'Subtract both current costs and known obligations; the remainder is a potential reserve.'},
    {prompt:'Which work sample gives a prospective client useful evidence?',options:['A claim of being an expert','A screenshot of a wallet balance','A concrete problem, action and verifiable outcome'],correct:2,why:'Show the work, process and result, without claiming qualifications you have not earned.'}] },
  { id:'shark', name:'Ownership', focus:'Understand business finances and test demand before scaling.', skills:['corporateRecords','builderPaths','building'], decisions:[
    {prompt:'A fictional company reports ₦100m revenue, ₦15m profit, ₦2m cash and ₦40m overdue invoices. What concern comes first?',options:['Assume profit equals cash','Check collections, cash obligations and timing','Increase spending immediately'],correct:1,why:'Reported profit and cash available to pay bills are different.'},
    {prompt:'A small product has paying customers but many stop returning. What should the founder do before more expansion?',options:['Add unrelated buildings','Buy followers','Talk to leaving customers and measure retention'],correct:2,why:'Understand churn and fix the core experience before scaling costs.'}] },
  { id:'whale', name:'Resilience', focus:'Evaluate diversified risk, cash flow and sustainable decisions.', skills:['risk','tradeLabRisk','cycleRisk','topDown'], decisions:[
    {prompt:'In a fictional portfolio, almost all wealth depends on one volatile asset. What reduces concentration risk?',options:['Add leverage to the same asset','Plan diversification and keep spending reserves separate','Treat the current chart as guaranteed'],correct:1,why:'Diversification and reserves can reduce dependence on one outcome; they do not guarantee returns.'},
    {prompt:'A market falls while essential bills are due. Which decision best protects the plan?',options:['Keep essentials funded and reassess risk before new decisions','Use bill money to chase losses','Ignore obligations until the market recovers'],correct:0,why:'A resilient plan puts obligations and risk control before speculative gains.'}] },
]

export function passedLessons(m:Milestone, skills:Save['skills']):SkillId[] { return m.skills.filter(id => skills[id]?.passed === true) }
export function validCompletion(value:unknown): RankId[] {
  if(!Array.isArray(value))return []
  // Require a contiguous path; no advancing by wallet balances or selectively setting a later record.
  const completed:RankId[]=[]
  for(const step of FINANCIAL_LADDER){if(!value.includes(step.id))break;completed.push(step.id)}
  return completed
}
export function nextMilestone(value:unknown): Milestone|undefined { return FINANCIAL_LADDER[validCompletion(value).length] }
export function eligible(m:Milestone,skills:Save['skills'],completed:unknown): boolean {
  return nextMilestone(completed)?.id===m.id && passedLessons(m,skills).length===m.skills.length
}
export function scoreMilestone(m:Milestone,picks:readonly number[]):boolean {
  return picks.length===m.decisions.length && m.decisions.every((d,i)=>picks[i]===d.correct)
}
export function milestoneLessonTitle(id:SkillId){return SKILL_META[id].title}
