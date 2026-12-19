// Preview-only English edition. Keep the original anchors at beats 0, 1, and 2.
type Segment = Readonly<{ file:string; label:string; start:number; end?:number; quizAt:number; previous:number; part:'red-flags' }>
const verify='/demo/campus-red-flags-verify.mp4'
export const redFlagsDecisionAt=8
export const redFlagsSecondChannelAt=17
const clips:readonly Segment[]=[
 {file:'/demo/campus-red-flags-pause.mp4',label:'Zahra pauses to spot three warning signs',start:0,quizAt:0,previous:0,part:'red-flags'},
 {file:'/demo/campus-red-flags-dismiss.mp4',label:'Zahra dismisses an unverified notice without opening it',start:0,quizAt:1,previous:0,part:'red-flags'},
 {file:verify,label:'Zahra checks a trusted campus directory',start:0,end:redFlagsDecisionAt,quizAt:2,previous:1,part:'red-flags'},
 {file:verify,label:'Zahra checks a familiar voice through a known contact',start:redFlagsDecisionAt,end:redFlagsSecondChannelAt,quizAt:3,previous:2,part:'red-flags'},
 {file:verify,label:'Zahra switches channel and warns the class without sharing private details',start:redFlagsSecondChannelAt,quizAt:4,previous:3,part:'red-flags'},
]
export const redFlagsMentorClip=(at:number):Segment|undefined=>clips[at]
