import { exportAccess, movie, narration, readingTime, type ExportFilm } from './studioVideo.ts'
import { approvedMentorFile, completeMentorFile, mentorAvailability, mentorChecksReady, type InternetDownload } from './internetDownloadAssets.ts'
import { mentorLessonArchive, mentorLessonAvailable, type ValidatedMentorDownload } from './mentorLessonDownloads.ts'

export function downloadLesson(film: ExportFilm, mentor?:InternetDownload, additional?:ValidatedMentorDownload) {
  document.querySelector<HTMLDialogElement>('dialog[data-lesson-download][open]')?.close()
  const restoreFocus=document.activeElement
  const dialog = document.createElement('dialog')
  dialog.className = 'studio-modal'
  dialog.dataset.lessonDownload=''
  dialog.setAttribute('aria-label', 'Lesson download')
  const panel = document.createElement('div')
  panel.className = 'studio'
  const title = document.createElement('strong')
  title.textContent = film.title
  const message = document.createElement('p')
  message.setAttribute('role', 'status')
  const actions = document.createElement('div')
  actions.className = 'st-actions'
  const stop = new AbortController()
  let url = '', saving=false
  const active=()=>dialog.isConnected&&dialog.open&&!stop.signal.aborted
  const say=(text:string)=>{if(active())message.textContent=text}
  function key(label:string, action:()=>void, primary=false) {
    const b = document.createElement('button')
    b.type = 'button'
    b.textContent = label
    if (primary) b.className='st-go'
    b.onclick = action
    return b
  }
  const close = key('Close', () => dialog.close())
  panel.append(title,message,actions,close)
  dialog.append(panel)
  document.body.append(dialog)
  dialog.onclose = () => {
    stop.abort()
    if(url) {
      const savedUrl=url
      if(saving)window.setTimeout(()=>URL.revokeObjectURL(savedUrl),60_000)
      else URL.revokeObjectURL(savedUrl)
    }
    dialog.remove()
    if(!document.querySelector('dialog[data-lesson-download][open]')&&restoreFocus instanceof HTMLElement&&restoreFocus.isConnected)restoreFocus.focus({preventScroll:true})
  }
  dialog.showModal()
  const signIn = () => {
    if(!active())return
    say('Watch for free. Sign up or sign in to save a lesson download.')
    const login = (mode:'signup'|'signin') => {
      dialog.close()
      if (document.body.id==='screening') {
        location.assign('/?lesson='+encodeURIComponent(film.id)+'&lessonAccount='+mode)
      } else {
        void import('./login.ts').then(m=>m.openLogin('Return to the lesson after signing in to download it.',mode))
      }
    }
    actions.replaceChildren(key('Sign up',()=>login('signup'),true),key('Sign in',()=>login('signin')))
  }
  type Kind='zip'|'verified-zip'|'pilot'|'story'
  const cinemaReady=!!film.cinematicDraw&&film.beats.every(b=>narration(b.text))
  const cinemaOption=()=>{if(cinemaReady)actions.prepend(key('Prepare cinematic video · with credits',()=>void save('story'),true))}
  const prepare = async () => {
    if(!active())return
    actions.replaceChildren()
    say('Checking your account…')
    try {
      if(!await exportAccess(stop.signal)){signIn();return}
      if(!active())return
      if(additional&&additional.lesson.id===film.id){
        say('Checking the mentor videos, captions, and practice checks…')
        const ready=await mentorLessonAvailable(additional,stop.signal)
        if(!active())return
        if(ready){
          const videos=additional.manifest.clips.length, checks=additional.lesson.checks.length
          say('Save '+videos+' captioned mentor videos, diagrams, and '+checks+' offline practice checks. Extract the ZIP and open Start Here. Progress and certificates still work only in the game.')
          if(cinemaReady)say('Save the new full-narration cinematic mentor video with Grind District credits, or keep the '+videos+' original clips, diagrams and '+checks+' offline practice checks in a ZIP. Video recording takes about the lesson duration; leave the tab open.')
          actions.append(key('Prepare offline lesson ZIP',()=>void save('verified-zip'),!cinemaReady));cinemaOption()
          return
        }
      }
      if(mentor){
        say('Checking which mentor videos are available…')
        const edition=await mentorAvailability(stop.signal)
        if(!active())return
        if(edition.complete&&mentorChecksReady(mentor)){
          say('Save the three captioned mentor videos, diagrams, and four offline practice checks. Extract the ZIP and open Start Here. Progress and certificates still work only in the game.')
          if(cinemaReady)say('Save the new full-narration cinematic mentor video with Grind District credits, or keep the three original clips and offline practice in a ZIP. Video recording takes about the lesson duration; leave the tab open.')
          actions.append(key('Prepare offline lesson ZIP',()=>void save('zip'),!cinemaReady));cinemaOption()
          return
        }
        if(edition.pilot){
          say('Only the 35-second mentor clip is available to download right now. The complete offline mentor lesson is not ready yet.')
          if(cinemaReady)say('The original 35-second clip is available. The new full-narration cinematic export includes the complete lesson and end credits; leave the tab open for the duration.')
          actions.append(key('Prepare mentor clip MP4',()=>void save('pilot'),!cinemaReady));cinemaOption()
          return
        }
      }
      // Corrected OTC cards are currently text-only in the original reader.
      if(film.id==='p2pSharks'&&film.beats.some(b=>!narration(b.text))){
        say(additional?'The offline mentor ZIP is unavailable right now. You can still read the updated lesson here.':'These updated notes are available to read, but this version has no recorded storyboard download.')
        if(additional)actions.append(key('Retry',prepare))
        return
      }
      const seconds=Math.round(film.beats.reduce((sum,b)=>sum+readingTime(b.text),0))
      say((additional?'The complete offline mentor edition is not available. ':mentor?'The mentor video is not available. ':'')+ (cinemaReady?'This cinematic video includes the narrator, moving mentor, illustrated cutouts and the complete lesson narration; no quiz is embedded. Keep this tab open for about ':'This download is the narrated storyboard, not the mentor video or an interactive quiz. Keep this tab open for about ')+Math.floor(seconds/60)+' min '+seconds%60+' sec.')
      actions.append(key(cinemaReady?'Prepare cinematic video · with credits':'Record storyboard video',()=>void save('story'),true))
    } catch {
      if(!active())return
      say('Unable to prepare a download. Check your connection and retry.')
      actions.append(key('Retry',prepare))
    }
  }
  async function save(kind:Kind) {
    if(!active())return
    actions.replaceChildren(); close.textContent='Cancel'
    say(kind==='story'?(cinemaReady?'Starting your cinematic video…':'Starting the storyboard recording…'):kind==='pilot'?'Getting the mentor clip…':'Getting the offline lesson…')
    const lock=kind==='story'?navigator.wakeLock?.request('screen').catch(()=>undefined):undefined
    try {
      // Start the generic storyboard’s Web Audio within the tap. The mentor MP4
      // and ZIP use the original encodes; never screen-record or transcode them.
      const isZip=kind==='zip'||kind==='verified-zip'
      let file=kind==='verified-zip'&&additional?await mentorLessonArchive(additional,stop.signal,say,undefined,true)
        :kind==='zip'&&mentor?await completeMentorFile(mentor,stop.signal,say,undefined,true)
        :kind==='pilot'?await approvedMentorFile(stop.signal)
        :await movie(film,stop.signal,label=>say(label+' · keep this screen open'))
      if(kind==='story')file=new File([file],'Grind-District-'+film.id+(cinemaReady?'-cinematic.':'-storyboard.')+file.name.split('.').pop(),{type:file.type})
      if(!active())return
      if(!await exportAccess(stop.signal)){signIn();return}
      if(!active())return
      const a=document.createElement('a')
      a.download=file.name
      a.href=url=URL.createObjectURL(file)
      a.className='st-go'
      a.textContent=isZip?'Save lesson ZIP':kind==='pilot'?'Save mentor clip MP4':'Save '+file.name.split('.').pop()!.toUpperCase()
      a.addEventListener('click',()=>{saving=true})
      actions.append(a)
      if(typeof navigator.share==='function'&&navigator.canShare?.({files:[file]}))actions.append(key('Save or share',()=>{
        saving=true
        void navigator.share({files:[file]}).catch(e=>{
          if((e as Error).name!=='AbortError')say('Sharing did not open. Use the Save link instead.')
        })
      }))
      const size=(file.size/1e6).toFixed(1)+' MB'
      say(isZip?'Offline lesson ready · '+size+'. Extract the ZIP and open START-HERE.html.'
        :kind==='pilot'?'Mentor clip ready · '+size+'. This is one video, not the full lesson.'
        :(cinemaReady?'Cinematic mentor video ready · ':'Storyboard video ready · ')+size+'. On iPhone, you can save it to Files.')
      a.focus({preventScroll:true})
    } catch(e) {
      if(!active())return
      say(e instanceof Error?e.message:'Unable to finish the download.')
      actions.append(key('Try again',prepare))
    } finally {
      void lock?.then(held=>held?.release()).catch(()=>{})
      if(active())close.textContent='Close'
    }
  }
  void prepare()
}
