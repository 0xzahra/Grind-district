// Optional server-only integration with the existing sign-in methods.
// This file is not mounted by any API route. No production DB is configured here.
import {PrivyClient} from '@privy-io/server-auth'
import {readNearSession,nearUserId} from '../../api/_nearAuth.ts'
export async function verifyStageActor(headers:Record<string,string|undefined>,nearSession:unknown):Promise<string|null>{
 const bearer=headers.authorization
 // Reject ambiguous credentials instead of choosing one identity silently.
 if(nearSession!=null&&bearer)return null
 if(nearSession!=null){
  if(typeof nearSession!=='string')return null
  const account=readNearSession(nearSession)
  return account?nearUserId(account):null
 }
 if(!bearer||!/^Bearer\s+\S+$/i.test(bearer))return null
 const id=process.env.PRIVY_APP_ID??process.env.VITE_PRIVY_APP_ID,secret=process.env.PRIVY_APP_SECRET
 if(!id||!secret)return null
 try{return (await new PrivyClient(id,secret).verifyAuthToken(bearer.replace(/^Bearer\s+/i,''))).userId}
 catch{return null}
}
