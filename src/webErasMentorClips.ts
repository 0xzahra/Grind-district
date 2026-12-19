// Preview-only English mentor edition addresses the existing five clips and original quiz anchors [2, 1, 2].
type Segment = Readonly<{ file:string; label:string; start:number; end?:number; quizAt:number; previous:number; part:'web-eras' }>
const own='/demo/campus-web-eras-own.mp4'
const read:Segment={file:'/demo/campus-web-eras-read.mp4',label:'Zahra reads an archived school notice on the early web',start:0,quizAt:0,previous:0,part:'web-eras'}
const participate:Segment={file:'/demo/campus-web-eras-participate.mp4',label:'Zahra posts a reply to the student society forum',start:0,quizAt:1,previous:0,part:'web-eras'}
export const webErasVoteQuizAt = 13.125
export const webErasPortabilityAt = 20.60
const vote:Segment={file:own,label:'Zahra uses a practice wallet pass to sign a club vote',start:0,end:webErasVoteQuizAt,quizAt:2,previous:1,part:'web-eras'}
const together:Segment={file:own,label:'Zahra shows reading, replying, and voting in one app',start:webErasVoteQuizAt,end:webErasPortabilityAt,quizAt:3,previous:2,part:'web-eras'}
const portability:Segment={file:own,label:'Zahra checks what stays accessible when the forum closes',start:webErasPortabilityAt,quizAt:4,previous:3,part:'web-eras'}
const byChapter = [read,participate,vote,together,portability] as const
export const webErasMentorClip = (at:number):Segment|undefined => byChapter[at]
