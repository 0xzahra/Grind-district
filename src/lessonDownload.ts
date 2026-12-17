import { exportAccess, movie, readingTime, type ExportFilm } from './studioVideo.ts'

export function downloadLesson(film: ExportFilm) {
  const dialog = document.createElement('dialog')
  dialog.className = 'studio-modal'
  dialog.setAttribute('aria-label', 'Download full lesson')
  const panel = document.createElement('div')
  panel.className = 'studio'
  const title = document.createElement('strong')
  title.textContent = film.title
  const message = document.createElement('p')
  message.setAttribute('role', 'status')
  const actions = document.createElement('div')
  actions.className = 'st-actions'
  const stop = new AbortController()
  let url = ''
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
    if(url) URL.revokeObjectURL(url)
    dialog.remove()
  }
  dialog.showModal()
  const signIn = () => {
    message.textContent='Watch for free. Sign up or sign in to download the full lesson.'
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
  const prepare = async () => {
    actions.replaceChildren()
    message.textContent='Checking your account…'
    try {
      if(!await exportAccess(stop.signal)){signIn();return}
      const seconds=Math.round(film.beats.reduce((sum,b)=>sum+readingTime(b.text),0))
      message.textContent='All '+film.beats.length+' clips from the start · about '+Math.floor(seconds/60)+' min '+seconds%60+' sec. Keep this tab open until your watermarked video is ready.'
      actions.append(key('Download full lesson',record,true))
    } catch {
      message.textContent='Unable to confirm your account. Check your connection.'
      actions.append(key('Retry',prepare))
    }
  }
  async function record() {
    actions.replaceChildren()
    close.textContent='Cancel'
    message.textContent='Starting the full recording…'
    const lock=navigator.wakeLock?.request('screen').catch(()=>undefined)
    try {
      // Start Web Audio in this tap, before awaiting permissions on mobile.
      const file=await movie(film,stop.signal,label=>message.textContent=label+' · keep this screen open')
      if(!await exportAccess(stop.signal)){signIn();return}
      if(stop.signal.aborted)return
      const a=document.createElement('a')
      a.download=file.name
      a.href=url=URL.createObjectURL(file)
      a.className='st-go'
      a.textContent='Save '+file.name.split('.').pop()!.toUpperCase()
      actions.append(a)
      if(navigator.canShare?.({files:[file]}))actions.append(key('Save or share',()=>void navigator.share({files:[file]}).catch(()=>{})))
      message.textContent='Full lesson ready · '+film.beats.length+' clips · '+(file.size/1e6).toFixed(1)+' MB. On iPhone, choose Save Video or Save to Files.'
    } catch(e) {
      message.textContent=e instanceof Error?e.message:'Recording stopped.'
      actions.append(key('Try again',prepare))
    } finally {
      void lock?.then(held=>held?.release()).catch(()=>{})
      close.textContent='Close'
    }
  }
  void prepare()
}
