import type { MentorDownloadManifest } from './mentorLessonDownloads.ts'

export const walletMentorDownload = {
  "lessonId": "wallets",
  "syllabusSha256": "7b799260f00048230cee9965c36de030606b583c193c93d8b92116df7daec089",
  "clips": [
    {
      "id": "control",
      "title": "Wallet controls and backup",
      "fileName": "01 Wallet controls and backup.mp4",
      "durationMs": 29150,
      "video": {
        "src": "/demo/campus-wallet-safety-control.mp4",
        "bytes": 1427841,
        "sha256": "8b29660987c6b94e6bfa748f5a27cd90c91e12b3fc8aed50b8e9a722637da249"
      },
      "captions": {
        "src": "/demo/campus-wallet-safety-control.en.vtt",
        "bytes": 745,
        "sha256": "1e1229a5e417a2ec59959854b54c3d4084a0af2c98f240ea0d66c121077bf223"
      }
    },
    {
      "id": "protect",
      "title": "Separate wallets and check the recipient",
      "fileName": "02 Separate wallets and check the recipient.mp4",
      "durationMs": 24500,
      "video": {
        "src": "/demo/campus-wallet-safety-protect.mp4",
        "bytes": 1456631,
        "sha256": "40bc75b90be5ac8b65f9c8586081382e07dc2b30d5de93e014806623a9e4c00d"
      },
      "captions": {
        "src": "/demo/campus-wallet-safety-protect.en.vtt",
        "bytes": 674,
        "sha256": "71317d05a5444c9639696aa30391187d023746e3d33c60c428ee5af835c7e517"
      }
    },
    {
      "id": "verify",
      "title": "Receive and recover",
      "fileName": "03 Receive and recover.mp4",
      "durationMs": 19950,
      "video": {
        "src": "/demo/campus-wallet-safety-verify.mp4",
        "bytes": 1437177,
        "sha256": "b99fc39a9744c9faff1597c63a5738c2c7a7d73d2d2d7da059795e464ea30869"
      },
      "captions": {
        "src": "/demo/campus-wallet-safety-verify.en.vtt",
        "bytes": 573,
        "sha256": "9955989c6172d0c57365ad78347ceb71c75f536ef00c303bcfe55f7b35f2fe4b"
      }
    }
  ],
  "sections": [
    {
      "clipId": "control",
      "title": "What the wallet controls",
      "startMs": 0,
      "endMs": 12431,
      "beats": [
        0,
        1
      ],
      "after": [],
      "diagram": [
        "Phone or wallet app",
        "Private keys authorise actions",
        "The record stays on-chain"
      ],
      "note": "Keys show authority to act, not legal ownership."
    },
    {
      "clipId": "control",
      "title": "Make a private backup",
      "startMs": 12431,
      "endMs": 29150,
      "beats": [
        2,
        3
      ],
      "after": [
        1
      ],
      "diagram": [
        "Recovery method",
        "Sealed offline copy",
        "Keep it away from chats or uploads"
      ],
      "note": "Many phrase-based wallets use 12 or 24 words. Some use different recovery methods. No secret is shown."
    },
    {
      "clipId": "protect",
      "title": "Refuse a request for recovery words",
      "startMs": 0,
      "endMs": 9745,
      "beats": [
        4
      ],
      "after": [
        0
      ],
      "diagram": [
        "Unsolicited request",
        "Stop",
        "Use a separately verified help channel"
      ],
      "note": "Support does not need recovery words."
    },
    {
      "clipId": "protect",
      "title": "Keep the trial wallet separate",
      "startMs": 9745,
      "endMs": 18710,
      "beats": [
        5
      ],
      "after": [
        2
      ],
      "diagram": [
        "Experiment with a separate wallet",
        "Small practice balance",
        "Keep savings separate"
      ],
      "note": "Do not connect an entire savings wallet to try a new app."
    },
    {
      "clipId": "protect",
      "title": "Check address and network",
      "startMs": 18710,
      "endMs": 24500,
      "beats": [
        6
      ],
      "after": [
        3
      ],
      "diagram": [
        "Compare full recipient",
        "Compare the network",
        "Stop on a mismatch"
      ],
      "note": "These identifiers are intentionally fictional. Nothing went on-chain."
    },
    {
      "clipId": "verify",
      "title": "Know which information does what",
      "startMs": 0,
      "endMs": 19950,
      "beats": [
        7,
        8
      ],
      "after": [],
      "diagram": [
        "Address receives",
        "A key authorises",
        "Recovery may restore access"
      ],
      "note": "Before relying on a backup, use the instructions for your actual wallet."
    }
  ]
} as const satisfies MentorDownloadManifest
