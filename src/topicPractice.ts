// Optional, unscored practice for lessons without a matching Playground space.
// These exercises do not award cash, CV credit, certificates or change saves.
type Case = { title:string; prompt:string; choices:[string,string,string]; answer:number; reason:string }
const c=(title:string,prompt:string,choices:Case['choices'],answer:number,reason:string):Case=>({title,prompt,choices,answer,reason})
export const topicCases:Record<string,Case> = {
 growth:c('Growth and Career','A student has one week to show a skill to an employer. What is a useful next step?',['Collect unrelated badges','Make one small sample and explain the process','Claim experience they do not have'],1,'A specific sample gives the employer something to assess.'),
 discipline:c('Discipline','You keep missing a planned study session. What can you change tonight?',['Prepare the materials and schedule a small session','Wait until motivation arrives','Plan a full day with no breaks'],0,'Make the first action easy to start.'),
 consistency:c('Consistency','You missed yesterday’s practice. What should you do today?',['Wait for next month','Double the workload immediately','Restart with your minimum useful session'],2,'A manageable restart is easier to repeat.'),
 psychology:c('Psychology of the Mind','A claim you like has only supporting evidence in your notes. What next?',['Look for credible evidence against it too','Ignore all contrary evidence','Treat confidence as proof'],0,'Checking both sides reduces confirmation bias.'),
 procrastination:c('Beating Procrastination','A large assignment feels overwhelming. What is the first small step?',['Finish everything tonight','Open the brief and outline one section','Wait for a perfect plan'],1,'A concrete first action makes the task easier to begin.'),
 listening:c('Listening','A teammate says the deadline is difficult. What shows you understood?',['Interrupt with your own story','Promise the deadline will change','Summarise their concern and ask what is blocking them'],2,'Reflecting and asking lets the speaker correct your understanding.'),
 conversation:c('Conversation','A new colleague gives a short answer. What is a respectful follow-up?',['Ask an open question about what they just said','Demand a longer answer','Change the subject without listening'],0,'An open follow-up invites a response without pressure.'),
 speaking:c('Public Speaking','You have one minute to explain a project. How should you begin?',['List every feature','State the problem and one clear point','Read your entire notes page'],1,'A clear main point helps the audience follow the explanation.'),
 temperament:c('Introvert, Extrovert, Ambivert','After a busy event you need quiet time. What can you do?',['Assume everyone needs the same break','Force yourself to keep talking','Plan a break and choose a comfortable way to reconnect'],2,'Energy needs vary. Choose a pace that works for you.'),
 ethics:c('High Class and Ethics','A client asks you to hide a mistake in a report. What is the professional response?',['Explain the error and propose a correction','Hide it if nobody notices','Blame a colleague without evidence'],0,'Accurate reporting protects trust.'),
 carbon:c('Carbon claims','A seller says a credit offsets emissions. What evidence should you check?',['Only the logo','The registry record, project details and retirement status','The price chart alone'],1,'A claim needs traceable evidence; a credit is not proof by itself.'),
 stockTokens:c('Tokenized stocks','A token tracks a company share price. What should you verify before assuming you own shares?',['The issuer’s legal terms and redemption rights','The token symbol alone','Whether the chart is green'],0,'A price-tracking token may not grant shareholder rights.'),
 stables:c('Stablecoins','A stablecoin trades below its target price. What should you check?',['Assume the peg will always return','Look only at social posts','Review redemption terms, reserves and liquidity'],2,'A target price is not a guarantee of redemption at par.'),
 memes:c('Memecoins','Two tokens use the same ticker. How do you identify the one you mean?',['Choose the cheaper one','Verify the chain and contract address from a trusted source','Assume the first result is genuine'],1,'Tickers can be copied. Check the contract and source.'),
 earnWays:c('Three ways in','You have two hours a week and no starting capital. Which first step fits?',['Borrow money to trade','Promise quick returns','Make a small sample of a skill you can offer'],2,'A sample builds evidence without requiring investment.'),
 web2Skill:c('Transfer a skill','You already write clear support replies. What could demonstrate that skill to a Web3 team?',['A short guide explaining a wallet support issue','An invented job history','A price prediction'],0,'A relevant sample shows how your existing skill transfers.'),
 timePaths:c('Time paths','A project asks for ten hours but you have three. What should you do?',['Agree and hope','Offer a smaller clearly scoped task or decline','Hide your availability'],1,'Set a scope that fits the time you can actually provide.'),
 builderPaths:c('Builder paths','A team asks what your prototype proves. What is the clearest answer?',['Claim it is production-ready','List every tool you tried','Show the working task, its limits and next test'],2,'A focused demo distinguishes evidence from claims.'),
 w5Boss:c('Draw your path','Which plan gives you a measurable next step?',['Pick one skill, make a sample and set a review date','Apply everywhere without a target','Buy a certificate before choosing a skill'],0,'A concrete sample and review date make progress visible.'),
}
export function hasTopicPractice(id:string){return Object.hasOwn(topicCases,id)}
export function openTopicPractice(id:string){
 const x=topicCases[id];if(!x)return
 const d=document.createElement('dialog');d.className='gd-lab gd-pg';d.setAttribute('aria-label',x.title+' practice')
 const box=document.createElement('section');box.className='gd-lab-body gd-pg-body'
 const h=document.createElement('h2');h.textContent=x.title+' · Practice'
 const q=document.createElement('p');q.textContent=x.prompt
 const status=document.createElement('p');status.setAttribute('role','status')
 const btn=(label:string,fn:()=>void)=>{const b=document.createElement('button');b.type='button';b.className='gd-pg-action';b.textContent=label;b.onclick=fn;return b}
 box.append(h,q)
 x.choices.forEach((choice,i)=>box.append(btn(choice,()=>{status.textContent=i===x.answer?x.reason:'Try again. Look at the evidence or next practical step.'})))
 box.append(status,btn('Read the lesson',()=>{d.close();window.dispatchEvent(new CustomEvent('gd:course',{detail:id}))}),btn('Close practice',()=>d.close()))
 d.append(box);document.body.append(d);d.onclose=()=>d.remove();d.showModal()
}
export function openTopicIndex(){
 const d=document.createElement('dialog');d.className='gd-lab gd-pg';d.setAttribute('aria-label','Topic practice')
 const body=document.createElement('section');body.className='gd-lab-body gd-pg-body'
 const h=document.createElement('h2');h.textContent='Topic practice';body.append(h)
 for(const [id,x] of Object.entries(topicCases)){
  const b=document.createElement('button');b.className='gd-pg-action';b.textContent=x.title;b.onclick=()=>{d.close();openTopicPractice(id)};body.append(b)
 }
 const close=document.createElement('button');close.className='gd-pg-action';close.textContent='Close';close.onclick=()=>d.close();body.append(close)
 d.append(body);document.body.append(d);d.onclose=()=>d.remove();d.showModal()
}
