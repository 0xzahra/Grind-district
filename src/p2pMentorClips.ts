// The preview edition keeps all 10 authored chapters and original checks [7, 6, 7].
type Segment = Readonly<{ file:string; label:string; start:number; end?:number; quizAt:number; previous:number; part:'p2p-safety' }>
const basics='/demo/campus-p2p-basics.mp4', protections='/demo/campus-p2p-protections.mp4', verify='/demo/campus-p2p-verify.mp4'
export const p2pEscrowQuizAt=29
export const p2pPayerChapterAt=8.95
const slots:readonly Segment[]=[
 {file:basics,label:'Zahra introduces everyday money and account balances',start:0,end:10.75,quizAt:0,previous:0,part:'p2p-safety'},
 {file:basics,label:'Zahra compares the two sides of a peer-to-peer trade',start:10.75,end:16.60,quizAt:1,previous:0,part:'p2p-safety'},
 {file:basics,label:'Zahra shows demo assets stay in escrow until payment is verified',start:16.60,end:28.65,quizAt:2,previous:1,part:'p2p-safety'},
 {file:basics,label:'Zahra explains the role of everyday money in this practice case',start:28.65,quizAt:3,previous:2,part:'p2p-safety'},
 {file:protections,label:'Zahra distinguishes a negotiated OTC agreement from a public order book',start:0,end:12.5,quizAt:4,previous:3,part:'p2p-safety'},
 {file:protections,label:'Zahra compares two typical fictional transaction arrangements',start:12.5,end:20,quizAt:5,previous:4,part:'p2p-safety'},
 {file:protections,label:'Zahra keeps the fictional order and dispute record in the platform',start:20,end:p2pEscrowQuizAt,quizAt:6,previous:5,part:'p2p-safety'},
 {file:protections,label:'Zahra spots an attachment without verified payment and a mismatched payer',start:p2pEscrowQuizAt,quizAt:7,previous:6,part:'p2p-safety'},
 {file:verify,label:'Zahra checks her own fictional bank record and keeps demo assets held',start:0,end:p2pPayerChapterAt,quizAt:8,previous:7,part:'p2p-safety'},
 {file:verify,label:'Zahra takes a mismatched payer to the order help process without releasing or refunding',start:p2pPayerChapterAt,quizAt:9,previous:8,part:'p2p-safety'},
]
export const p2pMentorClip=(at:number):Segment|undefined=>slots[at]
