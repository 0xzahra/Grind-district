export const WRAPPED_LOGO='/brand/logo-new.webp'
export const WRAPPED_CITY='/slides/city.jpg'
export const WRAPPED_URL='https://www.grinddistrict.app/'
export const WRAPPED_DOMAIN='grinddistrict.app'
export type WrappedFact = Readonly<{label:string;value:string;detail?:string}>
export type WrappedMoment = Readonly<{when:string;title:string;detail?:string}>
export type WrappedBook = Readonly<{cutoff:string;coverage:string;facts:readonly WrappedFact[];moments:readonly WrappedMoment[]}>
export type WrappedScene = Readonly<{key:string;eyebrow:string;title:string;detail:string;facts:readonly WrappedFact[];moments:readonly WrappedMoment[];theme:'cover'|'mint'|'paper'|'night';showYear?:boolean;showCity?:boolean;showAvatar?:boolean}>
export function wrappedScenes(book:WrappedBook):WrappedScene[] {
 const s:WrappedScene[]=[
  {key:'arrival',eyebrow:'GRIND DISTRICT · THE YEARBOOK',title:'Your year in the city',detail:'A look back at the 2026 activity saved in your game.',facts:[],moments:[],theme:'cover',showYear:true,showCity:true,showAvatar:true},
 ]
 const main=book.facts.slice(0,3),next=book.facts.slice(3,6)
 if(main.length)s.push({key:'evidence',eyebrow:'THE RECORD',title:'What you did',detail:'The activity your save actually recorded.',facts:main,moments:[],theme:'mint'})
 if(next.length)s.push({key:'rhythm',eyebrow:'THE RECORD · CONTINUED',title:'More of your year',detail:'One city, different ways to spend your time.',facts:next,moments:[],theme:'night'})
 if(book.moments.length)s.push({key:'memories',eyebrow:'NOTES FROM THE CITY',title:'Moments on record',detail:'A selection from your dated activity.',facts:[],moments:book.moments.slice(0,3),theme:'paper'})
 if(book.moments.length>3)s.push({key:'more-memories',eyebrow:'NOTES FROM THE CITY · CONTINUED',title:'More moments on record',detail:'A selection from your dated activity.',facts:[],moments:book.moments.slice(3,6),theme:'paper'})
 s.push({key:'summary',eyebrow:'GRIND DISTRICT · 2026 WRAPPED',title:'Your year, kept',detail:book.cutoff,facts:main,moments:[],theme:'night',showCity:true,showAvatar:true})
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
 cover:{base:'#0a201b',shade:'#214633',ink:'#fff4d9',dim:'#cbd9c8',accent:'#47f59e',edge:'#b9ba71'},
 mint:{base:'#112d24',shade:'#1c5637',ink:'#f3fff3',dim:'#d1f0da',accent:'#7bf5ad',edge:'#64c783'},
 paper:{base:'#f0ebd9',shade:'#e7d6aa',ink:'#193027',dim:'#374f43',accent:'#0b6847',edge:'#806c44'},
 night:{base:'#0e2025',shade:'#143f41',ink:'#f5f4df',dim:'#d3e4d9',accent:'#8ce6c8',edge:'#688a79'},
} as const
