import { portraitFilmInventory } from './portraitFilmInventory.ts'
import { studioHDFilmInventory } from './studioHDFilmInventory.ts'
import { studioFilmInventory } from './studioFilmInventory.ts'
import type { MentorDownloadManifest } from './mentorLessonDownloads.ts'
/** Explicit allowlist; unknown media, other branches, junior and non-English flows remain unchanged. */
export const inStudioEdition = typeof __STUDIO_TITLE__ !== 'undefined' && __STUDIO_TITLE__
export function studioFilmAsset(original:string) {
 if(!inStudioEdition)return
 const slug=/^\/demo\/campus-([a-z0-9-]+)\.mp4(?:\?cut=\d+)?$/.exec(original)?.[1]
 if(!slug||!Object.hasOwn(studioFilmInventory,slug))return
 const portrait=portraitFilmInventory[slug]
 if(portrait){
  const [bytes,sha256]=portrait
  return {poster:'/campus/films/portrait-'+slug+'.webp',src:'/demo/campus-studio-portrait-'+slug+'.mp4',bytes,sha256,portrait:true as const}
 }
 const [bytes,sha256]=studioFilmInventory[slug]!
 return {poster:'/campus/films/'+slug+'.webp',src:slug==='mentor-intro'?'/demo/campus-mentor-studio-preview.mp4':'/demo/campus-studio-'+slug+'.mp4',bytes,sha256,portrait:false as const}
}
/** The HD list is separate: unavailable HD never changes original or standard media/downloads. */
export function studioHDFilmAsset(original:string) {
 if(!inStudioEdition)return
 const slug=/^\/demo\/campus-([a-z0-9-]+)\.mp4(?:\?cut=\d+)?$/.exec(original)?.[1]
 if(!slug||!Object.hasOwn(studioHDFilmInventory,slug))return
 const [bytes,sha256]=studioHDFilmInventory[slug]!
 return {poster:'/campus/films/hd-'+slug+'.webp',src:'/demo/campus-studio-hd-'+slug+'.mp4',bytes,sha256,portrait:true as const}
}
export function defaultHDQuality(connection?:{saveData?:boolean;effectiveType?:string}):boolean {
 return !connection?.saveData&&!['slow-2g','2g','3g'].includes(connection?.effectiveType??'')
}
export function studioDownloadEdition(m:MentorDownloadManifest,hd=false):MentorDownloadManifest {
 if(!inStudioEdition||!m.clips.every(c=>studioFilmAsset(c.video.src)))return m
 // Do not mix editions within an offline lesson pack. Preserve the whole standard pack
 // if any of its HD clips is unavailable.
 const quality=hd&&m.clips.every(c=>studioHDFilmAsset(c.video.src))?studioHDFilmAsset:studioFilmAsset
 return {...m,captionsBurnedIn:false, clips:m.clips.map(c=>({...c,video:quality(c.video.src)!}))}
}
