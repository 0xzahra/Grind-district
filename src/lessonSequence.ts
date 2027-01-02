import { SKILL_META } from './logic.ts'
import { lessonDisplayTitle } from './lessonDisplayTitle.ts'
import { WORLD_ORDER } from './worlds.ts'
import { LIFE } from './lifeLessons.ts'

// The same route powers the web player and the QR in a saved video.
const lessons = [
  ...WORLD_ORDER.map(id => ({id, title: lessonDisplayTitle(id)})),
  ...LIFE.map(({id,title}) => ({id,title})),
  {id:'marketing', title:SKILL_META.marketing.title},
  {id:'challenge', title:'Campus Challenge'},
]
export function nextLesson(id:string) {
  const index = lessons.findIndex(item=>item.id===(id==='solCheck'?'wallets':id))
  if(index<0)throw Error('Missing lesson in viewing order')
  const next = lessons[(index+1)%lessons.length]!
  const href = next.id==='marketing'?'/marketing.html':'/watch.html?lesson='+encodeURIComponent(next.id)
  return {...next,href}
}

export function nextLessonLink(id:string) {
  const {href,title} = nextLesson(id)
  const a=document.createElement('a')
  a.href=href
  a.className='st-go'
  a.textContent='Watch the next lesson →'
  a.setAttribute('aria-label','Watch the next lesson · '+title)
  return a
}
