import { discoverLessonSource } from './discoverLessonSource.ts'
import '@fontsource-variable/inter/index.css'
import '@fontsource/outfit/latin-700.css'
import { filmFor } from './studio.ts'
import { studio,node } from './studioPlayer.ts'
import { COURSE_CASH, money } from './logic.ts'
import { courseById } from './courses.ts'
import { analyticsReceipt } from './analyticsConsent.ts'
import { starterMission } from './starterMission.ts'
import { isEnglish } from './i18n.ts'
import { beginRecap, recapScope } from './dayRecap.ts'
import { beginStudyLesson } from './studyRhythm.ts'

const params = new URLSearchParams(location.search)
const id = params.get('lesson') ?? 'challenge'
const film = filmFor(id)
const container = document.querySelector('main')!
const playableParams = new URLSearchParams({lesson: id, src: discoverLessonSource(location.search) ?? 'starter', guided: '1'})
const playable = '/?' + playableParams.toString()
const sharedHome = () => location.assign(id==='internet'?playable:'/?lesson='+encodeURIComponent(id))
// Public watch clips are previews, not a hidden progression flow. The explicit playable
// button enters the existing age-gated guest/account path.
const showPreview=(message='Public lesson preview · progress is not saved here.')=>{
  if(!film)return
  const notice=node('section','st-panel st-preview-notice')
  notice.setAttribute('aria-label','Lesson preview')
  notice.append(node('p','',message))
  const play=node('a','st-go','Start playable lesson & save progress');play.href=id==='internet'?playable:'/?lesson='+encodeURIComponent(id);notice.append(play)
  container.replaceChildren(notice,studio(film,{back:sharedHome,leave:sharedHome}))
}
// The query by itself is a public shared clip, never a progression session.
// Only an in-tab Studio guest launch with the existing adult route is eligible.
function starterGuest() {
  try {
    return __STUDIO_TITLE__ && id === 'internet' && params.get('starter') === '1' &&
      sessionStorage.getItem('gd.tryFirstLesson') === '1' &&
      sessionStorage.getItem('gd.guest.path') === 'city' &&
      !['gd.privy.username', 'gd.privy.userId', 'gd.near.account'].some(key => localStorage.getItem(key))
  } catch { return false }
}
function leaveStarter(enter = false, firstCase = false) {
  try {
    sessionStorage.removeItem('gd.tryFirstLesson')
    if (enter) sessionStorage.setItem('gd.starterEnter', '1')
  } catch { /* lobby stays available */ }
  location.assign(firstCase ? '/?first-case=1' : '/')
}

async function mountStarter() {
  const [{loadSave, getSave, slotKey, submitCourse, currentRecapPlayer}, {track, trackFunnelOnce, startTracking}, {startJourney, step}, {recordLessonDay}] =
    await Promise.all([import('./state.ts'), import('./track.ts'), import('./journey.ts'), import('./lessonStreak.ts')])
  const course = courseById('internet')
  if (!film || !course || !starterGuest()) {
    if(film)showPreview()
    return
  }
  const save = loadSave(matchMedia('(pointer: coarse)').matches || innerWidth < 900 ? 'low' : 'medium')
  const guestSlot = slotKey()
  beginRecap(currentRecapPlayer)
  const study=beginStudyLesson('internet',recapScope,container)
  startJourney(); startTracking()
  trackFunnelOnce('guest_play')
  if (!save.skills.internet?.passed) {
    let fresh = !Object.values(save.skills).some(skill => skill?.passed)
    try {
      if (analyticsReceipt()) {
        if (localStorage.getItem('gd.firstCourseStarted')) fresh = false
        else if (fresh) localStorage.setItem('gd.firstCourseStarted','1')
      }
    } catch { /* local activity is best effort */ }
    track('course_start',{course:'internet',first:fresh})
    if (fresh) trackFunnelOnce('first_course_start',{course:'internet'})
    step('lesson_start',{course:'internet'})
  }
  const back=()=>{study.stop();step('lesson_leave',{course:'internet'});leaveStarter()}
  const showReceipt = (label:string) => {
    const panel = container.querySelector('.st-panel')
    if(!panel || panel.querySelector('.st-starter-receipt'))return
    const receipt=node('div','st-starter-receipt')
    const msg=node('p','',label);msg.setAttribute('role','status')
    const enter=node('button','st-go','Enter the City');enter.type='button'
    enter.onclick=()=>leaveStarter(true)
    receipt.append(msg,enter)
    if (save.skills.internet?.passed && starterGuest() && slotKey() === guestSlot && getSave() === save) {
      const mission=node('button','st-go','Enter city & investigate a case');mission.type='button'
      mission.onclick=()=>leaveStarter(true,true)
      receipt.append(mission)
      if (container.querySelector('.gd-starter-mission')) {
        receipt.classList.add('sm-mission-receipt')
        receipt.prepend(mission)
        const share=node('button','st-go','Share lesson result');share.type='button'
        const shareStatus=node('p','');shareStatus.setAttribute('role','status')
        share.onclick=async()=>{
          const text='I restored the ordering page in Grind District: '+course.questions.length+' / '+course.questions.length+' Internet decisions solved. Practice free: '+location.origin+'/'
          if(navigator.share){try{await navigator.share({title:'Grind District · Internet mission',text});return}catch(e){if((e as Error).name==='AbortError')return}}
          try{await navigator.clipboard.writeText(text);shareStatus.textContent='Result copied.'}catch{const copy=node('textarea');copy.readOnly=true;copy.value=text;copy.setAttribute('aria-label','Shareable lesson result');shareStatus.replaceChildren(copy);copy.select()}
        }
        receipt.append(share,shareStatus);enter.classList.add('sm-secondary');share.classList.add('sm-secondary')
      }
    }
    panel.prepend(receipt)
  }
  const finish = (answers:number[], missed:Set<number>) => {
      const picks = answers.slice(0,course.questions.length)
      if(picks.length!==course.questions.length || picks.some(n=>n<0))return
      if(!starterGuest() || slotKey()!==guestSlot || getSave()!==save){
        showReceipt('Your guest session changed. Return to the city to continue.')
        return
      }
      // Use the existing grading and one-time play-money rules, including the
      // reduced practice bonus after retries. Never mint or grant a real asset.
      if(save.skills.internet?.passed){showReceipt('Already on your CV.');return}
      const cents=COURSE_CASH*100,share=Math.floor(cents/picks.length)
      const pay=picks.reduce((v,_,k)=>v+(missed.has(k)?0:k===picks.length-1?cents-share*k:share),0)/100
      const before = getSave().ledger
      const outcome=submitCourse('internet',picks,pay)
      if(!outcome.ok){showReceipt(outcome.already?'Already on your CV.':'Return to the lesson and try again.');return}
      study.finish(picks.filter((_,i)=>!missed.has(i)).length,picks.length)
      recordLessonDay();step('lesson_complete',{course:'internet'})
      const after = getSave().ledger
      const credited = Math.max(0, after-before)
      showReceipt('Filed to your CV.'+(pay?' +'+money(pay)+' practice bonus.':'')+(outcome.stipend?' Campus stipend credited in play money.':'')+(credited?' Total credited: '+money(credited)+'.':'')+' In-game balance: '+money(after)+'.')
  }
  const trackDecision = () => step('exercise_start',{course:'internet'})
  const watch = () => container.replaceChildren(studio(film,{
    standaloneStarter:true, back, leave:back, autoplay:true, skipOpening:!!save.skills.internet?.passed,
    track:(_i,checking)=>{if(checking)trackDecision()},
    finish,
  }))
  // Only a fresh English adult guest gets the activity first. Shared clips,
  // junior/teen, signed-in, translated and already-earned paths stay intact.
  if (isEnglish() && !save.skills.internet?.passed && course.questions.length === 3) {
    // Mount before any completion (and keep the existing receipt/grading path).
    container.replaceChildren(starterMission({course,film,back,watch,track:trackDecision,finish}))
  } else watch()
}

if(film){
  document.title=film.title+' · Grind District'
  if(starterGuest()){
    container.append(node('p','','Opening your lesson…'))
    void mountStarter().catch(()=>showPreview('The saved lesson could not open. Try the playable lesson again to record progress.'))
  }else if(__STUDIO_TITLE__&&id==='internet'&&params.get('starter')==='1'){
    // A direct starter URL is an explicit play request, never permission to bypass the
    // age chooser or switch into another person's saved account.
    location.replace(playable)
  }else showPreview()
}else{
  const a=node('a','','Watch the first lesson');a.href='/watch.html?lesson=internet'
  container.append(node('p','','Lesson unavailable.'),a)
}
