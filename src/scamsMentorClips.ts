// Preview-only paths: the four original decisions retain authored beat anchors [1,2,9,10].
// A montage can teach multiple beats at once; older direct chapter links still resolve to matching material.
type Part='scams'|'scams-approval'|'inbox-intro'
type Segment=Readonly<{file:string;label:string;start:number;end?:number;quizAt:number;previous:number;part:Part}>
const file=(name:string)=>'/demo/campus-scams-'+name+'.mp4'
const slots:readonly Segment[]=[
 {file:file('giveaway'),label:'Zahra checks an unsolicited offer independently',start:0,quizAt:1,previous:0,part:'scams'},
 {file:file('giveaway'),label:'Zahra spots impersonation and fake giveaways',start:.35,quizAt:1,previous:0,part:'scams'},
 {file:file('approval'),label:'Zahra reads and rejects an unexpected practice token allowance',start:0,quizAt:2,previous:0,part:'scams-approval'},
 {file:file('approval'),label:'Zahra reads what the allowance could spend',start:15.15,quizAt:3,previous:2,part:'scams'},
 {file:file('permission'),label:'Zahra separates disconnecting from revoking an allowance',start:0,quizAt:7,previous:3,part:'scams'},
 {file:file('permission'),label:'Zahra checks the network, spender and remaining limit',start:3.64,quizAt:7,previous:4,part:'scams'},
 {file:file('permission'),label:'Zahra reviews the network fee before a revocation',start:11.96,quizAt:7,previous:5,part:'scams'},
 {file:file('permission'),label:'Zahra independently opens a known approval view',start:16.96,quizAt:7,previous:6,part:'scams'},
 {file:file('rug'),label:'Zahra explains project and liquidity warnings',start:0,quizAt:9,previous:4,part:'scams'},
 {file:file('rug'),label:'Zahra looks at sell controls, token concentration and unfounded lock claims',start:5.54,quizAt:9,previous:8,part:'scams'},
 {file:file('pressure'),label:'Zahra identifies pressure rather than proof',start:0,end:8.36,quizAt:10,previous:8,part:'scams'},
 {file:file('pressure'),label:'Zahra verifies separately and keeps recovery information private',start:8.36,quizAt:13,previous:10,part:'scams'},
 {file:file('approval'),label:'Applied review: Zahra rejects permission for an unintended token',start:4.48,end:13.15,quizAt:12,previous:11,part:'scams'},
 {file:file('permission'),label:'Advanced review: Zahra checks whether a permission remains active',start:0,end:10.25,quizAt:13,previous:12,part:'scams'},
]
export const scamsMentorClip=(at:number):Segment|undefined=>slots[at]
const inbox:Segment={file:file('inbox'),label:'Zahra introduces the fictional practice inbox',start:0,quizAt:1,previous:0,part:'inbox-intro'}
// Only the initial chapter is replaced. Check order, grading, and all original non-intro chapter links remain unchanged.
export const scamsInboxIntro=(at:number):Segment|undefined=>at===0?inbox:undefined
