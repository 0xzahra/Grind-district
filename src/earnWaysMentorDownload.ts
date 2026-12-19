import type { MentorDownloadManifest } from './mentorLessonDownloads.ts'

// Signed against the original six chapters, choices and exact delivered media.
export const earnWaysMentorDownload = {
  "lessonId": "earnWays",
  "syllabusSha256": "c191390b65072fbed1e558a3b5dd1de72c3160afa31312864e345107c592efda",
  "clips": [
    {
      "id": "choose",
      "title": "Money skills and time",
      "fileName": "01 Money skills and time.mp4",
      "durationMs": 16500,
      "video": {
        "src": "/demo/campus-earn-ways-choose.mp4",
        "bytes": 1629021,
        "sha256": "7f3dea7983ae6c358710c76f39fd2f76490f27410885e10a9bc88632b889ac2f"
      },
      "captions": {
        "src": "/demo/campus-earn-ways-choose.en.vtt",
        "bytes": 312,
        "sha256": "7af4d5d425a41e20f6a31c4c3bb59b7d443490f5df4ddddc93cccf14603a3e1b"
      }
    },
    {
      "id": "first-task",
      "title": "Make a sample that helps",
      "fileName": "02 Make a sample that helps.mp4",
      "durationMs": 34000,
      "video": {
        "src": "/demo/campus-earn-ways-first-task.mp4",
        "bytes": 3728683,
        "sha256": "f1e7303e980aa948894a280db71aa37ad26b0dd07108b2b57878fcf045eaf6f8"
      },
      "captions": {
        "src": "/demo/campus-earn-ways-first-task.en.vtt",
        "bytes": 810,
        "sha256": "2677204cafd1e82601d5ee18e3950a2cdb86a9f3f402ace449a6e0c2151b11f0"
      }
    }
  ],
  "sections": [
    {
      "clipId": "choose",
      "title": "Three starting points",
      "startMs": 0,
      "endMs": 8000,
      "beats": [
        0
      ],
      "after": [],
      "diagram": [
        "Closed savings envelope",
        "Capital can be lost",
        "A work sample need not cost money"
      ],
      "note": "There are ways to start without spending anything. The envelope never opens, and there is no quote or transaction."
    },
    {
      "clipId": "choose",
      "title": "Skills and contribution",
      "startMs": 8000,
      "endMs": 16500,
      "beats": [
        1
      ],
      "after": [
        0,
        1,
        2
      ],
      "diagram": [
        "Skill: rewrite a confusing answer",
        "Time: give one practice report",
        "Practice points are not payment"
      ],
      "note": "The three decisions belong here in their authored order. A useful sample is not a job offer, and a practice score is not a payout."
    },
    {
      "clipId": "first-task",
      "title": "Make a small prototype",
      "startMs": 0,
      "endMs": 5800,
      "beats": [
        2
      ],
      "after": [],
      "diagram": [
        "A club timetable is hard to find",
        "Make a paper or phone mockup",
        "See whether someone can use it"
      ],
      "note": "A prototype that helps a classmate can be simple. The lesson does not require investment."
    },
    {
      "clipId": "first-task",
      "title": "Pick one first task",
      "startMs": 5800,
      "endMs": 12000,
      "beats": [
        3
      ],
      "after": [],
      "diagram": [
        "Pick one narrow problem",
        "Change one answer",
        "Give it to a practice reviewer"
      ],
      "note": "Choose a task that is manageable with the time and skill you already have. The Earning Map remains available through the game."
    },
    {
      "clipId": "first-task",
      "title": "Build a before-and-after sample",
      "startMs": 12000,
      "endMs": 23000,
      "beats": [
        4
      ],
      "after": [],
      "diagram": [
        "Before: Check the session online",
        "After: Club timetable → Saturday → Room",
        "Ask the reviewer to find the room"
      ],
      "note": "Use a fictional sample or material you have permission to share. The video sends no message and shows no private records."
    },
    {
      "clipId": "first-task",
      "title": "Review a quiet reply log",
      "startMs": 23000,
      "endMs": 34000,
      "beats": [
        5
      ],
      "after": [],
      "diagram": [
        "Track time and replies",
        "If quiet, change one thing",
        "Never pay for an interview"
      ],
      "note": "The practice log assumes no replies. Five entries are an example, not a success threshold or promise of earnings."
    }
  ]
} as const satisfies MentorDownloadManifest
