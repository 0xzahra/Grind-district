// Fail closed: this adapter is only for the dedicated isolated preview branch.
export type StageConfig={url:string;key:string;players:Set<string>;allowed:Record<'buy'|'bundle'|'course'|'event',Set<string>>}
const strings=(s:string|undefined):Set<string>|null=>{
 try{const a=JSON.parse(s??'null');return Array.isArray(a)&&a.length>0&&a.every(x=>typeof x==='string'&&x.length>0&&x.length<=160)?new Set(a):null}catch{return null}
}
export function stageConfig(env:Record<string,string|undefined>):StageConfig|null{
 if(env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='studio-resale-staging'||env.RESALE_STAGE_MODE!=='isolated')return null
 const url=env.RESALE_STAGE_SUPABASE_URL,key=env.RESALE_STAGE_SUPABASE_SERVICE_ROLE_KEY,production=env.SUPABASE_URL,ref=env.RESALE_STAGE_PROJECT_REF
 if(!url||!key||!production||!ref||!/^[a-z0-9]{20}$/.test(ref))return null
 try{
  const stage=new URL(url),prod=new URL(production)
  if(stage.protocol!=='https:'||stage.hostname!==ref+'.supabase.co'||stage.pathname!=='/'||stage.search||stage.hash||stage.username||stage.password||stage.origin===prod.origin)return null
 }catch{return null}
 const players=strings(env.RESALE_STAGE_TEST_PLAYERS),buy=strings(env.RESALE_STAGE_ALLOWED_BUYS),bundle=strings(env.RESALE_STAGE_ALLOWED_BUNDLES),course=strings(env.RESALE_STAGE_ALLOWED_COURSES),event=strings(env.RESALE_STAGE_ALLOWED_EVENTS)
 if(!players||!buy||!bundle||!course||!event)return null
 return {url,key,players,allowed:{buy,bundle,course,event}}
}
