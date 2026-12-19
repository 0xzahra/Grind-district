import type { MentorDownloadManifest } from './mentorLessonDownloads.ts'

// Pinned from individually checked native video and caption assets.
export const p2pMentorDownload = {
  "lessonId": "p2pSharks",
  "syllabusSha256": "bb5696ad0dafeac6e5e57c3a9fd87bdfe3f9d1205a3a8be910eaf07c069c992b",
  "clips": [
    {
      "id": "basics",
      "title": "Everyday money and escrow",
      "fileName": "01 Everyday money and escrow.mp4",
      "durationMs": 35500,
      "video": {
        "src": "/demo/campus-p2p-basics.mp4",
        "bytes": 2555853,
        "sha256": "ef49cd43f2fb43b7d0b006ac87b6bea6d43cbed983a6b115741f5dff779d8881"
      },
      "captions": {
        "src": "/demo/campus-p2p-basics.en.vtt",
        "bytes": 823,
        "sha256": "5fb74d78896fb994f6c24772b12aecd3cacad964b58b8f6793a937f85488d6bb"
      }
    },
    {
      "id": "protections",
      "title": "OTC and order protections",
      "fileName": "02 OTC and order protections.mp4",
      "durationMs": 37625,
      "video": {
        "src": "/demo/campus-p2p-protections.mp4",
        "bytes": 2706678,
        "sha256": "0813d983f3507b895de134d95e650c84ef519a60649913e2609cbea9acfcff09"
      },
      "captions": {
        "src": "/demo/campus-p2p-protections.en.vtt",
        "bytes": 734,
        "sha256": "df42570ac5e27aaa6eaddbde0bb3f03ae28297830352559df5fb5270a5140a43"
      }
    },
    {
      "id": "verify",
      "title": "Verify before you release",
      "fileName": "03 Verify before you release.mp4",
      "durationMs": 19000,
      "video": {
        "src": "/demo/campus-p2p-verify.mp4",
        "bytes": 1838072,
        "sha256": "3a000cc51788be4132c8e9e1a0678df0cedfe310b80a99be18e72f73c00cd4eb"
      },
      "captions": {
        "src": "/demo/campus-p2p-verify.en.vtt",
        "bytes": 493,
        "sha256": "a9c5bade701bd0df3c9414e63d6d3ad5c89382c92ce716dc68b2d25a096800da"
      }
    }
  ],
  "sections": [
    {
      "clipId": "basics",
      "title": "Everyday money",
      "startMs": 0,
      "endMs": 10750,
      "beats": [
        0
      ],
      "after": [],
      "diagram": [
        "Cash or account balance",
        "Fiat is the unit of everyday money",
        "Keep the bank record separate"
      ],
      "note": "Cash and bank balances are simple examples. This lesson uses a fictional naira bank balance and never touches live money."
    },
    {
      "clipId": "basics",
      "title": "Two people and a trade",
      "startMs": 10750,
      "endMs": 16600,
      "beats": [
        1
      ],
      "after": [],
      "diagram": [
        "One buyer",
        "One seller",
        "A direct transaction between the two"
      ],
      "note": "Peer to peer describes the counterparties; the practice platform provides an order record."
    },
    {
      "clipId": "basics",
      "title": "See what escrow holds",
      "startMs": 16600,
      "endMs": 28650,
      "beats": [
        2
      ],
      "after": [],
      "diagram": [
        "The platform holds the demo asset",
        "Check the payment independently",
        "Do not release if unverified"
      ],
      "note": "Escrow holds the asset under the platform’s rules. It does not prove the buyer’s separate payment arrived."
    },
    {
      "clipId": "basics",
      "title": "What is being exchanged?",
      "startMs": 28650,
      "endMs": 35500,
      "beats": [
        3
      ],
      "after": [],
      "diagram": [
        "In this case: a demo asset",
        "Other side: everyday money",
        "Some pairs use two assets"
      ],
      "note": "The examples are educational only. No actual transaction, signup, real prices, or live account is involved."
    },
    {
      "clipId": "protections",
      "title": "A negotiated OTC agreement",
      "startMs": 0,
      "endMs": 12500,
      "beats": [
        4
      ],
      "after": [],
      "diagram": [
        "Two parties agree terms",
        "Deal is negotiated away from the public order book",
        "Prices elsewhere may still change"
      ],
      "note": "A large negotiated transaction through a dealer is a common example, not a guarantee of privacy, safety, or zero market effect."
    },
    {
      "clipId": "protections",
      "title": "Compare the arrangements",
      "startMs": 12500,
      "endMs": 20000,
      "beats": [
        5
      ],
      "after": [],
      "diagram": [
        "P2P example: buyer and seller",
        "OTC example: client and dealer",
        "Look at how terms are arranged"
      ],
      "note": "Size alone does not define either arrangement; these are common examples, not definitions of size."
    },
    {
      "clipId": "protections",
      "title": "Keep the conversation in the order",
      "startMs": 20000,
      "endMs": 29000,
      "beats": [
        6
      ],
      "after": [
        1
      ],
      "diagram": [
        "Notice the off-platform request",
        "Stay in the recorded order",
        "Keep access to escrow and dispute support"
      ],
      "note": "The untrusted request is not reproduced. Keep the order record and use the platform’s in-order help rather than contacting an unknown account."
    },
    {
      "clipId": "protections",
      "title": "An attachment is not a credit",
      "startMs": 29000,
      "endMs": 37625,
      "beats": [
        7
      ],
      "after": [
        0,
        2
      ],
      "diagram": [
        "Do not rely on an image",
        "Check your own incoming record",
        "If payer or amount differs, keep the hold"
      ],
      "note": "A mismatch is a reason to stop and ask for help, not proof about who sent it."
    },
    {
      "clipId": "verify",
      "title": "Check your own record",
      "startMs": 0,
      "endMs": 8950,
      "beats": [
        8
      ],
      "after": [],
      "diagram": [
        "Open your own record",
        "No matching credit",
        "Keep escrow held and use the order’s help process"
      ],
      "note": "This read-only fictional record is not a bank interface or a transaction tool."
    },
    {
      "clipId": "verify",
      "title": "Pause on a mismatched payer",
      "startMs": 8950,
      "endMs": 19000,
      "beats": [
        9
      ],
      "after": [],
      "diagram": [
        "Compare the payer with the order",
        "Do not release or send a refund on instructions from a stranger",
        "Ask the platform through its official order help"
      ],
      "note": "Keep evidence private for the proper dispute process. Nothing is sent, released or refunded in this lesson."
    }
  ]
} as const satisfies MentorDownloadManifest
