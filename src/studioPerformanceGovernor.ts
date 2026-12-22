// Studio-only performance governor. The first visit starts High; explicit Full
// never changes tier. Only sustained active gameplay can step the Auto tier down.
import type { Graphics } from './logic.ts'
export type GovernorResult='medium'|'low'|'light'|null
export function createStudioPerformanceGovernor(){
 let seconds=0,samples=0,slow=0,cooldownUntil=0
 const reset=()=>{seconds=0;samples=0;slow=0}
 return {
  reset,
  observe(input:{now:number;frameMs:number;active:boolean;auto:boolean;coarse:boolean;graphics:Graphics;lite:boolean}):GovernorResult{
   const {now,frameMs,active,auto,coarse,graphics,lite}=input
   // Menus, hidden tabs, intro camera pacing, an idle 20 Hz phone and a
   // single long suspension are not evidence of GPU capability.
   if(!active||!auto||lite||!Number.isFinite(frameMs)||frameMs<=0||now<cooldownUntil){reset();return null}
   const threshold=coarse?44:35 // a deliberate 30 Hz mobile pace is healthy
   const dt=Math.min(frameMs,1000)/1000
   seconds+=dt;samples++;if(frameMs>threshold)slow++
   if(seconds<5||samples<5)return null
   const sustained=slow/samples>=.70&&seconds/samples*1000>threshold
   reset();if(!sustained)return null
   cooldownUntil=now+8000
   return graphics==='high'?'medium':graphics==='medium'?'low':'light'
  }
 }
}
