import type { StudySummary } from './studyRhythm.ts'
export const WRAPPED_LOGO='/brand/logo-new.webp'
export const WRAPPED_CITY='/slides/city.jpg'
export const WRAPPED_ART = {
 city: WRAPPED_CITY,
 campus: WRAPPED_CITY,
 practice: '/demo/current-practice.webp',
 plaza: '/demo/plaza.webp',
} as const
export const WRAPPED_FONT = 'Outfit'
export const WRAPPED_URL='https://www.grinddistrict.app/'
export const WRAPPED_DOMAIN='grinddistrict.app'
export type WrappedFact = Readonly<{label:string;value:string;detail?:string}>
export type WrappedMoment = Readonly<{when:string;title:string;detail?:string}>
export type WrappedBook = Readonly<{year:number;cutoff:string;coverage:string;facts:readonly WrappedFact[];moments:readonly WrappedMoment[]; rhythm?:StudySummary}>
export type WrappedScene = Readonly<{
 key:string; label:string; title:string; accent:string; detail:string; facts:readonly WrappedFact[]; moments:readonly WrappedMoment[];
 rhythm?:StudySummary; theme:'forest'|'paper'; art?:keyof typeof WRAPPED_ART; hero?:boolean; showAvatar?:boolean
}>
export const wrappedHeadline = (scene: WrappedScene) => scene.title + ' ' + scene.accent
export function wrappedScenes(book:WrappedBook):WrappedScene[] {
 const s:WrappedScene[]=[
  {key:'arrival',label:'The yearbook',title:'Your year in',accent:'Grind District.',detail:'The lessons, practice and moments you made your own.',facts:[],moments:[],theme:'forest',art:'city',hero:true,showAvatar:true},
 ]
 const main=book.facts.slice(0,3),next=book.facts.slice(3,6)
 if(main.length)s.push({key:'evidence',label:'City record',title:'Your year',accent:'in numbers.',detail:'Activity recorded in this browser.',facts:main,moments:[],theme:'paper',art:'campus'})
 if(next.length)s.push({key:'rhythm',label:'City record, continued',title:'You made the city',accent:'your own.',detail:'A few more ways you spent your time.',facts:next,moments:[],theme:'forest',art:'practice'})
 if(book.rhythm){const r=book.rhythm;s.push({key:'study-rhythm',label:'Your Study Rhythm',title:r.peak?'You study most during the':'Your learning',accent:r.peak?r.peak.split(' · ')[0]!.toLowerCase()+'.':'rhythm.',detail:[r.peakDay?'Most active day: '+r.peakDay+'.':'Based on recorded active study.',r.peakHour?'Busiest hour: '+r.peakHour+'.':'',r.best?'Strongest observed first-try accuracy: '+r.best+'.':'More completed checks reveal quiz performance.'].join(' '),facts:[],moments:[],theme:'forest',rhythm:r})}
 if(book.moments.length)s.push({key:'memories',label:'City notebook',title:'The moments',accent:'that stuck.',detail:'A few entries from your dated activity.',facts:[],moments:book.moments.slice(0,3),theme:'paper'})
 if(book.moments.length>3)s.push({key:'more-memories',label:'City notebook, continued',title:'A few more',accent:'memories.',detail:'More entries from your dated activity.',facts:[],moments:book.moments.slice(3,6),theme:next.length?'forest':'paper'})
 s.push({key:'summary',label:book.year+' Wrapped',title:'One year.',accent:'Your city.',detail:book.cutoff,facts:main,moments:[],theme:'forest',art:'plaza',showAvatar:true})
 return s
}
export function wrappedPortraitSource(src?:string):string|undefined {
 if(!src||src.length>5_500_000)return undefined
 if(/^data:image\/(png|jpeg|webp);base64,[a-z\d+/=]+$/i.test(src))return src
 // Canvas-created blob URLs are fine only on this origin. Do not auto-request
 // a profile URL, wallet avatar, or any other third-party asset.
 try {const u=new URL(src,location.origin);if(u.protocol==='blob:'&&u.origin===location.origin)return u.href}
 catch{/* malformed */}
 return undefined
}
export const wrappedColors = {
 forest:{base:'#082a21',ink:'#f5f7e9',dim:'#d0e0d7',accent:'#06ed79',edge:'#86a99a'},
 paper:{base:'#f1f2e6',ink:'#082a21',dim:'#325247',accent:'#096943',edge:'#65917e'},
} as const
