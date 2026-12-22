import { portraitFilmInventory } from './portraitFilmInventory.ts'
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
export function studioDownloadEdition(m:MentorDownloadManifest):MentorDownloadManifest {
 if(!inStudioEdition||!m.clips.every(c=>studioFilmAsset(c.video.src)))return m
 return {...m,captionsBurnedIn:false, clips:m.clips.map(c=>({...c,video:studioFilmAsset(c.video.src)!}))}
}
