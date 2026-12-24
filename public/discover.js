'use strict';
const venueData={
 campus:{label:'THE CAMPUS',title:'Where the journey begins.',description:'Walk into class, meet Zahra Mentor, and take your first lesson.',image:'/screens/studio/hd/furnished-campus-entrance-premium-l.webp',alt:'Actual Grind District Campus building'},
 chain:{label:'CHAIN GALLERY',title:'Explore the blockchain landscape.',description:'Discover the chains and ideas that power the digital economy.',image:'/screens/studio/hd/clear-chain-gallery-l.webp',alt:'The actual in-game Chain Gallery with exhibit stands'},
 meme:{label:'MEME GALLERY',title:'Understand the culture.',description:'Discover meme histories and the Mempool practice market desk.',image:'/screens/studio/hd/clear-meme-gallery-l.webp',alt:'Actual Grind District Meme Gallery exhibits'},
 metro:{label:'GRIND METRO',title:'A world worth exploring.',description:'Travel across the city from the Metro to its public venues.',image:'/screens/studio/hd/metro-cabin-resting-l.webp',alt:'Actual game Metro cabin with seated passengers'},
 summit:{label:'CONFERENCE CENTRE',title:'A venue for big ideas.',description:'Explore the modeled 1,008-seat auditorium. Live registration and streaming are not enabled yet.',image:'/screens/studio/summit-auditorium-1280.jpg',alt:'Actual modeled Grind District summit auditorium'}
};
const navToggle=document.querySelector('.nav-toggle'),nav=document.querySelector('#navigation');
function closeNav(){nav.classList.remove('open');navToggle.setAttribute('aria-expanded','false');navToggle.setAttribute('aria-label','Open navigation')}
navToggle.addEventListener('click',()=>{const open=navToggle.getAttribute('aria-expanded')==='true';if(open)closeNav();else{nav.classList.add('open');navToggle.setAttribute('aria-expanded','true');navToggle.setAttribute('aria-label','Close navigation')}});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeNav));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&navToggle.getAttribute('aria-expanded')==='true'){closeNav();navToggle.focus()}});
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const tabs=[...document.querySelectorAll('.venue')],districtImage=document.querySelector('#district-image');
let selected='campus',seq=0;
const updateVenue=async key=>{
 if(!venueData[key]||key===selected)return;
 const id=++seq,data=venueData[key],preload=new Image();
 selected=key;tabs.forEach(t=>{const active=t.dataset.venue===key;t.classList.toggle('active',active);t.setAttribute('aria-pressed',String(active))});
 preload.src=data.image;try{await preload.decode()}catch{}
 if(id!==seq)return;
 if(!reduce)districtImage.classList.add('switching');
 setTimeout(()=>{if(id!==seq)return;districtImage.src=data.image;districtImage.alt=data.alt;document.querySelector('#district-label').textContent=data.label;document.querySelector('#district-title').textContent=data.title;document.querySelector('#district-description').textContent=data.description;districtImage.classList.remove('switching')},reduce?0:140);
};
tabs.forEach(t=>t.addEventListener('click',()=>updateVenue(t.dataset.venue)));
document.querySelector('.district-caption').setAttribute('aria-live','polite');
if(!reduce && 'IntersectionObserver' in window){
 document.documentElement.classList.add('enhanced');
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target)}}),{rootMargin:'0px 0px 0px 0px',threshold:.04});
 document.querySelectorAll('.reveal').forEach(e=>observer.observe(e));
}
if(!reduce&&matchMedia('(pointer:fine)').matches){
 const stage=document.querySelector('.hero-stage'),tilt=document.querySelector('.hero-tilt');let frame=0;
 stage.addEventListener('pointermove',e=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const r=stage.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;tilt.style.setProperty('--tx',x*12+'px');tilt.style.setProperty('--ty',y*12+'px');tilt.style.setProperty('--rx',y*-6+'deg');tilt.style.setProperty('--ry',x*8+'deg')})});
 stage.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);['--tx','--ty','--rx','--ry'].forEach(p=>tilt.style.removeProperty(p))});
}

// Keep public campaign attribution on same-site game links, without reading player data or adding a new tracker.
const campaign=new URLSearchParams(location.search);
const incoming=(campaign.get('src')||campaign.get('utm_source')||'').toLowerCase().replace(/[^a-z0-9._-]/g,'').slice(0,15);
const source=incoming&&incoming!=='discover'?'discover-'+incoming:'discover';
document.querySelectorAll('a[href^="/"]').forEach(a=>{
 const target=new URL(a.getAttribute('href'),location.origin);
 if(target.pathname==='/'||target.searchParams.has('src')){
  target.searchParams.set('src',source);
  a.href=target.pathname+target.search+target.hash;
 }
});
// Show measured aggregate outcomes only when the existing read-only API returns valid data.
fetch('/api/track?op=stats',{credentials:'omit',signal:AbortSignal.timeout?AbortSignal.timeout(5000):undefined}).then(r=>r.ok?r.json():null).then(data=>{
 if(!data)return;
 const metrics=document.querySelector('#real-proof-metrics');
 for(const [key,label] of [['learners','Learners with a passed lesson'],['lessonsPassed','Recorded lesson passes'],['certificates','Certificates issued']]){
  if(!Number.isSafeInteger(data[key])||data[key]<0)continue;
  const card=document.createElement('div'),value=document.createElement('strong'),caption=document.createElement('span');
  value.textContent=data[key].toLocaleString('en');caption.textContent=label;card.append(value,caption);metrics.append(card);
 }
 if(metrics.children.length)document.querySelector('#real-proof').hidden=false;
}).catch(()=>{});
