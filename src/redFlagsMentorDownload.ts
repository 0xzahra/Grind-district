import type { MentorDownloadManifest } from './mentorLessonDownloads.ts'

// Pinned from individually checked native video and caption assets.
export const redFlagsMentorDownload = {
  "lessonId": "redFlags",
  "syllabusSha256": "c167af0feb892e1e6dc628de4f4a86ac19d5091ae6e2e6569b879af11b229e12",
  "clips": [
    {
      "id": "pause",
      "title": "Pause at the warning signs",
      "fileName": "01 Pause at the warning signs.mp4",
      "durationMs": 10875,
      "video": {
        "src": "/demo/campus-red-flags-pause.mp4",
        "bytes": 900632,
        "sha256": "048a86a1f0be20443bc2da5d53492cd09b952cf59f09d9de25fd09390f4ae16c"
      },
      "captions": {
        "src": "/demo/campus-red-flags-pause.en.vtt",
        "bytes": 286,
        "sha256": "007b1880797394d31819567034a298de1d6cdd279580d2791d39927047b61b0b"
      }
    },
    {
      "id": "dismiss",
      "title": "Leave the notice unopened",
      "fileName": "02 Leave the notice unopened.mp4",
      "durationMs": 11250,
      "video": {
        "src": "/demo/campus-red-flags-dismiss.mp4",
        "bytes": 941926,
        "sha256": "ea5f9af001c4494922aaede421b8dcd7f74941aa553223241d77a84d32551184"
      },
      "captions": {
        "src": "/demo/campus-red-flags-dismiss.en.vtt",
        "bytes": 316,
        "sha256": "fede7f86005eef395e7cef5099e27d9c529504bcc0111656d55276f33d44d76f"
      }
    },
    {
      "id": "verify",
      "title": "Verify on a trusted channel",
      "fileName": "03 Verify on a trusted channel.mp4",
      "durationMs": 27750,
      "video": {
        "src": "/demo/campus-red-flags-verify.mp4",
        "bytes": 2581387,
        "sha256": "a0cec72cb2a232f5f81ac78dbd5a31ebb86693626a561e69ff077b0e101417be"
      },
      "captions": {
        "src": "/demo/campus-red-flags-verify.en.vtt",
        "bytes": 711,
        "sha256": "9155deb021c512daf242863ab1adae7cadb90937ee59b118e66baf977e5f71e3"
      }
    }
  ],
  "sections": [
    {
      "clipId": "pause",
      "title": "Notice the warning signs",
      "startMs": 0,
      "endMs": 10875,
      "beats": [
        0
      ],
      "after": [
        0
      ],
      "diagram": [
        "Pressure or promises",
        "Pause and examine the request",
        "Keep recovery words private"
      ],
      "note": "A name in the message does not verify the sender. Keep recovery words to yourself; support does not need them."
    },
    {
      "clipId": "dismiss",
      "title": "Leave the notice unopened",
      "startMs": 0,
      "endMs": 11250,
      "beats": [
        1
      ],
      "after": [
        1
      ],
      "diagram": [
        "Recognise the pressure",
        "Leave the unfamiliar notice unopened",
        "Do not share or approve anything"
      ],
      "note": "These are fictional, non-interactive examples. A fee alone is not proof of a scam. Take special care when urgency or unrealistic promises are combined with a request for money, personal information, or approval."
    },
    {
      "clipId": "verify",
      "title": "Check independently",
      "startMs": 0,
      "endMs": 8000,
      "beats": [
        2
      ],
      "after": [
        2
      ],
      "diagram": [
        "Leave the message",
        "Open a source you already trust",
        "Check with the listed office"
      ],
      "note": "Find the official source separately. Do not reuse the message’s link or the contact it gives you."
    },
    {
      "clipId": "verify",
      "title": "Do not rely on a familiar voice",
      "startMs": 8000,
      "endMs": 17000,
      "beats": [
        3
      ],
      "after": [],
      "diagram": [
        "Notice the request",
        "Use a previously verified contact",
        "Check before acting"
      ],
      "note": "A familiar voice is not proof of identity. This example does not play or reproduce the sender’s audio."
    },
    {
      "clipId": "verify",
      "title": "Agree on a second channel",
      "startMs": 17000,
      "endMs": 27750,
      "beats": [
        4
      ],
      "after": [],
      "diagram": [
        "Use another trusted channel",
        "Confirm through the office",
        "Warn the group without sharing private details"
      ],
      "note": "Keep the warning useful: share where learners can verify independently, not the original message, personal information, or untrusted links."
    }
  ]
} as const satisfies MentorDownloadManifest
