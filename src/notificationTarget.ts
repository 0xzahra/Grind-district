/** Resolve only known same-origin game routes. No arbitrary navigation or actions from notification data. */
export function notificationTarget(url:string,current:string):string|null {
  try {
    const base=new URL(current),landing=new URL(url,base)
    if (landing.origin!==base.origin||landing.pathname!=='/') return null
    const alert=landing.searchParams.get('alert')
    if(alert==='balance')return 'balance'
    if(alert==='party')return 'invite:phone'
    const dm=landing.searchParams.get('dm')
    return dm&&/^[a-z0-9_]{3,20}$/.test(dm)?`dm:${dm}`:null
  }catch{return null}
}
