import type { MentorDownloadManifest } from './mentorLessonDownloads.ts'

// Pinned from the completed, captioned native preview assets.
export const scamsMentorDownload = {
  "lessonId": "scams",
  "syllabusSha256": "d67e25b2505b6fe29724f89b2f45122de106aebe3ed6b5c7735202f0adb648c0",
  "clips": [
    {
      "id": "giveaway",
      "title": "Verify an unsolicited offer",
      "fileName": "01 Verify an unsolicited offer.mp4",
      "durationMs": 17000,
      "video": {
        "src": "/demo/campus-scams-giveaway.mp4",
        "bytes": 1505756,
        "sha256": "5a26b273351a9780925cf796aabb03f48bbe03e813f9b9e7680e5d59b192d730"
      },
      "captions": {
        "src": "/demo/campus-scams-giveaway.en.vtt",
        "bytes": 489,
        "sha256": "a78c2fedcb896a326e9fadc0762ab098eacd477c0482c979dd5b40a4aea9f225"
      }
    },
    {
      "id": "approval",
      "title": "Read a token allowance",
      "fileName": "02 Read a token allowance.mp4",
      "durationMs": 23000,
      "video": {
        "src": "/demo/campus-scams-approval.mp4",
        "bytes": 2368117,
        "sha256": "c7e7e5729833f6c7b7a0e77a6dba1da881007d03cc04585e15a22bfd712a17b1"
      },
      "captions": {
        "src": "/demo/campus-scams-approval.en.vtt",
        "bytes": 523,
        "sha256": "66cf929fb313e96117592bb782e3f04ce57b8879c96417e33f49a5ff35495e24"
      }
    },
    {
      "id": "permission",
      "title": "Disconnecting is not revoking",
      "fileName": "03 Disconnecting is not revoking.mp4",
      "durationMs": 23000,
      "video": {
        "src": "/demo/campus-scams-permission.mp4",
        "bytes": 2071888,
        "sha256": "c5c865de4f57dffbeffb6f3f48c7d0b3496dec0c1ffd0315c0a4ceffe54971a6"
      },
      "captions": {
        "src": "/demo/campus-scams-permission.en.vtt",
        "bytes": 477,
        "sha256": "6fe7737519eb43f6e2cb3cc81cca0a06fe8bde7ec447c7bf3ffd9686fcaf4edb"
      }
    },
    {
      "id": "rug",
      "title": "Read the risk evidence",
      "fileName": "04 Read the risk evidence.mp4",
      "durationMs": 22500,
      "video": {
        "src": "/demo/campus-scams-rug.mp4",
        "bytes": 2159132,
        "sha256": "da9635ec81ac3960b67bd2eff18654eb12167fd7630b6a6df7f1cc7f5b411316"
      },
      "captions": {
        "src": "/demo/campus-scams-rug.en.vtt",
        "bytes": 522,
        "sha256": "b332bac446011b510961a85ce443c1b61a51d8db52984dd3deaa340399f4e9ed"
      }
    },
    {
      "id": "pressure",
      "title": "Pressure is not proof",
      "fileName": "05 Pressure is not proof.mp4",
      "durationMs": 15000,
      "video": {
        "src": "/demo/campus-scams-pressure.mp4",
        "bytes": 1550717,
        "sha256": "73459afe34851da0c952b4ac1c48dceedc80380e85c5380f42ea02f7235b9833"
      },
      "captions": {
        "src": "/demo/campus-scams-pressure.en.vtt",
        "bytes": 326,
        "sha256": "f30ab1cf6c2d1220222900b94c65dd9888b255aa9c646a0289e79f91f6e03525"
      }
    }
  ],
  "sections": [
    {
      "clipId": "giveaway",
      "title": "Separate a familiar name from proof",
      "beats": [
        0,
        1
      ],
      "after": [
        0
      ],
      "diagram": [
        "Unverified notice",
        "Open a known channel yourself",
        "Do not pay to test an offer"
      ],
      "note": "A familiar name or avatar cannot verify a request. Do not use contact details from an unexpected message.",
      "startMs": 0,
      "endMs": 17000
    },
    {
      "clipId": "approval",
      "title": "Read the allowance before signing",
      "beats": [
        2,
        3
      ],
      "after": [
        1
      ],
      "diagram": [
        "Token in the permission",
        "Who is allowed to spend",
        "Amount or limit"
      ],
      "note": "A spending permission is not the same as viewing a wallet. Reject unexpected access; the example sends nothing.",
      "startMs": 0,
      "endMs": 23000
    },
    {
      "clipId": "permission",
      "title": "Review what stayed active",
      "beats": [
        4,
        5,
        6,
        7
      ],
      "after": [],
      "diagram": [
        "Disconnected site",
        "Existing token allowance",
        "Separate revocation"
      ],
      "note": "Disconnecting does not necessarily revoke a token allowance. A confirmed on-chain revocation may cost a variable network fee and cannot refund assets already moved.",
      "startMs": 0,
      "endMs": 23000
    },
    {
      "clipId": "rug",
      "title": "Read the evidence, not the badge",
      "beats": [
        8,
        9
      ],
      "after": [
        2
      ],
      "diagram": [
        "Who can make or restrict the token",
        "Whether a few wallets control supply",
        "Whether liquidity claims can be verified"
      ],
      "note": "These are warning signs, not proof. A lock badge, an anonymous team, or a single holder statistic cannot establish safety or fraud.",
      "startMs": 0,
      "endMs": 22500
    },
    {
      "clipId": "pressure",
      "title": "Pause before the deadline",
      "beats": [
        10
      ],
      "after": [
        3
      ],
      "diagram": [
        "Urgent language",
        "Promise of returns",
        "Separately verified evidence"
      ],
      "note": "An artificial deadline and guaranteed profit are warning signs. Pressure does not verify a request.",
      "startMs": 0,
      "endMs": 8360
    },
    {
      "clipId": "pressure",
      "title": "Choose what to do next",
      "beats": [
        11,
        12,
        13
      ],
      "after": [],
      "diagram": [
        "Use a known channel",
        "Reject unexpected permission",
        "Review or leave if uncertain"
      ],
      "note": "This is practice only. Nothing connects to a real wallet or moves real funds. Do not use an unexpected message to reach support.",
      "startMs": 8360,
      "endMs": 15000
    }
  ]
} as const satisfies MentorDownloadManifest
