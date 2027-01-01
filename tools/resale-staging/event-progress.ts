// Pure staging projection. Baseline and its already-accounted IDs MUST be
// independently verified server migration data, never a browser save.
// Rank is derived from XP by the existing game ladder; reputation is separate.
import {rankFor} from '../../src/logic.ts'
export type EventProgress = {player:string;revision:number;events:readonly {id:string;xp:number;reputation:number}[]}
export type VerifiedBaseline = {player:string;xp:number;reputation:number;accountedEventIds:readonly string[]}
const natural=(n:unknown):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0
export function projectEventProgress(player:string,minimumRevision:number,base:VerifiedBaseline,verified:EventProgress) {
 if(!player||base.player!==player||verified.player!==player||!natural(minimumRevision)||
  !natural(verified.revision)||verified.revision<minimumRevision||!natural(base.xp)||!natural(base.reputation)||
  !Array.isArray(base.accountedEventIds)||!Array.isArray(verified.events))throw Error('invalid progress authority')
 const accounted=new Set<string>()
 for(const id of base.accountedEventIds){if(typeof id!=='string'||!id||accounted.has(id))throw Error('invalid baseline IDs');accounted.add(id)}
 const seen=new Set<string>()
 let xp=base.xp,reputation=base.reputation
 for(const e of verified.events){
  if(!e||typeof e.id!=='string'||!/^20\d{2}-\d{2}-\d{2}-(AMA|Spaces talk|Demo day|Panel|Workshop)$/.test(e.id)||
   seen.has(e.id)||!natural(e.xp)||!natural(e.reputation)||e.xp===0||e.reputation===0)throw Error('invalid event receipt')
  seen.add(e.id)
  if(!accounted.has(e.id)){xp+=e.xp;reputation+=e.reputation}
 }
 if(!natural(xp)||!natural(reputation)||reputation>1_000_000)throw Error('progress overflow')
 return {player,revision:verified.revision,xp,reputation,rank:rankFor(xp).id}
}
