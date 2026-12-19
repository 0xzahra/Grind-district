// Native mentor preview with all six original chapters. The three existing
// decisions share authored anchor 1, before any material in the second master.
type Segment = Readonly<{file:string;label:string;start:number;end?:number;quizAt:number;previous:number;part:'career-first-task'}>
const choose='/demo/campus-earn-ways-choose.mp4'
const first='/demo/campus-earn-ways-first-task.mp4'
const sections:readonly Segment[]=[
 {file:choose,label:'Zahra separates money at risk from work and contribution',start:0,end:8,quizAt:0,previous:0,part:'career-first-task'},
 {file:choose,label:'Zahra compares a work sample with a practice feedback task',start:8,quizAt:1,previous:0,part:'career-first-task'},
 {file:first,label:'Zahra shows a simple timetable prototype',start:0,end:5.8,quizAt:2,previous:1,part:'career-first-task'},
 {file:first,label:'Zahra chooses a single task to start with',start:5.8,end:12,quizAt:3,previous:2,part:'career-first-task'},
 {file:first,label:'Zahra tests a rewritten answer against the original',start:12,end:23,quizAt:4,previous:3,part:'career-first-task'},
 {file:first,label:'Zahra checks a practice outreach log without assuming replies',start:23,quizAt:5,previous:4,part:'career-first-task'},
]
export const earnWaysMentorClip=(index:number):Segment|undefined=>sections[index]
