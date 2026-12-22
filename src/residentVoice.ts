// The actual started voice owns the visual mouth, never the estimated caption timer.
export type ResidentVoiceEvent={who:string;on:boolean;mouth?:()=>number|null}
export function applyResidentVoice(root:{userData:Record<string,any>},d:ResidentVoiceEvent){
  root.userData.speechActive=d.on
  root.userData.speechExpected=d.on
  root.userData.speechMouth=d.on?d.mouth:undefined
  if(!d.on)root.userData.talkUntil=0
}
