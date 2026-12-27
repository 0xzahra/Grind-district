import assert from 'node:assert/strict'
import {shouldResumeCity} from '../src/cityResume.ts'
const base={navigationType:'reload',marker:'guest-a',slot:'guest-a',explicitRoute:false,guestAllowed:true,signedIn:false}
assert(shouldResumeCity(base))
for(const patch of [{navigationType:'navigate'},{navigationType:'back_forward'},{marker:null},{slot:'guest-b'},{explicitRoute:true},{guestAllowed:false}])assert(!shouldResumeCity({...base,...patch}))
assert(shouldResumeCity({...base,marker:'account-a',slot:'account-a',signedIn:true,guestAllowed:false}))
console.log('City resume: only explicit same-tab reload of the same player after a successful city reveal; fresh visits and account switch remain Entry.')
