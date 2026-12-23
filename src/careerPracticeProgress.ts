// Pure daily progression; only the caller can award the existing in-game practice credit.
export function dailyCareerAdvance(current:number,last:string|undefined,today:string,passed:boolean){
  if(!passed||last===today||!/^\d{4}-\d{2}-\d{2}$/.test(today))return null
  return {count:Math.max(0,Number.isFinite(current)?Math.trunc(current):0)+1,day:today}
}
