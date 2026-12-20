import type { MentorDownloadManifest } from './mentorLessonDownloads.ts'
export const web2SkillMentorDownload = {
  "lessonId": "web2Skill",
  "syllabusSha256": "293e10639d40fa4936fb38fd0afa8aea89d10d2951ef336f8acb0be8c1ecd053",
  "clips": [
    {
      "id": "notice",
      "title": "Find the missing room",
      "fileName": "01 Find the missing room.mp4",
      "durationMs": 13500,
      "video": {
        "src": "/demo/campus-web2-skill-notice.mp4",
        "bytes": 1406619,
        "sha256": "ab7322fc5fbf3df18b10bd3ad9d0dcabee4665c87a02f8192624f9adfa2ee036"
      },
      "captions": {
        "src": "/demo/campus-web2-skill-notice.en.vtt",
        "bytes": 261,
        "sha256": "2a333dc4c00ce616e8f2613021d46b7c6dbf7b74aff34c3da1fdd934d1a81ed5"
      }
    },
    {
      "id": "samples",
      "title": "Build a public work sample",
      "fileName": "02 Build a public work sample.mp4",
      "durationMs": 16833,
      "video": {
        "src": "/demo/campus-web2-skill-samples.mp4",
        "bytes": 1408639,
        "sha256": "b9bee30171e383ea60cfa9c0ba4e808ecde0ded6abf03174c64926173e5509af"
      },
      "captions": {
        "src": "/demo/campus-web2-skill-samples.en.vtt",
        "bytes": 383,
        "sha256": "7c23778581af21c0bdfcfccf5a6f38cd6e7f98959f1b668e499f3c7c708541b2"
      }
    },
    {
      "id": "brief",
      "title": "From degree to client brief",
      "fileName": "03 From degree to client brief.mp4",
      "durationMs": 32125,
      "video": {
        "src": "/demo/campus-web2-skill-brief.mp4",
        "bytes": 1413433,
        "sha256": "16576dcda19e11ab4b21c5b2394334f44c9a7eb76f79225ea40b7609c31d4ff0"
      },
      "captions": {
        "src": "/demo/campus-web2-skill-brief.en.vtt",
        "bytes": 768,
        "sha256": "4827ef9af98f19c0a261a2ffe36fc9307793b93094fd47cc274f785640594714"
      }
    }
  ],
  "sections": [
    {
      "clipId": "notice",
      "title": "The missing room",
      "startMs": 0,
      "endMs": 8083,
      "beats": [
        0
      ],
      "after": [
        0
      ],
      "diagram": [
        "OPEN DAY",
        "Studio 2 · Friday, 10:00",
        "Entrance → east corridor"
      ],
      "note": "Your Web2 skill already has a Web3 job. A writer becomes a content writer or researcher."
    },
    {
      "clipId": "notice",
      "title": "From support to community",
      "startMs": 8083,
      "endMs": 13500,
      "beats": [
        1
      ],
      "after": [
        1
      ],
      "diagram": [
        "SUPPORT REPLY",
        "“Studio 2, east corridor”",
        "Question resolved ✓"
      ],
      "note": "A customer support agent becomes a community moderator or support lead."
    },
    {
      "clipId": "samples",
      "title": "From screen to product",
      "startMs": 0,
      "endMs": 7750,
      "beats": [
        2
      ],
      "after": [
        2
      ],
      "diagram": [
        "DEVELOPMENT",
        "Reserve a seat",
        "Button → booking"
      ],
      "note": "A designer can make NFT art or product UI. A coder can build dApps, bots and smart contracts."
    },
    {
      "clipId": "samples",
      "title": "Find the right audience",
      "startMs": 7750,
      "endMs": 10833,
      "beats": [
        3
      ],
      "after": [],
      "diagram": [
        "CAMPUS GROUP",
        "Open Day · Studio 2",
        "Invitation sent ✓"
      ],
      "note": "A marketer can do growth and community."
    },
    {
      "clipId": "samples",
      "title": "Show the work",
      "startMs": 10833,
      "endMs": 16833,
      "beats": [
        4
      ],
      "after": [],
      "diagram": [
        "BEFORE → AFTER",
        "“Open Day” → room + time",
        "A sample anyone can inspect"
      ],
      "note": "Pick yours and start with one small, public piece of work. Shipped work beats a title."
    },
    {
      "clipId": "brief",
      "title": "Start with what you study",
      "startMs": 0,
      "endMs": 11458,
      "beats": [
        5
      ],
      "after": [],
      "diagram": [
        "ONE RELEASE",
        "Radio script + short video",
        "Two ways to share one story"
      ],
      "note": "English students can rewrite onboarding. Education students can test a tutorial. Mass Comm students can turn one release into a radio script and a short video."
    },
    {
      "clipId": "brief",
      "title": "Agree on the evidence",
      "startMs": 11458,
      "endMs": 22667,
      "beats": [
        6
      ],
      "after": [],
      "diagram": [
        "BEFORE → AFTER",
        "3 of 8 → 7 of 8 found it",
        "Ask before sharing the result"
      ],
      "note": "Pitch one deliverable with price, deadline, revisions and usage rights. Compare completion rates before and after your rewrite. Ask before publishing client work."
    },
    {
      "clipId": "brief",
      "title": "The Friday brief",
      "startMs": 22667,
      "endMs": 32125,
      "beats": [
        7
      ],
      "after": [
        3
      ],
      "diagram": [
        "CONFIRM IN WRITING",
        "SVG + PNG · 2 edits · Friday",
        "Agree fee and first milestone"
      ],
      "note": "A client asks for a logo by Friday. Confirm formats, revision limits, price and a payment milestone in writing before starting."
    }
  ]
} as const satisfies MentorDownloadManifest
