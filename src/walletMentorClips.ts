// Wallet Safety illustrated film; original chapters and quiz anchors remain independently addressable.
type Segment=Readonly<{file:string;label:string;start:number;end?:number;quizAt:number;previous:number;part:"wallet-safety"}>
const slots:readonly Segment[]=[
  {
    "file": "/demo/campus-wallet-safety-control.mp4",
    "label": "A wallet app changes, but the on-chain record stays",
    "start": 0,
    "end": 7.967,
    "quizAt": 0,
    "previous": 0,
    "part": "wallet-safety"
  },
  {
    "file": "/demo/campus-wallet-safety-control.mp4",
    "label": "Zahra separates the wallet from the ledger",
    "start": 7.967,
    "end": 12.431,
    "quizAt": 1,
    "previous": 0,
    "part": "wallet-safety"
  },
  {
    "file": "/demo/campus-wallet-safety-control.mp4",
    "label": "Zahra shows a sealed recovery backup",
    "start": 12.431,
    "end": 21.971,
    "quizAt": 2,
    "previous": 1,
    "part": "wallet-safety"
  },
  {
    "file": "/demo/campus-wallet-safety-control.mp4",
    "label": "Zahra stores the backup offline",
    "start": 21.971,
    "quizAt": 3,
    "previous": 2,
    "part": "wallet-safety"
  },
  {
    "file": "/demo/campus-wallet-safety-protect.mp4",
    "label": "Zahra rejects a request for a secret",
    "start": 0,
    "end": 9.745,
    "quizAt": 4,
    "previous": 3,
    "part": "wallet-safety"
  },
  {
    "file": "/demo/campus-wallet-safety-protect.mp4",
    "label": "Zahra separates a trial wallet from savings",
    "start": 9.745,
    "end": 18.71,
    "quizAt": 5,
    "previous": 4,
    "part": "wallet-safety"
  },
  {
    "file": "/demo/campus-wallet-safety-protect.mp4",
    "label": "Zahra finds a practice network mismatch",
    "start": 18.71,
    "quizAt": 6,
    "previous": 5,
    "part": "wallet-safety"
  },
  {
    "file": "/demo/campus-wallet-safety-verify.mp4",
    "label": "Zahra compares a receiving address, an action key, and a backup",
    "start": 0,
    "end": 9.724,
    "quizAt": 7,
    "previous": 6,
    "part": "wallet-safety"
  },
  {
    "file": "/demo/campus-wallet-safety-verify.mp4",
    "label": "Zahra checks which recovery steps apply",
    "start": 9.724,
    "quizAt": 8,
    "previous": 7,
    "part": "wallet-safety"
  }
]
export const walletMentorClip=(index:number):Segment|undefined=>slots[index]
