import type { Scene } from './studioNotes.ts'

/** Local, fictional practice. These options never open links, contact people or ask for input. */
type Choice = { text: string; why: string; fits?: true }
export type CampusStep = {
  title: string
  setup: string
  visual?: { scene: Scene; labels: string }
  sample?: { kind: string; text: string }
  ask: string
  hint: string
  options: readonly Choice[]
}
export type CampusJourney = {
  name: string
  title: string
  setup: string
  start: string
  finish: string
  takeaways: readonly string[]
  steps: readonly CampusStep[]
}

export const juniorJourney: CampusJourney = {
  name: 'Junior Campus',
  title: 'Ada’s first day',
  setup: 'Help Ada find who lost a bag at school. Then help her make a safe choice online.',
  start: 'Start Ada’s story',
  finish: 'You helped Ada!',
  takeaways: [
    'Look for a clue before you choose.',
    'Ask a teacher to help return something that isn’t yours.',
    'Keep your address private. Tell a parent, guardian or teacher if a message asks for it.',
  ],
  steps: [
    {
      title: 'Find the bag',
      setup: 'Ada sees a blue ball, a red bag and a green book on a school bench. Someone has lost a bag.',
      visual: { scene: 'school', labels: 'Blue ball|Red bag|Green book' },
      ask: 'Which one is the bag?',
      hint: 'Look for the red thing with a handle.',
      options: [
        { text: 'The green book', why: 'The green thing has pages. The bag has a handle.' },
        { text: 'The red bag', why: 'Yes. The red bag has a handle. Ada can ask a teacher who it belongs to.', fits: true },
      ],
    },
    {
      title: 'Ask for help',
      setup: 'Ada doesn’t know whose bag it is. Her teacher is nearby.',
      ask: 'What should Ada do?',
      hint: 'She can ask for help without looking inside the bag.',
      options: [
        { text: 'Tell her teacher about the bag', why: 'The teacher can help find the owner without opening the bag.', fits: true },
        { text: 'Open the bag and look through it', why: 'The things inside belong to someone else. Ask a teacher instead.' },
      ],
    },
    {
      title: 'Return the bag',
      setup: 'With the teacher beside her, Ada sees a child looking under the bench.',
      ask: 'What could Ada say to find the owner?',
      hint: 'She needs to ask about the bag, not guess whose it is.',
      options: [
        { text: '“Where is my lunch?”', why: 'That asks about lunch. Ada needs to ask whether the bag belongs to the child.' },
        { text: '“Is this your bag?”', why: 'That’s a kind, clear question. The teacher helps check, and Ada returns the bag.', fits: true },
      ],
    },
    {
      title: 'Keep it private',
      setup: 'Later, a game message asks for Ada’s home address to get a prize. She doesn’t know who sent it.',
      sample: { kind: 'Pretend game message', text: 'Type your home address to get a prize!' },
      ask: 'What should Ada do with this message?',
      hint: 'Ada doesn’t need to give out her address to get help.',
      options: [
        { text: 'Close the message and tell a trusted grown-up', why: 'Good choice. Ada can show a parent, guardian or teacher she knows in real life without sending her address.', fits: true },
        { text: 'Send her address for the prize', why: 'An address tells people where Ada lives. She can keep it private and ask a parent, guardian or teacher for help.' },
      ],
    },
  ],
}

export const teenJourney: CampusJourney = {
  name: 'Teen Campus',
  title: 'The club meetup update',
  setup: 'You help run a school club. An unexpected message says the meetup room changed. Check the claim and choose an update others can use.',
  start: 'Open the first scenario',
  finish: 'Update checked and ready',
  takeaways: [
    'Open a source you already trust rather than signing in through a forwarded link.',
    'Name the source and share only the details people need.',
    'Send the key information as text so it works on slow connections.',
  ],
  steps: [
    {
      title: 'Check the source',
      setup: 'A forwarded message says your club’s room has changed.',
      sample: { kind: 'Practice message · no live link', text: 'Room changed! Open this link and sign in.' },
      ask: 'How can you check safely?',
      hint: 'Look up the meeting through a source you already know.',
      options: [
        { text: 'Sign in through the forwarded link', why: 'A forwarded link can look official without being real. Open the school portal the way you normally do.' },
        { text: 'Open the school portal yourself', why: 'Good call. Use a bookmark or known school site to check the notice without trusting the forwarded link.', fits: true },
      ],
    },
    {
      title: 'Compare the evidence',
      setup: 'The school portal shows a current notice. The forwarded note doesn’t say who posted it or when.',
      sample: { kind: 'Official school portal · updated today', text: 'Thursday, 3:30 pm · Room B · Media club' },
      ask: 'Which detail can you share confidently?',
      hint: 'Choose the room and time shown by the named, current source.',
      options: [
        { text: 'Room B at 3:30 pm, according to the school portal', why: 'Right. Name the source with the detail. If the notices still disagree, check with a teacher or the club organiser.', fits: true },
        { text: 'The room has definitely changed because the message said so', why: 'The forwarded note is an unverified claim. It doesn’t override the school portal’s current notice.' },
      ],
    },
    {
      title: 'Share only what is needed',
      setup: 'A screenshot has the meetup details and classmates’ phone numbers. The club only needs the time and place.',
      ask: 'What would you post in the club update?',
      hint: 'Leave out people’s private details. Just share the announcement.',
      options: [
        { text: 'The whole screenshot with everyone’s numbers', why: 'The numbers don’t help people find the room. Don’t share someone’s contact details without permission.' },
        { text: 'Thursday at 3:30 pm, Room B. Source: school portal.', why: 'That works. It gives everyone the details and a source, without sharing anyone’s contact information.', fits: true },
      ],
    },
    {
      title: 'Design for a slow connection',
      setup: 'Some club members can’t load a large poster on mobile data. You need the announcement to reach them too.',
      ask: 'How can you make the update easier to open?',
      hint: 'Someone should get the time and room even if the image never opens.',
      options: [
        { text: 'Put the date, time and room in plain text', why: 'Plain text loads quickly and makes the update useful even without the poster. That’s practical digital design.', fits: true },
        { text: 'Put all the details in an even larger image', why: 'A larger image won’t help people on slow data. Put the essential information in the message itself.' },
      ],
    },
  ],
}

/** Keep useful earlier topics as an optional shelf, not an adult city tour. */
export const juniorMore: readonly CampusStep[] = [
  {
    title: 'How a page reaches you',
    setup: 'Ada taps the school timetable. Her phone asks a computer called a server for the page. The server sends a reply.',
    ask: 'What sends the page back?',
    hint: 'The phone asks. The other computer replies.',
    options: [
      {text:'The server',why:'The server holds the page and sends back a copy.',fits:true},
      {text:'The charger',why:'A charger gives the phone power. It does not send web pages.'},
    ],
  },
  {
    title: 'Plan your time',
    setup: 'Ada has 10 minutes. She saves 6 minutes to help tidy the classroom. The rest can be for drawing.',
    ask: 'How much drawing time can Ada plan?',
    hint: 'Start at 10 and take away the 6 minutes she is saving.',
    options: [
      {text:'6 minutes',why:'Six for drawing plus six for tidying would take twelve minutes.'},
      {text:'4 minutes',why:'Four for drawing plus six for tidying uses all ten minutes.',fits:true},
    ],
  },
  {
    title: 'Ask before you share a photo',
    setup: 'Ada’s friend is in a photo. Her friend says she does not want it shared.',
    ask: 'What should Ada do with the photo?',
    hint: 'A filter does not change what her friend asked for.',
    options: [
      {text:'Keep it private',why:'Respecting “no” means not posting the photo.',fits:true},
      {text:'Post it after adding a filter',why:'It is still a photo of her friend. Keep it private.'},
    ],
  },
  {
    title: 'Try the library map',
    setup: 'Musa makes a school map, but his friend misses the library. Musa adds a clearer arrow.',
    ask: 'How can Musa check the new arrow?',
    hint: 'See what another pupil does with just the map.',
    options: [
      {text:'Add more colours and stop',why:'More colours may look nice, but they do not tell Musa if the arrow works.'},
      {text:'Ask another pupil to follow the map',why:'Trying it with someone new shows whether they can find the library.',fits:true},
    ],
  },
]

export const teenMore: readonly CampusStep[] = [
  {
    title: 'Internet basics: follow a request',
    setup: 'Your school page doesn’t load. Another website works. The school portal shows a posted maintenance notice.',
    ask: 'What is the best explanation you can support?',
    hint: 'One site can be unavailable even if your connection works.',
    options: [
      {text:'The school service may be down for maintenance',why:'Your connection can reach another website. The posted notice explains why this service may be offline.',fits:true},
      {text:'The whole internet has stopped working',why:'Another page works, so one site failing doesn’t establish a wider outage.'},
    ],
  },
  {
    title: 'Blockchain basics: compare shared records',
    setup: 'Imagine three club members keep copies of the same log. One person edits an old entry without telling anyone else.',
    ask: 'What helps the group notice the change?',
    hint: 'One copy is not the whole record.',
    options: [
      {text:'Only look at the edited copy',why:'By itself, the edited copy doesn’t show the difference.'},
      {text:'Compare copies and check what the group agreed to record',why:'Comparing shared records makes a difference visible. Blockchains use explicit rules to agree on ordered records.',fits:true},
    ],
  },
  {
    title: 'Listening: check what you heard',
    setup: 'A club member says the meeting is hard to attend. You are about to suggest a different day, but they haven’t said what is hard.',
    ask: 'What could you say first?',
    hint: 'Ask a question before assuming the problem.',
    options: [
      {text:'“What makes it hard to join?”',why:'Open questions give them space to explain before you decide what might help.',fits:true},
      {text:'“I’ll move it to Saturday for everyone.”',why:'That assumes the day is the issue. Ask first; it could be location, timing or access.'},
    ],
  },
  {
    title: 'Speaking: make the next step clear',
    setup: 'You have ten seconds to tell your club what to do after today’s meeting.',
    ask: 'Which message makes the next action clearer?',
    hint: 'Include one action and a deadline.',
    options: [
      {text:'“Please sort everything out soon.”',why:'People still don’t know what to do or when.'},
      {text:'“Read the outline before Thursday and bring one suggestion.”',why:'The action and deadline are clear. One specific ask is easier to remember.',fits:true},
    ],
  },
  {
    title: 'Ethics: ask before publishing',
    setup: 'A teammate drew an illustration for a private club plan. You want to use it in a public announcement.',
    ask: 'What should happen before you publish it?',
    hint: 'Being able to open the file is not the same as permission to share it.',
    options: [
      {text:'Ask for permission and agree how to credit them',why:'They can choose where their work appears. Give the credit you agreed on.',fits:true},
      {text:'Publish it because you have a copy',why:'Having a copy doesn’t give you permission to publish someone else’s work.'},
    ],
  },
]

export function campusReadAloud(step: CampusStep): string {
  return [step.setup, step.sample?.text, step.ask, ...step.options.map((choice,i) => 'Option ' + (i + 1) + '. ' + choice.text)].filter(Boolean).join(' ')
}
