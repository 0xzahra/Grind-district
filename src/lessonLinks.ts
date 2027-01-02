import { hasTopicPractice, openTopicPractice } from './topicPractice.ts'
import { storiesForLesson, coreLessonFor } from './contentConnections.ts'
import { SKILL_META } from './logic.ts'
import type { PanelId, SkillId } from './logic.ts'

export const desks = {spot:'Spot', perps:'Perps', convert:'Convert', stake:'Stake', defi:'DeFi', p2p:'P2P', sol:'Base', base:'Base'} // sol: the Solana desk is hidden, its links open Base
export type Desk = keyof typeof desks
type Destination = 'roles'|'chains'|'radar'|'career'|Extract<PanelId,'bounty'|'climate'|'robot'|'society'|'profile'|'conference'|'wellness'|'tax'|'gym'>
type Route = [Desk,Destination]
export const lessonRoutes:Record<Exclude<SkillId,'w1Boss'>,Route> & Record<string,Route> = {
 internet:['spot','chains'],money:['convert','tax'],webEras:['base','chains'],redFlags:['base','radar'],
 p2pSharks:['p2p','radar'],scams:['base','radar'],w2Boss:['p2p','radar'],wallets:['convert','chains'],
 custody:['convert','chains'],explorer:['base','chains'],solCheck:['base','radar'],records:['spot','tax'],
 chainBlocks:['base','chains'],chainTraits:['base','chains'],chainTypes:['base','chains'],chainHistory:['spot','chains'],
 trilemma:['base','chains'],layers:['base','chains'],apps:['defi','chains'],useCases:['base','climate'],w4Boss:['base','chains'],
 defi:['defi','chains'],liquidity:['defi','chains'],swapFees:['convert','chains'],stockTokens:['base','chains'],
 stables:['convert','chains'],nfts:['base','chains'],daos:['defi','roles'],carbon:['base','climate'],
 earnWays:['spot','career'],web2Skill:['spot','profile'],timePaths:['base','bounty'],moneyPaths:['stake','career'],
 builderPaths:['base','roles'],w5Boss:['spot','career'],community:['p2p','bounty'],content:['spot','bounty'],
 airdrops:['base','radar'],staking:['stake','chains'],building:['base','roles'],agents:['spot','robot'],
 marketCaps:['spot','radar'],flowRead:['perps','radar'],topDown:['spot','chains'],cycleRisk:['perps','wellness'],
 tradeFoundations:['spot','chains'],tradeCandles:['spot','radar'], tradeAdvancedPatterns:['spot','radar'], tradeSmcStructure:['spot','radar'], tradeSmcZones:['spot','radar'],tradeLabRisk:['spot','wellness'],
 aiReview:['spot','career'],aiEvidence:['spot','career'],aiAgentReview:['spot','robot'], corporateRecords:['spot','career'],
 quantumKeys:['base','chains'],spot:['spot','chains'],risk:['perps','wellness'],memes:['base','radar'],
 marketing:['spot','bounty'],challenge:['base','radar'],growth:['spot','career'],discipline:['perps','gym'],
 consistency:['spot','gym'],psychology:['perps','wellness'],procrastination:['spot','career'],listening:['p2p','society'],
 conversation:['p2p','society'],speaking:['spot','conference'],temperament:['p2p','wellness'],ethics:['p2p','society'],
}
const practicePanels = ['bounty','climate','robot','society','profile','conference','wellness','tax','gym','trade'] as const
type PracticePanel = typeof practicePanels[number]
const practiceViews = ['roles','chains','radar','career'] as const
type PracticeView = typeof practiceViews[number]
export function practiceTarget(value: unknown):
  { kind: 'desk'; desk: Desk } | { kind: 'panel'; panel: PracticePanel } | { kind: 'view'; view: PracticeView } | null {
  if (typeof value !== 'string') return null
  if (value.startsWith('desk:')) {
    const desk = value.slice(5) as Desk
    return Object.hasOwn(desks, desk) ? { kind: 'desk', desk } : null
  }
  if (value.startsWith('panel:')) {
    const panel = value.slice(6) as PracticePanel
    return practicePanels.includes(panel) ? { kind: 'panel', panel } : null
  }
  return practiceViews.includes(value as PracticeView) ? { kind: 'view', view: value as PracticeView } : null
}

const labels:Record<Destination,string> = {roles:'Role finder',chains:'Chain Atlas',radar:'Rug Radar',career:'Career',bounty:'Bounty board',climate:'Carbon desk',robot:'AI agents',society:'Etiquette',profile:'My CV',conference:'Conference',wellness:'Wellness',tax:'Tax desk',gym:'Gym'}

export function sideLessonKey(id:string, title:string){
 const button=document.createElement('button')
 button.type='button'
 button.className='an-learn'
 button.textContent=title
 button.onclick=()=>{
  document.getElementById('gd-modal')?.remove()
  window.dispatchEvent(new CustomEvent('gd:course',{detail:id}))
 }
 return button
}


/** Opens the Playground practice space that matches a Campus lesson. */
export const practiceActionLabels: Readonly<Record<string,string>> = {
 corporateRecords:'Investigate the company records',
 tradeFoundations:'Try a practice order', tradeCandles:'Practise reading candles',
 tradeAdvancedPatterns:'Replay a chart pattern', tradeSmcStructure:'Practise market structure',
 tradeSmcZones:'Inspect a chart zone', tradeLabRisk:'Test a risk decision',
 internet:'Investigate a network failure', money:'Try a practice budget', webEras:'Compare digital ownership', solCheck:'Inspect token evidence', moneyPaths:'Test a risk decision', risk:'Test a risk decision',
 wallets:'Practise with a training wallet', custody:'Compare wallet custody',
 scams:'Investigate a scam message', w2Boss:'Open Scam Inbox', redFlags:'Investigate a scam message',
 airdrops:'Inspect a practice airdrop', marketing:'Practise marketing and selling',
 content:'Practise content creation', agents:'Try the AI agent lab',
}
export function playgroundPracticeButton(id:string, onOpen?:()=>void) {
 const play=document.createElement('button')
 play.type='button'
 play.className='practice-playground'
 play.textContent=practiceActionLabels[id]??'Practice in Playground'
 play.title='Practice in Playground'
 play.setAttribute('aria-haspopup','dialog')
 play.onclick=()=>{
  onOpen?.()
  if(hasTopicPractice(id)){openTopicPractice(id);return}
  void Promise.all([import('./playgroundHome.ts'),import('./practiceLab.ts')]).then(([home,lab])=>{
   const target=home.spaceForCourse(id)
   void lab.runLab('risk',true,{space:target.space,tab:target.tab,chartMode:target.chartMode,drillPillar:target.drillPillar,aiMode:target.aiMode,lesson:id as import('./logic.ts').SkillId})
  })
 }
 return play
}

export function practiceLinks(id:string, leave:()=>void) {
 const route=lessonRoutes[id]
 const row=document.createElement('details')
 row.className='st-more practice-links'
 const label=document.createElement('summary')
 label.textContent='Try in the city'
 row.append(label)
 const add=(title:string,go:string)=>{
  const button=document.createElement('button')
  button.type='button'
  button.textContent=title
  button.onclick=()=>{
   leave()
   window.dispatchEvent(new CustomEvent('gd:follow',{detail:go}))
  }
  row.append(button)
 }
 row.append(playgroundPracticeButton(id))
 const core=coreLessonFor(id)
 if(core){const key=sideLessonKey(core,'Related explanation · '+SKILL_META[core].title);row.append(key)}
 for(const story of storiesForLesson(id)){
  const key=document.createElement('button');key.type='button';key.textContent='See story · '+story
  key.onclick=()=>{leave();window.dispatchEvent(new CustomEvent('gd:content-story',{detail:story}))}
  row.append(key)
 }
 if(id==='memes'){
  const key=document.createElement('button');key.type='button';key.textContent='Explore meme histories'
  key.onclick=()=>{leave();window.dispatchEvent(new Event('gd:content-memes'))};row.append(key)
 }
 if(!route)return row
 const [desk,place]=route
 add('Trade · '+desks[desk],'desk:'+desk)
 add('Builders Hub','roles')
 if(place!=='roles')add(labels[place],['chains','radar','career'].includes(place)?place:'panel:'+place)
 return row
}
