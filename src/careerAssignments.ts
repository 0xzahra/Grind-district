// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
// Synthetic work samples, not actual market data, job listings or certifications.
export type Assignment = { id:string; title:string; brief:string; questions:{prompt:string; choices:string[]; correct:number; reason:string}[]; workPrompt:string; }
export const ASSIGNMENTS:Record<string,Assignment[]> = {
 investing:[
 {id:'market-1',title:'Market analyst · evidence brief',brief:'Fictional case: Token A rose 18% in a day; trading volume doubled but liquidity is thin. No project update is confirmed.',questions:[
 {prompt:'What belongs in the report?',choices:['Confirmed price change and volume, with liquidity caveat','Guaranteed continued rally','An invented explanation'],correct:0,reason:'Observed measures are evidence; a cause still needs verification.'},
 {prompt:'What is the next step?',choices:['Buy immediately','Check timestamp, venue, liquidity and primary disclosures','Treat volume as proof of safety'],correct:1,reason:'Source, freshness and tradability matter.'}],workPrompt:'Draft a short analyst note distinguishing observed facts, unknowns, risks and your next check.'},
 {id:'market-2',title:'Market analyst · conflicting sources',brief:'Fictional case: Exchange X reports 1m volume, Exchange Y 70k. A social post claims a large partnership but gives no source.',questions:[
 {prompt:'How should you reconcile the figures?',choices:['Add both regardless of pair or time','Identify pairs, time windows and possible duplication','Use the larger number alone'],correct:1,reason:'Comparable units, periods and venues come first.'},
 {prompt:'How do you present the partnership?',choices:['Unverified; seek official primary confirmation','Confirmed because the account has followers','Ignore all contrary evidence'],correct:0,reason:'Popularity is not independent corroboration.'},
 {prompt:'What should a risk conclusion say?',choices:['No loss possible','Market is safe because volume is high','Liquidity and source limitations prevent a certainty claim'],correct:2,reason:'Risk conclusions must acknowledge limitations.'}],workPrompt:'Write a source comparison, uncertainties, and scenario where your conclusion would change.'},
 {id:'market-3',title:'Market analyst · independent risk memo',brief:'Fictional case: token price +8%, pooled liquidity -35%, 60% of supply held by ten wallets. Unlock calendar unavailable.',questions:[
 {prompt:'What does the available data establish?',choices:['Insider sale proven','Concentration and liquidity warrant investigation','Guaranteed scam'],correct:1,reason:'Red flags are not proof of criminal activity.'},
 {prompt:'What can you conclude about an unlock?',choices:['No unlock exists','Unlock happened yesterday','Unknown until a reliable schedule is checked'],correct:2,reason:'Missing information must stay unknown.'},
 {prompt:'What is a safe educational decision?',choices:['Document limits and decline an unsupported trade','Leverage the price rise','Ignore liquidity'],correct:0,reason:'A no-trade decision is valid risk management.'}],workPrompt:'Prepare an evidence memo including a no-trade alternative, invalidation and missing sources.'}
 ],
 jobs:[
 {id:'community-1',title:'Community manager · first response',brief:'Fictional case: a member reports a familiar moderator sent a suspicious support link in a private message.',questions:[
 {prompt:'What do you do first?',choices:['Open the link','Advise not to click and verify through a known channel','Post the member’s private details'],correct:1,reason:'Contain exposure and independently verify.'},
 {prompt:'What should your community update say?',choices:['Name and shame without evidence','Promise all funds will be recovered','Explain verified facts, safety steps and reporting route'],correct:2,reason:'Protect privacy and avoid unsupported promises.'}],workPrompt:'Draft a short safety announcement with a clear reporting route, no real links or identifiers.'},
 {id:'community-2',title:'Community manager · incident triage',brief:'Fictional case: three members report similar fake-support messages. A moderator account may have been compromised.',questions:[
 {prompt:'Containment?',choices:['Restrict suspected access and escalate to authorized admins','Delete every member account','Share the suspected credentials'],correct:0,reason:'Narrow protective action preserves evidence and legitimate access.'},
 {prompt:'What record should you keep?',choices:['Public names and wallets','Minimal private incident timeline with authorized access','Seed phrases'],correct:1,reason:'Minimize sensitive information.'},
 {prompt:'How will members know when it is resolved?',choices:['Assume silence means fixed','Publish an unverified claim','Give a factual update and next review time'],correct:2,reason:'Communicate verified progress and residual risk.'}],workPrompt:'Write an incident response plan: containment, escalation, privacy, member message and follow-up.'},
 {id:'community-3',title:'Community manager · moderation policy',brief:'Fictional case: a sponsor demands that moderators delete genuine criticism while impersonators post fake giveaways.',questions:[
 {prompt:'What is the distinction?',choices:['Remove criticism too','Moderate impersonation and abuse, protect good-faith criticism','Keep all harmful posts'],correct:1,reason:'Conduct rules apply fairly irrespective of sponsor status.'},
 {prompt:'What should be disclosed?',choices:['Sponsored relationship and applicable policy','Private user records','Nothing'],correct:0,reason:'Transparent conflicts build trust without exposing private information.'},
 {prompt:'How should contested decisions be handled?',choices:['Ban appeals','Let sponsor decide alone','Log reasons and permit a safe independent review'],correct:2,reason:'Accountability requires a review path.'}],workPrompt:'Draft a short policy with rules, escalation, appeal, sponsorship disclosure and measurable safety outcomes.'}
 ]
}
export const assignmentFor=(track:string, progress:number)=>ASSIGNMENTS[track]?.[Math.min(2,Math.max(0,Math.floor(progress)))];
export function scoreAssignment(a:Assignment,picks:number[]){const score=a.questions.reduce((n,q,i)=>n+Number(picks[i]===q.correct),0);return {score,total:a.questions.length,passed:score===a.questions.length&&picks.length===a.questions.length}}
export type ReviewState={attempts:number;due:string}
export function scheduleReview(previous:ReviewState|undefined,passed:boolean,today:string):ReviewState{
 const attempts=passed?Math.min(4,(previous?.attempts??0)+1):0
 const days=passed?[1,3,7,14][attempts-1]!:1
 const date=new Date(today+'T00:00:00Z');date.setUTCDate(date.getUTCDate()+days)
 return {attempts,due:date.toISOString().slice(0,10)}
}
