'use strict';
const venueData={
 campus:{label:'THE CAMPUS',title:'Where the journey begins.',description:'Walk into class, meet Zahra Mentor, and take your first lesson.',image:'/screens/studio/hd/furnished-campus-entrance-premium-l.webp',alt:'Actual Grind District Campus building'},
 chain:{label:'CHAIN GALLERY',title:'Explore the blockchain landscape.',description:'Walk through curated blockchain displays and browse the indexed CoinGecko directory.',image:'/screens/studio/hd/clear-chain-gallery-l.webp',alt:'The actual in-game Chain Gallery with exhibit stands'},
 meme:{label:'MEME GALLERY',title:'Understand the culture.',description:'Walk through the automatic glass entry, discover meme histories, rotating exhibits and the practice market desk.',image:'/screens/studio/meme-sliding-door.webp',alt:'Actual Grind District Meme Gallery exhibits'},
 metro:{label:'GRIND METRO',title:'A world worth exploring.',description:'Travel across the city from the Metro to its public venues.',image:'/screens/studio/hd/metro-cabin-resting-l.webp',alt:'Actual game Metro cabin with seated passengers'},
 summit:{label:'CONFERENCE CENTRE',title:'A venue for big ideas.',description:'Explore the modeled 1,008-seat auditorium. Live registration and streaming are not enabled yet.',image:'/screens/studio/summit-auditorium-1280.jpg',alt:'Actual modeled Grind District summit auditorium'}
};
venueData.surroundings={label:'CITY SURROUNDINGS',title:'The city beyond the plaza.',description:'Choose Surroundings in City overview to see scenic residential, commercial and civic blocks, natural soil, parks, irregular streets and distant mountains. These are not additional enterable homes.',image:'/screens/studio/city-mountains-pc.webp',alt:'Actual desktop game city surroundings'};
venueData.celestial={label:'CELESTIAL SKY',title:'Look up at the city sky.',description:'See the sun and moon by day or dusk, and stars, Milky Way and aurora at night. Drag the outdoor camera upward to look.',image:'/screens/studio/city-celestial-pc.webp',alt:'Actual desktop gameplay under the new night sky'};
venueData.art={label:'ART GALLERY',title:'Three glass exhibition floors.',description:'Search NFT in the city map for direct free entry. See curated works and indexed collections; take the glass lift between floors.',image:'/screens/studio/art-gallery-waterfront.webp',alt:'Actual engine render of the waterfront Art Gallery'};
venueData.sky={label:'SKY HOUSE',title:'Take in the city from above.',description:'Discover the rooftop infinity pool and lounge at the highest-priced in-game home.',image:'/screens/studio/sky-house-rooftop.webp',alt:'Actual rooftop pool and Sky House glass elevator'};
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
// Scroll-driven editorial reveals. Skipped entirely when the visitor prefers reduced motion.
(function(){
 if(reduce||!('IntersectionObserver' in window))return;
 document.documentElement.classList.add('gd-motion');
 var targets=document.querySelectorAll('.friction-inner, .section .section-top, .journey-layout, .district-explorer, .lab-grid, .proof-layout, .guide-grid, .partner-brief, .faq-section h2, .faq-section details, .finale-content');
 var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:0.08});
 targets.forEach(function(t,i){t.classList.add('gd-reveal');if(t.matches('.faq-section details'))t.style.setProperty('--gd-delay',((i%4)*0.06)+'s');io.observe(t)});
})();
