import type { MentorDownloadManifest } from './mentorLessonDownloads.ts'

// Pinned from individually checked native video and caption assets.
export const webErasMentorDownload = {
  "lessonId": "webEras",
  "syllabusSha256": "36ce094a51e219b45d4d245c43b587a2b1edb26ed0907dab8ace08c7b1cc12bb",
  "clips": [
    {
      "id": "read",
      "title": "Read a school notice",
      "fileName": "01 Read a school notice.mp4",
      "durationMs": 8375,
      "video": {
        "src": "/demo/campus-web-eras-read.mp4",
        "bytes": 704278,
        "sha256": "52b8a9d7e23dfe97f2abd4db2c5a81a8e4734c2fbee4ae15b4b23120d615d08e"
      },
      "captions": {
        "src": "/demo/campus-web-eras-read.en.vtt",
        "bytes": 156,
        "sha256": "95984b48bb9773ac0bd4c7b4388a9e32fc8cbe36dae218f36d1bbc583bbc8638"
      }
    },
    {
      "id": "participate",
      "title": "Join the forum",
      "fileName": "02 Join the forum.mp4",
      "durationMs": 9125,
      "video": {
        "src": "/demo/campus-web-eras-participate.mp4",
        "bytes": 694688,
        "sha256": "d7c88f7f4f067a2ad9d14fdc56be099c9d8af0a3276b883592a23e85d401ccbb"
      },
      "captions": {
        "src": "/demo/campus-web-eras-participate.en.vtt",
        "bytes": 232,
        "sha256": "0a73fd3ee39b378a54afc187a64aa6f77fe271eac087cb50252d936a40724677"
      }
    },
    {
      "id": "own",
      "title": "A vote and a portable pass",
      "fileName": "03 A vote and a portable pass.mp4",
      "durationMs": 30875,
      "video": {
        "src": "/demo/campus-web-eras-own.mp4",
        "bytes": 2196348,
        "sha256": "8ee33e14284aa9321da898ac296783117aa6ca7652c7831676175a311a545579"
      },
      "captions": {
        "src": "/demo/campus-web-eras-own.en.vtt",
        "bytes": 729,
        "sha256": "d9c3ac1ef325baecf5e7f0656acb7c5699a0669fddbd2514e6a5dd7d4ad08345"
      }
    }
  ],
  "sections": [
    {
      "clipId": "read",
      "title": "Read a notice",
      "startMs": 0,
      "endMs": 8375,
      "beats": [
        0
      ],
      "after": [],
      "diagram": [
        "School posts a notice",
        "Browser displays it",
        "Student reads without posting"
      ],
      "note": "This early-web-style example has no reply or profile. The labels describe patterns, not rules that every site follows."
    },
    {
      "clipId": "participate",
      "title": "Post a reply",
      "startMs": 0,
      "endMs": 9125,
      "beats": [
        1
      ],
      "after": [
        1
      ],
      "diagram": [
        "Read the workshop notice",
        "Reply using a platform account",
        "The site controls access to that account"
      ],
      "note": "Posting gives you a voice on that service. It does not mean the service has handed you control of the profile or its rules."
    },
    {
      "clipId": "own",
      "title": "Review a practice vote",
      "startMs": 0,
      "endMs": 13125,
      "beats": [
        2
      ],
      "after": [
        0,
        2
      ],
      "diagram": [
        "Check the poll",
        "Review the practice action",
        "Confirm with the practice pass"
      ],
      "note": "This is a no-wallet demo. Possession of real keys lets you control some assets, not every app account or every kind of data. Never share recovery words."
    },
    {
      "clipId": "own",
      "title": "Recognise overlap",
      "startMs": 13125,
      "endMs": 20600,
      "beats": [
        3
      ],
      "after": [],
      "diagram": [
        "Read the notice",
        "Post a reply",
        "Sign a practice vote"
      ],
      "note": "One app can combine these features. Web 1, Web 2 and Web 3 are teaching shorthand, not strict boundaries."
    },
    {
      "clipId": "own",
      "title": "Check what travels with you",
      "startMs": 20600,
      "endMs": 30875,
      "beats": [
        4
      ],
      "after": [],
      "diagram": [
        "Original site goes offline",
        "The pass may stay in the wallet",
        "Profile, followers and images may not carry over"
      ],
      "note": "A compatible service may verify an independently recorded pass. That does not guarantee access to an off-site image, login, posts or followers."
    }
  ]
} as const satisfies MentorDownloadManifest
