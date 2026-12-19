import { lessonIcon } from './lessonIcons.ts'
import './releasedMentorTransport.css'

const speeds = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]
const key = 'gd.lessonSpeed'
function clock(seconds:number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2,'0')
}

/** Seek within the current clip only. Next still goes through the lesson's decision. */
export function clipControls(seek:(seconds:number)=>void, rateChanged:(rate:number)=>void) {
  const row=document.createElement('div')
  row.className='st-timeline'
  const stamp=document.createElement('span')
  const slider=document.createElement('input')
  slider.type='range'
  slider.min='0'
  slider.step='0.01'
  slider.setAttribute('aria-label','Seek in clip')
  const forward=document.createElement('button')
  forward.type='button'
  forward.className='st-forward'
  forward.append(lessonIcon('forward'))
  forward.title='Skip forward 5 seconds'
  forward.setAttribute('aria-label',forward.title)
  const speed=document.createElement('select')
  speed.title='Playback speed'
  speed.setAttribute('aria-label',speed.title)
  for(const n of speeds) speed.add(new Option(n+'×',String(n)))
  speed.value='1'
  try {
    const saved=Number(localStorage.getItem(key))
    if(speeds.includes(saved)) speed.value=String(saved)
  } catch { /* storage disabled */ }
  speed.onchange=()=>{
    rateChanged(Number(speed.value))
    try {localStorage.setItem(key,speed.value)} catch { /* use this clip only */ }
  }
  slider.oninput=()=>seek(slider.valueAsNumber)
  forward.onclick=()=>seek(Math.min(Number(slider.max),slider.valueAsNumber+5))
  row.onkeydown=e=>e.stopPropagation()
  row.onwheel=e=>e.stopPropagation()
  row.append(stamp,slider)
  function update(time:number,length:number) {
    const end=Math.ceil(length*100)/100
    slider.max=String(end)
    slider.value=String(time)
    const timeText=clock(time)+' / '+clock(length)
    if(stamp.textContent!==timeText) {
      stamp.textContent=timeText
      slider.setAttribute('aria-valuetext',timeText)
    }
  }
  return {row,forward,speed,update,rate:Number(speed.value)}
}
