type Segment=Readonly<{file:string;label:string;start:number;end?:number;quizAt:number;previous:number;part:"web2-skill"}>
const slots:readonly Segment[]=[
  {
    "file": "/demo/campus-web2-skill-notice.mp4",
    "label": "The missing room",
    "start": 0.0,
    "quizAt": 0,
    "previous": 0,
    "part": "web2-skill",
    "end": 8.083
  },
  {
    "file": "/demo/campus-web2-skill-notice.mp4",
    "label": "From support to community",
    "start": 8.083,
    "quizAt": 1,
    "previous": 0,
    "part": "web2-skill"
  },
  {
    "file": "/demo/campus-web2-skill-samples.mp4",
    "label": "From screen to product",
    "start": 0.0,
    "quizAt": 2,
    "previous": 1,
    "part": "web2-skill",
    "end": 7.75
  },
  {
    "file": "/demo/campus-web2-skill-samples.mp4",
    "label": "Find the right audience",
    "start": 7.75,
    "quizAt": 3,
    "previous": 2,
    "part": "web2-skill",
    "end": 10.833
  },
  {
    "file": "/demo/campus-web2-skill-samples.mp4",
    "label": "Show the work",
    "start": 10.833,
    "quizAt": 4,
    "previous": 3,
    "part": "web2-skill"
  },
  {
    "file": "/demo/campus-web2-skill-brief.mp4",
    "label": "Start with what you study",
    "start": 0.0,
    "quizAt": 5,
    "previous": 4,
    "part": "web2-skill",
    "end": 11.458
  },
  {
    "file": "/demo/campus-web2-skill-brief.mp4",
    "label": "Agree on the evidence",
    "start": 11.458,
    "quizAt": 6,
    "previous": 5,
    "part": "web2-skill",
    "end": 22.667
  },
  {
    "file": "/demo/campus-web2-skill-brief.mp4",
    "label": "The Friday brief",
    "start": 22.667,
    "quizAt": 7,
    "previous": 6,
    "part": "web2-skill"
  }
]
export const web2SkillMentorClip=(index:number):Segment|undefined=>slots[index]
