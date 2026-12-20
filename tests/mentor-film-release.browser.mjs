import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {preview} from 'vite'
import {filmFor} from '../src/studio.ts'
import {mentorSyllabusKey} from '../src/mentorLessonDownloads.ts'
import {walletMentorDownload} from '../src/walletMentorDownload.ts'
import {web2SkillMentorDownload} from '../src/web2SkillMentorDownload.ts'
for(const pack of [walletMentorDownload,web2SkillMentorDownload]){
 const film=filmFor(pack.lessonId)
 assert.equal(await mentorSyllabusKey(film),pack.syllabusSha256)
 for(const clip of pack.clips) for(const asset of [clip.video,clip.captions]){
  const data=await readFile('public'+asset.src)
  assert.equal(data.length,asset.bytes)
  assert.equal(createHash('sha256').update(data).digest('hex'),asset.sha256)
 }
 console.log('Manifest matches lesson and media',pack.lessonId)
}
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const app=await preview({configFile:false,preview:{host:'127.0.0.1',port:0}})
const origin='http://127.0.0.1:'+app.httpServer.address().port
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio']})
try{
 for(const width of [390,1280]){
 const c=await browser.newContext({viewport:{width,height:800},serviceWorkers:'block',isMobile:width===390,hasTouch:width===390})
 await c.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
 const p=await c.newPage()
 for(const [id,clip] of [['wallets','campus-wallet-safety-control.mp4'],['web2Skill','campus-web2-skill-notice.mp4']]){
 await p.goto(origin+'/watch.html?lesson='+id,{waitUntil:'domcontentloaded'})
 const video=p.locator('video').filter({visible:true}).first()
 await video.waitFor()
 await p.waitForFunction(a=>[...document.querySelectorAll('video')].some(v=>v.src.endsWith(a)&&v.readyState>=1),clip)
 console.log('Playable',width,id)
 }
 await c.close()
 }
}finally{await browser.close();await app.close()}
