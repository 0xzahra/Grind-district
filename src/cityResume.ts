// A reload of the tab that was already in the city should resume that same
// player. Fresh visits/new tabs and a different account must still show Entry.
export const CITY_RESUME_KEY = 'gd.cityResume.v1'
export function shouldResumeCity(o:{navigationType:string;marker:string|null;slot:string;explicitRoute:boolean;guestAllowed:boolean;signedIn:boolean}):boolean{
  return o.navigationType==='reload' && !!o.marker && o.marker===o.slot && !o.explicitRoute && (o.signedIn||o.guestAllowed)
}
