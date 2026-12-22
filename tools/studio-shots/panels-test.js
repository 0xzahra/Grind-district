import '../../src/style.css'
import '../../src/glass.css'
import '../../src/cityUI.css'
import '../../src/controlCentre.css'
import '../../src/cityBalanceCompact.css'
import '../../src/studioHud.css'
import {mountStudioPhoneMenu} from '../../src/studioPhoneMenu.ts'
import {setUiLight} from '../../src/playControls.ts'
import {loadSave} from '../../src/state.ts'
import {renderNeeds,adjust} from '../../src/needs.ts'
import {createNotificationInbox} from '../../src/notificationInbox.ts'
import {memeCollection} from '../../src/memeHistory.ts'
import {openBuildersHub} from '../../src/buildersHub.ts'
import {sharePicture,statsShareTheme} from '../../src/sharePicture.ts'
import {statsShareArt} from '../../src/shareArt.ts'
import actualMarkup from '../../index.html?raw'
loadSave('low')
const assert=(ok,msg)=>{if(!ok)throw Error(msg)}
const nav=new DOMParser().parseFromString(actualMarkup,'text/html').querySelector('#nav')
document.querySelector('#fixture').append(nav);document.body.classList.add('studio-hud-mounted')
nav.classList.add('cc');nav.hidden=false
const picks=document.createElement('div');picks.id='cc-quick-choices';picks.className='cc-wallet-needs';const status=nav.querySelector('#cc-status'),needsKey=nav.querySelector('#cc-needs');status.before(picks);picks.append(status,needsKey);needsKey.innerHTML='<span class="nd-head"><strong>Needs</strong><small>Hungry</small></span>'
const body=nav.querySelector('#cc-sheet-body'),sheet=nav.querySelector('#cc-sheet'),head=sheet.querySelector('header'),title=sheet.querySelector('#cc-sheet-title')
const noop=()=>{};let route=''
const openMenu=mountStudioPhoneMenu(nav,{play:()=>route='campus',lesson:()=> 'What the internet is',playground:()=>route='playground',needs:()=>route='needs',profile:()=>route='profile',wallet:()=>route='wallet',settings:noop,close:noop,soundBlocked:noop})
const testHeader=()=>{const a=sheet.getBoundingClientRect(),b=head.getBoundingClientRect();assert(Math.abs(a.width-b.width)<4,'header does not fill sheet: '+a.width+' vs '+b.width);assert(title.scrollWidth<=title.clientWidth+1,'header title clipped');assert(head.querySelector('button').getBoundingClientRect().height>=44,'back target too small');assert(document.documentElement.scrollWidth<=innerWidth,'horizontal overflow')}
function show(name,cls=''){sheet.hidden=false;sheet.className='cc-sheet '+cls;title.textContent=name}
function fixtureQuests(){body.innerHTML='<div class="qs-head"><b>0 of 4 done today</b><small>Finish one quest today to start a streak</small></div><div class="qs-bar"><i></i></div><div class="qs-list">'+['Pass a course','Read the McGrind board','Post a meme','Visit the Chain Atlas'].map(t=>'<div class="qs-row"><span class="qs-ico">★</span><div class="qs-text"><b>'+t+'</b><small>In the city</small></div><button class="qs-go">Go</button></div>').join('')+'</div>'}
function fixtureShortcuts(){const keys=document.createElement('div');keys.className='cc-keys cc-keys-sheet';keys.append(nav.querySelector('#cc-keylist dl').cloneNode(true));body.replaceChildren(keys)}
function fixtureWallet(){body.innerHTML='<div class="wal-hero city-balance-compact studio-wallet-compact"><div class="wal-greet"><span class="wal-avatar">G</span><div><b>Guest wallet</b></div></div><p class="cc-big wal-big">$14.00</p><p class="wal-split-note">Play money cannot be withdrawn.</p></div>'}
const notes=[{id:'test-1',title:'Today’s Rug Radar',body:'Three play-money tokens to read.',at:Date.now(),read:true},{id:'test-2',title:'Daily streak reward ready',body:'Day 3 · claim it.',at:Date.now(),read:true}]
const inbox=createNotificationInbox({notes:()=>notes,mark:noop,action:()=>null,follow:()=>false,isCurrent:()=>true})
const stats={registered:118,signups:118,signIns:126,activeToday:11,agentsRegistered:5,agentsOnline:1,mintsBase:0,mintsNear:2,mintsNearNetwork:'testnet',walletConnections:115,walletsFrom:'privy',cloudSaves:100,cloudSavesToday:4,logouts:1,deletions:0,visitorsAll:2886,learners:56,lessonsPassed:115,certificates:48,returning7d:3}
async function panelsTest(){
 const results=[]
 for(const light of [true,false]){
  setUiLight(light);openMenu(true);sheet.hidden=true
  if(innerWidth<800){const key=nav.querySelector('[data-spm=needs]');assert(key&&!nav.querySelector('[data-spm=map]'),'duplicate map primary tile');assert(key.getAttribute('aria-label')==='Needs and mood: Hungry'&&key.textContent.includes('Hungry'),'Needs mood missing');key.click();assert(route==='needs','Needs route failed');openMenu(false);openMenu(true);nav.querySelector('[data-spm=tools]').click();assert(getComputedStyle(nav.querySelector('#cc-quick-choices')).display==='none','duplicate Needs card visible');const resume=document.createElement('button');resume.id='cc-scam-resume';resume.textContent='Resume Scam Inbox';picks.append(resume);assert(getComputedStyle(picks).display!=='none','Scam Inbox shortcut hidden');resume.remove()}
  show('Notifications','cc-notifications');inbox.render(body);testHeader();assert(body.querySelectorAll('.cc-row').length===2,'notification rows lost')
  show('Daily quests');fixtureQuests();testHeader();assert(body.querySelector('.qs-go').getBoundingClientRect().height>=44,'quest Go too small')
  show('Shortcuts');fixtureShortcuts();testHeader();assert(body.querySelectorAll('dt').length>=8,'shortcuts lost')
  show('Balance');fixtureWallet();testHeader();assert(getComputedStyle(body.querySelector('.wal-split-note')).textAlign==='center','wallet disclaimer not centered')
  show('Needs & mood');adjust({hunger:-65,energy:-65},'quiet');renderNeeds(body,noop);testHeader()
  const d=body.querySelector('.nd-care-details');assert(d&&!d.open&&body.querySelectorAll('.nd-tile').length===4,'Needs not compact or lost');d.open=true;renderNeeds(body,noop);assert(body.querySelector('.nd-care-details').open,'Needs details reset')
  show('Memes');body.replaceChildren(memeCollection(noop));testHeader();const list=body.querySelector('.mh-library');assert(list.querySelectorAll('.mh-panel').length>=19,'meme history removed')
  const color=getComputedStyle(list.querySelector('.mh-panel')).backgroundColor;assert(light?color!=='rgb(25, 51, 40)':color!=='rgb(249, 247, 239)','meme dark panel still ivory')
  list.querySelector('input').value='Dogecoin';list.querySelector('input').dispatchEvent(new Event('input'));assert([...list.querySelectorAll('.mh-panel')].some(x=>!x.hidden),'meme search failed')
  sheet.hidden=true;openBuildersHub();const modal=document.querySelector('#gd-modal .studio-bh');assert(modal&&modal.querySelector('button[aria-label=Close]').textContent==='×','Builders close failed');modal.querySelector('[data-t=roles]').click();assert(modal.querySelector('[data-t=roles]').getAttribute('aria-selected')==='true','Builders roles tab failed');assert(modal.getBoundingClientRect().width<=innerWidth,'Builders overflow');modal.querySelector('button[aria-label=Close]').click()
  let drawn=[];const prev=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,...a){drawn.push(t);return prev.call(this,t,...a)}
  const c=await statsShareArt(stats,statsShareTheme());CanvasRenderingContext2D.prototype.fillText=prev
  assert(!drawn.some(t=>String(t).startsWith('ON-CHAIN'))&&!drawn.includes('Minted on Base'),'chain row remains on public art');assert(drawn.includes('Visitors')&&drawn.includes('Courses passed'),'share stats removed core metrics')
  await sharePicture({canvas:c,name:'grind-district-city-stats',statsTheme:statsShareTheme(),heading:'Share the city stats',text:'Test',url:'https://www.grinddistrict.app/s/stats',toast:noop})
  const share=document.querySelector('.shr-studio');assert(share&&share.querySelectorAll('.shr-key svg').length>=4,'share icon controls missing');assert([...share.querySelectorAll('.shr-key')].every(b=>b.getBoundingClientRect().height>=44&&b.getAttribute('aria-label')),'share buttons inaccessible');assert(share.querySelector('.shr-cap-fold'),'caption no disclosure');share.querySelector('.shr-x').click()
  results.push({light,width:innerWidth,needs:'4 cards',share:'icons/real art',memes:'actual search',builders:'roles tab',headers:'full-width'})
 }
 return results
}
globalThis.panelsTest=panelsTest;globalThis.ready=true
