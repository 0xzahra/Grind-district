import { storyLessons } from './contentConnections.ts'
import { sideLessonKey } from './lessonLinks.ts'
import { lessonDisplayTitle } from './lessonDisplayTitle.ts'
import { cryptoStories, storyById, type StoryId, type StoryBeat } from './cryptoStoriesData.ts'
import { getSave, slotKey } from './state.ts'
import { readPracticeEvidence, savePracticeEvidence } from './portfolioEvidence.ts'
import { campusScenery } from './campusPresenter.ts'
import { drawNarratedCutout, warmLessonMarks } from './lessonSceneCutouts.ts'
import type { Beat } from './studio.ts'
import {lang} from './i18n.ts'
import './cryptoStories.css'
const el=<K extends keyof HTMLElementTagNameMap>(tag:K,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;return n}
const btn=(label:string,action:()=>void,cls='ghost')=>{const b=el('button',label,cls);b.type='button';b.onclick=action;return b}
const isHa=()=>lang()==='ha'
const tr=(en:string,ha:string)=>isHa()?ha:en
const key=(slot:string,id:StoryId)=>`${slot}.cryptoStories.v1.${id}.read`
const sampleId=(id:StoryId)=>`crypto-story:${id}`
function storyRead(slot:string,id:StoryId){try{return localStorage.getItem(key(slot,id))==='1'}catch{return false}}
function recordRead(slot:string,id:StoryId){try{localStorage.setItem(key(slot,id),'1');return true}catch{return false}}
const sourceLabel=()=>tr('Read original source','Karanta asalin hujja')
const pictureFor=(id:StoryId,beat:StoryBeat,index:number):string|null=>{
 if(['donald','melania','paris','snoop','serena'].includes(id)&&index===0)return '/campus/stories/'+id+'-portrait.webp'
 if(id==='vitalik'&&index===0)return '/campus/stories/vitalik.webp'
 if(id==='cz'&&index===0)return '/campus/stories/cz.webp'
 if(id==='durov'&&index===0)return '/campus/stories/durov.webp'
 if(id==='durov'&&beat.asset==='exchange')return '/campus/stories/telegram.webp'
 if(id==='durov'&&beat.asset==='btc')return '/coins/ton.png'
 if(id==='hal'&&beat.asset==='btc')return '/campus/stories/hal-tweet.webp'
 if(id==='adam'&&index===0)return '/campus/stories/adam.webp'
 if(id==='altman'&&index===0)return '/campus/stories/altman.webp'
 if(id==='altman'&&beat.asset==='network')return '/campus/stories/world-logo.webp'
 if(id==='brian'&&index===0)return '/campus/stories/brian.webp'
 if(id==='sbf'&&index===0)return '/campus/stories/sbf.webp'
 if(id==='saylor'&&index===0)return '/campus/stories/saylor.webp'
 if(id==='jesse'&&beat.asset==='network')return '/campus/stories/base-official.webp'
 if(id==='saylor'&&beat.asset==='btc')return '/campus/stories/bitcoin-2010.webp'
 if(id==='satoshi'&&index===0)return '/campus/stories/bitcoin-paper-title.webp'
 if(id==='mtgox')return beat.asset==='exchange'?'/campus/stories/mtgox.webp':beat.asset==='btc'?'/campus/stories/bitcoin-2010.webp':beat.asset==='court'?'/campus/stories/court-2.webp':beat.asset==='paper'?'/campus/stories/deadline-1.webp':null
 if(id==='hyperliquid'&&beat.asset==='btc')return '/coins/hype.png'
 // Solana logo hidden from the Ansem story: Base only
 if(beat.asset==='btc'&&(id==='satoshi'||id==='malmi'))return '/campus/stories/bitcoin-2010.webp'
 return null
}
const pictureCredit=(id:StoryId,index:number)=>index===0&&id==='donald'?'White House, 1987 · US government public domain.':index===0&&id==='melania'?'Régine Mahaux, 2017 · CC BY 3.0 US.':index===0&&id==='paris'?'Roger Casas-Alatriste, 2005 · CC BY 2.0.':index===0&&id==='snoop'?'The Come Up Show, 2016 · CC BY 2.0.':index===0&&id==='serena'?'Andrew Campbell Photography, 2011 · CC BY 2.0.':id==='durov'&&index===0?'Photo: Steve Jennings/Getty Images for TechCrunch, 2015, CC BY 2.0 (resized).':id==='adam'&&index===0?'Photo: Joi Ito, 2014, CC BY 2.0 (resized).':id==='altman'&&index===0?'Photo: Village Global, 2022, CC BY 2.0 (cropped).':id==='brian'&&index===0?'Photo: jurvetson, archived 2017, reposted 2021, CC BY 2.0 (cropped).':id==='sbf'&&index===0?'Image: MIT Bitcoin Club, 2022, CC BY 3.0 (resized).':id==='saylor'&&index===0?'Photo: MicroStrategy, 2013, CC BY 2.0 (resized).':id==='vitalik'&&index===0?'Photo: John Phillips / TechCrunch, 2015, CC BY 2.0 (cropped).':id==='cz'&&index===0?'Photo: Piaras Ó Mídheach / Web Summit / Sportsfile, 2022, CC BY 2.0 (resized).':''
function graphic(id:StoryId,beat:StoryBeat,canvas:HTMLCanvasElement,index:number){
 const g=canvas.getContext('2d',{alpha:true})!,data:Beat={text:beat.text,heading:beat.title,scene:'network',labels:'',level:'HISTORY'}
 const file=pictureFor(id,beat,index)
 if(file){
  const img=new Image();img.onload=()=>{if(!canvas.isConnected)return;g.clearRect(0,0,720,540);const scale=Math.min(540/img.naturalWidth,380/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;g.shadowColor='#061d1540';g.shadowBlur=18;g.drawImage(img,(720-w)/2,(540-h)/2,w,h);g.shadowBlur=0};img.onerror=()=>{void warmLessonMarks(data).then(()=>{if(canvas.isConnected)drawNarratedCutout(g,data,1)})};img.src=file
 }else{drawNarratedCutout(g,data,1);void warmLessonMarks(data).then(()=>{if(canvas.isConnected)drawNarratedCutout(g,data,1)})}
}
// Documentary files are a separate viewing option. A playback event never
// grants completion, practice credit, a certificate or a reward.
const filmIds=new Set<StoryId>(['donald','melania','paris','snoop','serena','mtgox','satoshi','malmi','vitalik','cz','hyperliquid','ansem','brian','jesse','sbf','saylor','hal','adam','altman','durov'])
function documentary(id:StoryId){
 if(!filmIds.has(id))return null
 const wrap=el('div','','gd-story-documentary'),play=btn(tr('Watch documentary · English','Kalli fim ɗin labari · Turanci'),()=>{
  play.remove();const video=el('video');video.controls=true;video.playsInline=true;video.preload='metadata';video.poster='/campus/stories/films/'+id+'.webp';video.src='/campus/stories/films/'+id+'.mp4';video.setAttribute('aria-label','Crypto Histories '+id);wrap.prepend(video);void video.play().catch(()=>{})
  video.addEventListener('error',()=>{video.replaceWith(el('p',tr('Film unavailable right now. The full story and practice remain below.','Fim bai samu ba yanzu. Karanta cikakken labari da atisaye a ƙasa.')))},{once:true})
 },'primary')
 const note=el('small',tr('Original biography film with English narration and captions. Read the story below to unlock the practice.','Fim mai labarin tarihi da murya da rubutun Turanci. Karanta labarin da ke ƙasa don buɗe atisaye.'))
 wrap.append(play,note);return wrap
}


export function cryptoStoriesCampus(onBack:()=>void,onPractice:(id:StoryId)=>void,initial?:StoryId){
 const root=el('section','','gd-story-campus');const slot=slotKey(),owner=getSave();const current=()=>slotKey()===slot&&getSave()===owner
 function home(){root.replaceChildren(btn(tr('‹ Campus','‹ Komawa makaranta'),onBack),el('small',tr('CAMPUS / PEOPLE & STORIES','MAKARANTA / MUTANE DA LABARAI'),'gd-story-kicker'),el('h2',tr('People & Stories','Mutane da Labarai')),el('p',tr('Real events, dated evidence and one decision to practise. No new currency or credit requirement.','Labarai na gaskiya, hujja mai kwanan wata da atisayen yanke shawara; ba sabon kuɗi ba.')));for(const s of cryptoStories){const card=el('article','','gd-story-row');card.append(el('h3',s.name),el('p',isHa()?s.haHook:s.hook),btn(readPracticeEvidence(slot).some(e=>e.id===sampleId(s.id))?tr('Review story · practice completed','Duba labari · an kammala atisaye'):tr('Open story','Buɗe labari'),()=>story(s.id,0),'primary'));root.append(card)}}
 function story(id:StoryId,index:number){const s=storyById(id)!;const beat=s.beats[index]!;root.replaceChildren(btn(tr('‹ All stories','‹ Dukkan labarai'),home),el('small',`${s.name} · ${index+1}/${s.beats.length}`,'gd-story-kicker'));const stage=el('div','','gd-story-stage');stage.style.backgroundImage=`url('${id==='mtgox'&&index===0?'/campus/stories/tokyo-2014.webp':campusScenery('chainHistory',index)}')`;const canvas=el('canvas','','gd-story-illustration');canvas.width=720;canvas.height=540;canvas.setAttribute('aria-hidden','true');const title=el('div','','gd-story-title');title.append(el('small',beat.when),el('h3',beat.title));stage.append(title,canvas);const caption=el('p',isHa()?beat.ha:beat.text,'gd-story-caption');if(index===0){const doc=documentary(id);if(doc)root.append(doc)}root.append(stage,caption);graphic(id,beat,canvas,index);const credit=pictureCredit(id,index);if(credit)root.append(el('small',credit,'gd-story-photo-credit'));if(beat.source){const source=el('a',sourceLabel(),'gd-story-source');source.href=beat.source;source.target='_blank';source.rel='noopener noreferrer';root.append(source)}const related=el('div','','gd-story-controls');related.append(el('strong',tr('Related lessons','Darussa masu alaƙa')));for(const lesson of storyLessons[id]??[])related.append(sideLessonKey(lesson,lessonDisplayTitle(lesson)));root.append(related);const row=el('div','','gd-story-controls');if(index>0)row.append(btn(tr('Back','Baya'),()=>story(id,index-1)));if(index<s.beats.length-1)row.append(btn(tr('Next scene','Mataki na gaba'),()=>story(id,index+1),'primary'));else row.append(btn(tr('Finish story & practise','Kammala labari da atisaye'),()=>{if(!current())return;if(recordRead(slot,id)){onPractice(id)}else root.append(el('p',tr('Could not save your place. Try again.','An kasa adana ci gaba. Sake gwadawa.')))},'primary'));root.append(row)}
 if(initial&&storyById(initial))story(initial,0);else home();return root
}
export function mountCryptoStoryPractice(root:HTMLElement,initial?:StoryId){const slot=slotKey(),owner=getSave(),current=()=>slotKey()===slot&&getSave()===owner,ha=isHa();const t=(en:string,h:string)=>ha?h:en;const area=el('section','','gd-story-practice');root.append(area);function list(){area.replaceChildren(el('h3',t('People & Stories practice','Atisayen Mutane da Labarai')),el('p',t('Complete the story first, then answer both decisions. Only correct completed work can be saved privately.','Kammala labarin farko, sannan ka amsa tambayoyi biyu. Za a adana aikin da aka yi daidai a sirrance.')));for(const s of cryptoStories){const b=btn(s.name,()=>practice(s.id,0,[]),'gd-pg-action');area.append(b)}}function practice(id:StoryId,index:number,picks:number[]){const s=storyById(id)!;area.replaceChildren(btn(t('‹ Cases','‹ Atisaye'),list,'gd-pg-action'),el('h3',s.name));if(!storyRead(slot,id)){area.append(el('p',t('Open and complete this story in Campus → People & Stories first.','Buɗe labarin a Makaranta → Mutane da Labarai ka kammala shi da farko.')));return}if(index>=s.decisions.length){area.append(el('h4',t('Practice complete','An kammala atisaye')),el('p',ha?s.haEvidence:s.evidence));const status=el('p');status.setAttribute('role','status');const save=btn(t('Save as private CV practice evidence','Adana a matsayin hujjar atisaye ta CV'),()=>{if(!current())return;const all=picks.length===s.decisions.length&&picks.every((v,i)=>v===s.decisions[i]!.correct);if(!all)return;const ok=savePracticeEvidence(slot,{id:sampleId(id),title:`People & Stories · ${s.name}`,at:new Date().toISOString(),rubric:'2/2 evidence decisions · private self-exported practice, not certified',work:s.evidence,source:'local-practice-v1'});status.textContent=ok?t('Saved in Profile → CV & certificates → Private story practice; not a certificate.','An adana a bayanan ka; ba takardar shaida ba ce.'):t('Could not save. Try again.','An kasa adana. Sake gwada.');if(ok)save.disabled=true},'gd-pg-action gd-pg-primary');area.append(save,status);return}const d=s.decisions[index]!;area.append(el('p',`${t('Decision','Shawara')} ${index+1}/${s.decisions.length}`),el('h4',ha?d.ha:d.question));const feedback=el('p');feedback.setAttribute('role','status');const next=btn(t('Continue','Ci gaba'),()=>practice(id,index+1,[...picks,d.correct]),'gd-pg-action gd-pg-primary');next.hidden=true;const choices=el('div','','gd-story-options');(ha?d.haChoices:d.choices).forEach((c,i)=>choices.append(btn(c,()=>{if(!current())return;feedback.textContent=i===d.correct?(ha?d.haFeedback:d.feedback):t('Try again; check the evidence.','Sake gwadawa; duba hujjar.');if(i===d.correct){for(const b of choices.querySelectorAll('button'))b.disabled=true;next.hidden=false}},'gd-pg-action')));area.append(choices,feedback,next)}if(initial&&storyById(initial))practice(initial,0,[]);else list()}
export function storyCvEvidence(){const rows=readPracticeEvidence(slotKey()).filter(r=>r.id.startsWith('crypto-story:'));const area=el('section','','gd-story-evidence');area.append(el('h4',tr('Private story practice evidence','Hujjar atisayen labari ta sirri')),el('p',tr('Local, optional practice records only; not verified certificates.','Bayanan atisaye na wannan na’ura kawai; ba takardun shaidar hukuma ba.')));for(const row of rows)area.append(el('p',row.title+' · '+row.rubric+' · '+row.at.slice(0,10)),el('p',row.work));if(!rows.length)area.append(el('p',tr('Complete a People & Stories case to add evidence.','Kammala atisayen Mutane da Labarai don ƙara hujja.')));return area}
