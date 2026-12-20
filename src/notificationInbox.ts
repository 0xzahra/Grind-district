import type { Note } from './notify.ts'
import { notificationAction, type NotificationAction } from './notificationActions.ts'
import './notificationInbox.css'

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => {
  const n = document.createElement(tag)
  n.textContent = text
  if (cls) n.className = cls
  return n
}
function when(at: number) {
  const node = el('time')
  const date = new Date(at)
  if (Number.isFinite(date.getTime())) {
    node.dateTime = date.toISOString()
    node.textContent = date.toLocaleString(undefined,{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
  }
  return node
}
const button = (label: string, cls: string) => {
  const node = el('button',label,cls); node.type='button'; return node
}

export function createNotificationInbox(ports: {
  notes: () => readonly Note[];
  mark: (id?: string) => void;
  follow: (action: NotificationAction) => void;
  isCurrent: (note:Note) => boolean;
}) {
  let reading: string | null=null
  let jumpBack: {id:string;top:number} | null=null
  const reset = () => { reading=null; jumpBack=null }
  const render = (target: HTMLElement) => {
    const list = ports.notes()
    const item = reading===null ? undefined : list.find(n=>n.id===reading)
    if(item) {
      const detail = el('article','','cc-notice-detail')
      const back = button('Back to notifications','cc-notice-detail-back cc-link')
      back.onclick=()=>{
        const prior=jumpBack
        reset();render(target)
        if(!prior)return
        target.scrollTop=prior.top
        const nextFocus=[...target.querySelectorAll<HTMLElement>('[data-note-key]')].find(e=>e.dataset.noteKey===prior.id)
        nextFocus?.focus({preventScroll:true})
      }
      const title=el('h3',item.title)
      title.tabIndex=-1
      detail.append(back,title,when(item.at),el('p',item.body))
      target.replaceChildren(detail)
      return
    }

    // Marking a note read publishes a change synchronously. Keep focus and scroll
    // when an incoming notification or "Mark all read" repaints the list.
    const focusKey=target.contains(document.activeElement) ?
      (document.activeElement as HTMLElement).dataset.noteKey : undefined
    const scroll=target.scrollTop
    const top=el('div','','cc-note-toolbar')
    const count=list.filter(n=>!n.read).length
    const status=el('p',count?count+' unread':'You’re all caught up','cc-note-count')
    status.setAttribute('role','status');top.append(status)
    if(count){
      const all=button('Mark all read','cc-link cc-note-all')
      all.dataset.noteKey='@mark-all'
      all.setAttribute('aria-disabled',String(!count))
      all.onclick=()=>{if(count)ports.mark()}
      top.append(all)
    }
    const rows=el('ol','','cc-list cc-note-list')
    for(const [i,n] of list.entries()) {
      const action=notificationAction(n)
      const li=el('li','',n.read?'read':'unread')
      const key=button('','cc-row')
      key.dataset.noteKey=n.id
      const title=el('strong',n.title)
      const date=when(n.at)
      const status=el('span','Unread','cc-note-state')
      status.hidden=n.read
      const body=el('span',n.body,'cc-note-body')
      const goCopy=(action?.label ?? (n.release||n.title.startsWith('New:')?'Read update':'Read notification'))
      const go=el('span',goCopy,'cc-note-sr')
      const arrow=el('span','›','cc-note-arrow'); arrow.setAttribute('aria-hidden','true')
      const info=el('span','','cc-note-meta');info.append(date,status)
      title.id='cc-note-title-'+i; go.id='cc-note-action-'+i;info.id='cc-note-meta-'+i;body.id='cc-note-copy-'+i
      key.setAttribute('aria-labelledby',title.id+' '+go.id)
      key.setAttribute('aria-describedby',info.id+' '+body.id)
      key.append(title,info,body,arrow,go)
      key.onclick=()=>{
        if(!ports.isCurrent(n)){reset();render(target);return}
        if(action) {
          if(!n.read)ports.mark(n.id)
          ports.follow(action)
        } else {
          jumpBack={id:n.id,top:target.scrollTop}
          reading=n.id
          if(!n.read)ports.mark(n.id)
          else render(target)
          target.scrollTop=0
          target.querySelector('h3')?.focus({preventScroll:true})
        }
      }
      li.append(key);rows.append(li)
    }
    if(!list.length) rows.append(el('li','Nothing yet.','empty'))
    target.replaceChildren(top,rows)
    target.scrollTop=scroll
    if(focusKey) [...target.querySelectorAll<HTMLElement>('[data-note-key]')].find(n=>n.dataset.noteKey===focusKey)?.focus({preventScroll:true})
  }
  return { render, reset, back(target:HTMLElement) {
    const key=target.querySelector<HTMLButtonElement>('.cc-notice-detail-back')
    if(!key)return false
    key.click();return true
  } }
}
