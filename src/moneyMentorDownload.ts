import type { MentorDownloadManifest } from './mentorLessonDownloads.ts'

// Public, rendered English mentor files, pinned by byte count and SHA-256.
export const moneyMentorDownload = {
  "lessonId": "money",
  "syllabusSha256": "992f66b1583c1033e76e40a2f7a74a9b147829de25cde069da53dda7eb723fa4",
  "clips": [
    {
      "id": "exchange",
      "title": "Exchange with money",
      "fileName": "01 Exchange with money.mp4",
      "durationMs": 5500,
      "video": {
        "src": "/demo/campus-money-exchange.mp4",
        "bytes": 843094,
        "sha256": "8440e3898f2be6893a0836f84db2ae1d5d07fa55d3b5bcecfb351e3a0965426f"
      },
      "captions": {
        "src": "/demo/campus-money-exchange.en.vtt",
        "bytes": 142,
        "sha256": "61e2d132786007c8ea3c5ffbb9f603c695159e670ad6caa5ab8ddb978a0569bf"
      }
    },
    {
      "id": "price-and-savings",
      "title": "Prices, saving and wealth",
      "fileName": "02 Prices saving and wealth.mp4",
      "durationMs": 6625,
      "video": {
        "src": "/demo/campus-money-price-and-savings.mp4",
        "bytes": 854662,
        "sha256": "93498743735335e5964f4bbe4730ec96a9c0634829c45640cfdbf428286c0edd"
      },
      "captions": {
        "src": "/demo/campus-money-price-and-savings.en.vtt",
        "bytes": 165,
        "sha256": "e1013a592a606b9cc5d505878568a01023d43dac123b214408096f6bfb4b7cb8"
      }
    },
    {
      "id": "budget",
      "title": "Start a spending plan",
      "fileName": "03 Start a spending plan.mp4",
      "durationMs": 54250,
      "video": {
        "src": "/demo/campus-money-budget.mp4",
        "bytes": 3066927,
        "sha256": "e203807c601a67d6cdb81c72431ec4dc475edea9481483772d8c209d0ad03152"
      },
      "captions": {
        "src": "/demo/campus-money-budget.en.vtt",
        "bytes": 1205,
        "sha256": "39b48897af2f69a745145e8fd9338fd1ffc845fad68a02abb21996e33aa60738"
      }
    }
  ],
  "sections": [
    {
      "clipId": "exchange",
      "title": "Pay for a service",
      "startMs": 0,
      "endMs": 5500,
      "beats": [
        0
      ],
      "after": [
        1
      ],
      "diagram": [
        "Cash",
        "Tailor’s work",
        "Service paid for"
      ],
      "note": "When you pay for a service, money is acting as a medium of exchange."
    },
    {
      "clipId": "price-and-savings",
      "title": "Read a price and understand savings",
      "startMs": 0,
      "endMs": 6625,
      "beats": [
        1
      ],
      "after": [
        0,
        2
      ],
      "diagram": [
        "Price now",
        "Common unit",
        "Purchasing power later"
      ],
      "note": "A price tag uses a common unit. Money can store buying power, but the amount things cost later may change."
    },
    {
      "clipId": "budget",
      "title": "Forms of money",
      "startMs": 0,
      "endMs": 11870,
      "beats": [
        2
      ],
      "after": [],
      "diagram": [
        "Cash",
        "Money in a bank or wallet app",
        "Crypto"
      ],
      "note": "Different forms do not necessarily work equally well as a means of payment, unit for prices, or place to hold value."
    },
    {
      "clipId": "budget",
      "title": "Check what you are saving in",
      "startMs": 11870,
      "endMs": 17050,
      "beats": [
        3
      ],
      "after": [],
      "diagram": [
        "Can I pay with it?",
        "Can I price in it?",
        "Will it hold buying power?"
      ],
      "note": "Check which of the three roles something actually fills before relying on it for savings."
    },
    {
      "clipId": "budget",
      "title": "Separate earnings, costs and debt",
      "startMs": 17050,
      "endMs": 29450,
      "beats": [
        4
      ],
      "after": [],
      "diagram": [
        "₦20,000 earned",
        "₦5,000 in costs",
        "₦15,000 left"
      ],
      "note": "Savings are assets. A loan you owe is a liability. Money coming in is not the same as what remains after expenses."
    },
    {
      "clipId": "budget",
      "title": "Measure wealth and buying power",
      "startMs": 29450,
      "endMs": 45250,
      "beats": [
        5
      ],
      "after": [],
      "diagram": [
        "Assets minus debts",
        "Savings grow 10%",
        "Prices rise 15%"
      ],
      "note": "Net wealth is assets minus liabilities. In this example buying power falls about 4.3%: 1.10 divided by 1.15, minus 1."
    },
    {
      "clipId": "budget",
      "title": "Plan before committing",
      "startMs": 45250,
      "endMs": 54250,
      "beats": [
        6
      ],
      "after": [
        3
      ],
      "diagram": [
        "Essentials",
        "Reserve",
        "Flexible spending"
      ],
      "note": "Separate necessary costs, a reserve and flexible spending. Check consistent income before committing to another monthly bill."
    }
  ]
} as const satisfies MentorDownloadManifest
