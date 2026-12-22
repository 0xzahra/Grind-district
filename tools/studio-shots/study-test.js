import {mountUi} from '../../src/ui.ts'
import {loadSave,getSave} from '../../src/state.ts'
import {readHomes,writeHomes} from '../../src/homesShop.ts'
import actualMarkup from '../../index.html?raw'
import '../../src/style.css'
import '../../src/glass.css'
import '../../src/cityUI.css'
import '../../src/studioHud.css'
console.log('Actual UI modules loaded');loadSave('low')
const doc=new DOMParser().parseFromString(actualMarkup,'text/html')
for(const selector of ['#sheet','#toast','#pill-rank','#pill-place','#pill-ledger','#pill-season','#pill-focus']){
 const el=doc.querySelector(selector);if(el)document.body.append(el)
}
document.body.classList.add('studio-hud-mounted')
document.documentElement.dataset.ui='light'
const n=()=>{}
const ui=mountUi(document.querySelector('#sheet'),document.querySelector('#toast'),{rank:document.querySelector('#pill-rank'),place:document.querySelector('#pill-place'),ledger:document.querySelector('#pill-ledger'),season:document.querySelector('#pill-season'),focus:document.querySelector('#pill-focus')},{onStyle:n,onBody:n,onLook:n,onGraphics:n,onPrefs:n,onRank:n})
console.log('Actual mount complete');
if(new URL(location.href).searchParams.has('profile')){
 getSave().houseClaimed=true
 getSave().signedUp=true
 getSave().username='sample_owner'
 getSave().ownedVehicles=['cityhatch','phone']
 writeHomes({...readHomes(),owned:['duplex']})
 ui.open('profile')
}else if(new URL(location.href).searchParams.has('gadgets'))ui.open('gadgets')
else ui.open('learn')
window.studyQA={open:panel=>ui.open(panel)}
window.ready=true
