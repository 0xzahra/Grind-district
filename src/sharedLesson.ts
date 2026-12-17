import '@fontsource-variable/inter/index.css'
import '@fontsource/outfit/latin-700.css'
import { filmFor } from './studio.ts'
import { studio,node } from './studioPlayer.ts'
const id=new URLSearchParams(location.search).get('lesson')??'challenge'
const film=filmFor(id)
const home=()=>location.assign('/?lesson='+encodeURIComponent(id))
const container=document.querySelector('main')!
if(film){
  document.title=film.title+' · Grind District'
  container.append(studio(film,{back:home,leave:home}))
}else{
  const a=node('a','','Watch the first lesson');a.href='/watch.html?lesson=internet'
  container.append(node('p','','Lesson unavailable.'),a)
}
