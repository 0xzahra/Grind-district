import { clipKey } from './speech.ts'
import { LESSON_VOICE_SECONDS } from './lessonVoiceDurations.ts'
import { LESSON_PLATE_SECONDS, LESSON_SHOT_SECONDS, LESSON_ROUTES } from './lessonRoute.ts'

export function lessonBeatSeconds(text:string) {
 return Math.max(4.5,text.trim().split(/\s+/).length*.37+.9,(LESSON_VOICE_SECONDS[clipKey(text)]??0)+.35)
}
/** Map the whole lesson onto one forward-only city tour. A beat change does not
 * restart the walk or reverse the tracking camera. Seeking uses the same clock. */
export function lessonTourClock(beats:readonly {text:string}[],index:number){
 const lengths=beats.map(b=>lessonBeatSeconds(b.text))
 const total=lengths.reduce((a,b)=>a+b,0)
 const offset=lengths.slice(0,index).reduce((a,b)=>a+b,0)
 // Begin at a different location for each lesson. Keep the footage at
 // natural walking speed; cuts happen at the end of a shot, never in reverse.
 const key=clipKey(beats[0]?.text??'')
 const start=(parseInt(key,16)%LESSON_ROUTES.length)*LESSON_SHOT_SECONDS
 const wrap=(t:number)=>((t%LESSON_PLATE_SECONDS)+LESSON_PLATE_SECONDS)%LESSON_PLATE_SECONDS
 return {offset,total,rate:1,at:(seconds:number)=>wrap(start+offset+Math.max(0,seconds))}
}
