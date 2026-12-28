// World-space, deterministic ground and hill profiles. The city, beach, airport
// and metro stay flat; relief begins only beyond the existing developed land.
export const LAND_WIDTH=1500, LAND_NORTH=-62, LAND_SOUTH=938
export const CITY_HALF_WIDTH=500, CITY_SOUTH=588
const smooth=(v:number)=>{const t=Math.min(1,Math.max(0,v));return t*t*(3-2*t)}
export function landHeight(x:number,z:number){
 if(z<LAND_NORTH)return 0
 const edge=smooth(Math.max(Math.abs(x)-CITY_HALF_WIDTH,z-CITY_SOUTH)/95)
 const coast=smooth((z-LAND_NORTH)/120)
 if(!edge||!coast)return 0
 const hills=[
  [-640,330,90,130,133],[-660,580,110,170,146],[-420,780,130,157,162],
  [-155,790,110,145,129],[110,850,115,158,179],[370,785,115,153,135],
  [640,585,95,176,150],[650,290,90,140,106],
 ]
 let relief=0
 for(const [cx,cz,rx,rz,h] of hills){const d=((x-cx!)/rx!)**2+((z-cz!)/rz!)**2;relief=Math.max(relief,h!*Math.exp(-d*1.7)) + h!*Math.exp(-d*3.4)*.045}
 const ridges=.80+.10*Math.sin(x*.033+z*.027)+.075*Math.sin(x*.076-z*.062)+.035*Math.sin(x*.15+z*.12)
 return relief*edge*coast*ridges
}
export function landTone(x:number,z:number){
 const h=landHeight(x,z),n=Math.sin(x*.018+Math.sin(z*.026))*Math.cos(z*.021)+.4*Math.sin(x*.052-z*.045)
 const green=Math.max(0,Math.min(1,.40+n*.32+h/250)),rock=smooth((h-57)/70)
 const brown=[160,126,86],grass=[102,117,70],stone=[129,117,104]
 return brown.map((v,i)=>Math.round((v+(grass[i]!-v)*green)*(1-rock)+(stone[i]!)*rock+n*8))
}
