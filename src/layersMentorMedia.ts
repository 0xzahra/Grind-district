import type { MentorDownloadManifest } from './mentorLessonDownloads.ts'
type Segment = Readonly<{file:string;label:string;start:number;end:number;quizAt:number;previous:number;part:'blockchain-layers'}>
const slots: readonly Segment[] = [
  {
    "file": "/demo/campus-layers-ledger.mp4",
    "label": "Layers 0, 1, 2 and 3: Receipt",
    "start": 0.0,
    "end": 9.167,
    "quizAt": 0,
    "previous": 0,
    "part": "blockchain-layers"
  },
  {
    "file": "/demo/campus-layers-ledger.mp4",
    "label": "Layers 0, 1, 2 and 3: Run the transaction",
    "start": 9.167,
    "end": 18.334,
    "quizAt": 1,
    "previous": 0,
    "part": "blockchain-layers"
  },
  {
    "file": "/demo/campus-layers-ledger.mp4",
    "label": "Layers 0, 1, 2 and 3: Publish data",
    "start": 18.334,
    "end": 28.83,
    "quizAt": 2,
    "previous": 1,
    "part": "blockchain-layers"
  },
  {
    "file": "/demo/campus-layers-design.mp4",
    "label": "Layers 0, 1, 2 and 3: Review the result",
    "start": 0.0,
    "end": 8.083,
    "quizAt": 3,
    "previous": 2,
    "part": "blockchain-layers"
  },
  {
    "file": "/demo/campus-layers-design.mp4",
    "label": "Layers 0, 1, 2 and 3: One network",
    "start": 8.083,
    "end": 17.917,
    "quizAt": 4,
    "previous": 3,
    "part": "blockchain-layers"
  },
  {
    "file": "/demo/campus-layers-design.mp4",
    "label": "Layers 0, 1, 2 and 3: Rollup",
    "start": 17.917,
    "end": 28.167,
    "quizAt": 5,
    "previous": 4,
    "part": "blockchain-layers"
  },
  {
    "file": "/demo/campus-layers-design.mp4",
    "label": "Layers 0, 1, 2 and 3: L2 ordering",
    "start": 28.167,
    "end": 39.167,
    "quizAt": 6,
    "previous": 5,
    "part": "blockchain-layers"
  },
  {
    "file": "/demo/campus-layers-design.mp4",
    "label": "Layers 0, 1, 2 and 3: Celestia publishes data",
    "start": 39.167,
    "end": 49.236,
    "quizAt": 7,
    "previous": 6,
    "part": "blockchain-layers"
  },
  {
    "file": "/demo/campus-layers-verify.mp4",
    "label": "Try it on campus: Included on Base",
    "start": 0.0,
    "end": 9.0,
    "quizAt": 8,
    "previous": 7,
    "part": "blockchain-layers"
  },
  {
    "file": "/demo/campus-layers-verify.mp4",
    "label": "Layers 0, 1, 2 and 3: L1 base chain",
    "start": 9.0,
    "end": 22.833,
    "quizAt": 9,
    "previous": 8,
    "part": "blockchain-layers"
  },
  {
    "file": "/demo/campus-layers-verify.mp4",
    "label": "Look closer: Published data",
    "start": 22.833,
    "end": 31.879,
    "quizAt": 10,
    "previous": 9,
    "part": "blockchain-layers"
  }
]
export const layersMentorClip=(index:number):Segment|undefined=>slots[index]
export const layersMentorDownload = {
  "lessonId": "layers",
  "captionsBurnedIn": false,
  "syllabusSha256": "69800888d3f0e182c58e6f388d3967af72c870cf5df1e5182590e3cebccc90ba",
  "clips": [
    {
      "id": "ledger",
      "title": "The Campus ledger",
      "fileName": "01 The Campus ledger.mp4",
      "durationMs": 28830,
      "video": {
        "src": "/demo/campus-layers-ledger.mp4",
        "bytes": 4836646,
        "sha256": "1d9cfae0dfd2b127e4a0705cb74c5ab0f3905f3a78fa03de12cb545f18ab6779"
      },
      "captions": {
        "src": "/demo/campus-layers-ledger.en.vtt",
        "bytes": 725,
        "sha256": "a6df2f7001ef53c4a74f3f0de887ad49627f436e5a7fda01a78106bfd8c2c393"
      }
    },
    {
      "id": "design",
      "title": "One chain or several layers",
      "fileName": "02 One chain or several layers.mp4",
      "durationMs": 49236,
      "video": {
        "src": "/demo/campus-layers-design.mp4",
        "bytes": 8250742,
        "sha256": "1d7377b051cc545a0974bcac0d91863cc992ea498a171683f30634243a1e15e2"
      },
      "captions": {
        "src": "/demo/campus-layers-design.en.vtt",
        "bytes": 1213,
        "sha256": "615463bbc1626edaa2fd8b3ffa4595f54af9cb78173dbc14389e4ec8e66f601f"
      }
    },
    {
      "id": "verify",
      "title": "What to verify",
      "fileName": "03 What to verify.mp4",
      "durationMs": 31879,
      "video": {
        "src": "/demo/campus-layers-verify.mp4",
        "bytes": 5206832,
        "sha256": "e02afeed95c6c796b0317a1574832800eaba953fcec33d6257dd89a7e8106176"
      },
      "captions": {
        "src": "/demo/campus-layers-verify.en.vtt",
        "bytes": 756,
        "sha256": "5e25936b4bc116bdbcab2484927fa6afe5e7c076c2aac9838b54bf7081f586c9"
      }
    }
  ],
  "sections": [
    {
      "clipId": "ledger",
      "title": "Receipt",
      "startMs": 0,
      "endMs": 9167,
      "beats": [
        0
      ],
      "after": [],
      "diagram": [
        "Receipt",
        "Shared ledger"
      ],
      "note": "Think of the school’s payment ledger: someone records payments, people agree on their order, others can check the records, and disputes get resolved."
    },
    {
      "clipId": "ledger",
      "title": "Run the transaction",
      "startMs": 9167,
      "endMs": 18334,
      "beats": [
        1
      ],
      "after": [],
      "diagram": [
        "Run the transaction",
        "Agree on order"
      ],
      "note": "Execution runs transactions and smart contracts, while consensus lets the network agree on which blocks to accept and in what order."
    },
    {
      "clipId": "ledger",
      "title": "Publish data",
      "startMs": 18334,
      "endMs": 28830,
      "beats": [
        2
      ],
      "after": [
        0
      ],
      "diagram": [
        "Publish data",
        "Check the result"
      ],
      "note": "Data availability (DA) means people can get the transaction data they need to verify the result when it is published, not that it will be stored forever."
    },
    {
      "clipId": "design",
      "title": "Review the result",
      "startMs": 0,
      "endMs": 8083,
      "beats": [
        3
      ],
      "after": [],
      "diagram": [
        "Review the result",
        "Apply settlement rules"
      ],
      "note": "Settlement is where the result is accepted under the system’s rules, such as by checking a proof or allowing time for a challenge."
    },
    {
      "clipId": "design",
      "title": "One network",
      "startMs": 8083,
      "endMs": 17917,
      "beats": [
        4
      ],
      "after": [],
      "diagram": [
        "One network",
        "Four jobs"
      ],
      "note": "A monolithic design keeps all four jobs on one network, like Solana’s base chain; keeping apps together can help them work with each other directly."
    },
    {
      "clipId": "design",
      "title": "Rollup",
      "startMs": 17917,
      "endMs": 28167,
      "beats": [
        5
      ],
      "after": [],
      "diagram": [
        "Rollup",
        "Data and settlement layers"
      ],
      "note": "A modular design splits the jobs across layers; a rollup may process transactions for lower fees but rely on other layers for data and settlement."
    },
    {
      "clipId": "design",
      "title": "L2 ordering",
      "startMs": 28167,
      "endMs": 39167,
      "beats": [
        6
      ],
      "after": [
        1
      ],
      "diagram": [
        "L2 ordering",
        "Ethereum batch"
      ],
      "note": "Base and Arbitrum One are Ethereum rollups: a sequencer orders their L2 transactions, while they publish batch data and submit commitments to Ethereum."
    },
    {
      "clipId": "design",
      "title": "Celestia publishes data",
      "startMs": 39167,
      "endMs": 49236,
      "beats": [
        7
      ],
      "after": [],
      "diagram": [
        "Celestia publishes data",
        "Rollup executes"
      ],
      "note": "Celestia can order and publish rollup data without running the rollup’s smart contracts; the rollup still needs its own rules for execution and settlement."
    },
    {
      "clipId": "verify",
      "title": "Included on Base",
      "startMs": 0,
      "endMs": 9000,
      "beats": [
        8
      ],
      "after": [
        2
      ],
      "diagram": [
        "Included on Base",
        "Not settled on Ethereum"
      ],
      "note": "A friend sees “included” on Base. The rollup has recorded the transfer, but that alone does not show final settlement on Ethereum."
    },
    {
      "clipId": "verify",
      "title": "L1 base chain",
      "startMs": 9000,
      "endMs": 22833,
      "beats": [
        9
      ],
      "after": [
        3
      ],
      "diagram": [
        "L1 base chain",
        "L2 rollup",
        "Possible app-specific L3"
      ],
      "note": "L1 means a base chain, L2 builds on one, and an app-specific chain built on an L2 is often called L3; “L0” describes connecting infrastructure in some ecosystems."
    },
    {
      "clipId": "verify",
      "title": "Published data",
      "startMs": 22833,
      "endMs": 31879,
      "beats": [
        10
      ],
      "after": [],
      "diagram": [
        "Published data",
        "Independent verification",
        "Sequencer and bridge"
      ],
      "note": "Compare where data is published, who can verify the state, and what happens if the sequencer stops. A bridge adds a separate dependency."
    }
  ]
} as const satisfies MentorDownloadManifest
