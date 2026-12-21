import './lessonOpeningView.css'
import { drawCampusCandleChart, campusChartDescription } from './campusCandleChart.ts'
import type { LessonOpening } from './lessonOpenings.ts'

// Original miniature props. Text and translation remain real DOM, never drawn
// into the SVG. The six sets only describe how the object moves; course data
// supplies the problem and the result for each individual opening.
const sets:Record<LessonOpening['scene'],string>={
 device:`<path class="lo-desk" d="M46 145h392l-19 21H61z"/><rect class="lo-body" x="106" y="20" width="155" height="122" rx="11"/><rect class="lo-paper" x="113" y="27" width="141" height="108" rx="6"/><path class="lo-line" d="M118 58h131M126 73h52m-52 14h78m-78 15h41m-41 14h57"/><circle class="lo-low" cx="128" cy="44" r="4"/><circle class="lo-low" cx="143" cy="44" r="4"/><rect class="lo-body" x="283" y="35" width="64" height="113" rx="11"/><rect class="lo-paper" x="289" y="44" width="52" height="92" rx="6"/><path class="lo-line" d="M296 62h36m-35 11h25m-25 11h29m-29 28h17"/><path class="lo-route" d="M253 92h33"/><path class="lo-change" d="M191 106h47v16h-47z"/><path class="lo-draw" d="M202 114h24"/><g class="lo-device-ping"><path class="lo-accent" d="M294 104h38v27h-38z"/><path class="lo-draw" d="M302 114h21m-21 7h15"/></g>`,
 notice:`<path class="lo-desk" d="M53 146h369l-14 17H68z"/><rect class="lo-board" x="111" y="17" width="253" height="132" rx="9"/><path class="lo-seam" d="M119 64h237m-237 40h237"/><path class="lo-paper" d="M143 34h105v95H143z"/><circle class="lo-punch" cx="197" cy="39" r="5"/><path class="lo-line" d="M160 61h66m-66 16h60m-60 16h47m-47 15h58"/><g class="lo-shift"><path class="lo-change" d="M242 45h104v86H242z"/><path class="lo-line" d="M256 69h61m-61 15h58m-58 17h44"/><path class="lo-draw" d="M255 103h50"/><circle class="lo-punch" cx="293" cy="50" r="5"/></g>`,
 exchange:`<path class="lo-desk" d="M63 143h352l-14 18H77z"/><path class="lo-route" d="M158 104h151"/><path class="lo-board" d="M98 99h87l-13 44h-60z"/><path class="lo-board" d="M294 99h87l-13 44h-60z"/><path class="lo-line" d="M117 126h48m151 0h42"/><rect class="lo-body" x="209" y="81" width="62" height="60" rx="9"/><rect class="lo-paper" x="216" y="88" width="48" height="46" rx="6"/><path class="lo-line" d="M224 119h32"/><path class="lo-body" d="M116 64h55v41h-55z"/><path class="lo-seam" d="M124 76h39m-39 12h28"/><g class="lo-travel"><rect class="lo-accent" x="219" y="70" width="42" height="28" rx="6"/><path class="lo-draw" d="M227 82h24"/></g>`,
 group:`<path class="lo-desk" d="M56 143h368l-15 18H71z"/><path class="lo-route" d="M154 72l61 31m113-31l-63 31M240 35v56"/><g class="lo-board"><circle cx="149" cy="50" r="16"/><path d="M122 91a27 26 0 0 1 55 0z"/><circle cx="240" cy="26" r="14"/><path d="M218 60a22 22 0 0 1 44 0z"/><circle cx="332" cy="50" r="16"/><path d="M305 91a27 26 0 0 1 55 0z"/></g><rect class="lo-paper" x="197" y="94" width="86" height="47" rx="8"/><path class="lo-line" d="M215 110h50m-42 14h34"/><g class="lo-ballot"><rect class="lo-accent" x="226" y="88" width="29" height="21" rx="4"/><path class="lo-draw" d="M234 98h13"/></g>`,
 measure:`<path class="lo-desk" d="M71 145h334l-14 16H85z"/><rect class="lo-paper" x="113" y="25" width="244" height="117" rx="10"/><path class="lo-line" d="M139 44h71m-69 72h190M146 58v62"/><path class="lo-route" d="M151 71h177m-177 19h177"/><path class="lo-board" d="M165 98h27v16h-27zm46-17h27v33h-27z"/><path class="lo-accent lo-mark" d="M256 57h27v57h-27z"/><path class="lo-board" d="M301 84h24v30h-24z"/><path class="lo-draw" d="M253 65h32"/>`,
 verify:`<path class="lo-desk" d="M55 145h371l-17 16H71z"/><path class="lo-paper" d="M121 27h94l20 20v92H121z"/><path class="lo-seam" d="M215 27v22h20"/><path class="lo-line" d="M139 59h63m-63 18h79m-79 20h75m-75 19h51"/><path class="lo-paper" d="M251 33h82l20 20v85H251z"/><path class="lo-seam" d="M333 33v21h20"/><path class="lo-line" d="M264 65h63m-63 18h72m-72 22h51m-51 15h45"/><path class="lo-accent lo-scan" d="M254 96h95v21h-95z"/><path class="lo-route" d="M235 80h16"/><circle class="lo-body lo-lens" cx="332" cy="108" r="14"/><path class="lo-draw" d="M341 119l13 14"/>`,
}
const make=<K extends keyof HTMLElementTagNameMap>(tag:K,cls:string,value?:string)=>{
 const el=document.createElement(tag);el.className=cls;if(value)el.textContent=value;return el
}
export function lessonOpening(entry:LessonOpening){
 const frame=make('figure','st-opening')
 frame.dataset.scene=entry.scene
 const artifact=document.createElementNS('http://www.w3.org/2000/svg','svg')
 artifact.setAttribute('viewBox','0 0 480 170')
 artifact.setAttribute('aria-hidden','true')
 artifact.setAttribute('focusable','false')
 artifact.classList.add('st-opening-prop')
 artifact.innerHTML=sets[entry.scene]
 const table=make('div','st-opening-table')
 if (entry.chart) {
  const chart=document.createElement('canvas')
  chart.width=720;chart.height=430;chart.className='st-opening-candle-chart'
  chart.setAttribute('role','img');chart.setAttribute('aria-label',campusChartDescription)
  const ctx=chart.getContext('2d')
  if(ctx){drawCampusCandleChart(ctx,0,false,true);table.append(chart)}
  else table.append(artifact)
 } else table.append(artifact)
 const compare=make('div','st-opening-compare')
 const from=make('div','st-opening-state')
 const to=make('div','st-opening-state st-opening-changed')
 from.append(make('span','st-opening-stage','At first'),make('span','st-opening-value',entry.subject))
 to.append(make('span','st-opening-stage','Then'),make('span','st-opening-value',entry.change))
 compare.append(from,to)
 const caption=make('figcaption','st-opening-cue',entry.decision)
 if(entry.status)caption.append(make('span','st-opening-status',entry.status))
 frame.append(table,compare,caption)
 return frame
}
