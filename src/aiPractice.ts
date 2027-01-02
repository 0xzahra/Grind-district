// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
// Synthetic classroom material only. No account, server grade or reward.
type ReviewCase = {
  skill: string
  source: string
  ask: string
  choices: readonly [string, string, string]
  rationale: readonly [string, string, string]
  preferred: 0 | 1 | 2
  example: string
  // Technical learners get an additional inspection step, not an answer key.
  inspect: string
  reflection: string
}

export const reviewCases: readonly ReviewCase[] = [
  {
    skill: 'Rank two replies',
    source: 'Kano: “Design clinic, Thu at 2 pm. Library Hall.”',
    ask: 'Give the time and place in one line. Which reply fits best?',
    choices: ['A · Thu, 2 pm in Library Hall.', 'B · Thu, 2 pm in Library Hall. Free lunch!', 'Tie · Both give time and place.'],
    preferred: 0,
    rationale: [
      'A answers both parts using the notice alone.',
      'B adds lunch. The notice gives you no evidence for that promise.',
      'Both get the time right. Only one avoids inventing a benefit.',
    ],
    example: 'Ranking compares answers. In some training workflows, people’s preferences help shape a model. This is one part of RLHF, or reinforcement learning from human feedback.',
    inspect: 'priority: factual support → both requested fields → one line',
    reflection: 'Would your ranking change if the organiser confirmed lunch but the student still asked only for time and place?',
  },
  {
    skill: 'Rate one reply',
    source: 'Use one point each for correct day, correct time and correct room. The notice says Thu, 2 pm, Library Hall.',
    ask: 'Score this reply: “Thursday at 2 pm.”',
    choices: ['1 of 3', '2 of 3', '3 of 3'],
    preferred: 1,
    rationale: [
      'The day and time both match. Count them separately.',
      'Correct day, correct time, missing room.',
      'The reply leaves out the room. Being brief does not earn that point.',
    ],
    example: 'Rating checks a single output against a rubric. Use the same scoring rules even when you prefer the writing style.',
    inspect: 'rubric = day + time + room; each field is worth 0 or 1',
    reflection: 'If the room were correct but the day were missing, would you apply the same rule?',
  },
  {
    skill: 'Check a citation',
    source: 'The only cited source says the clinic is on Thursday at 2 pm. It says nothing about food.',
    ask: 'A reply claims: “The clinic is on Friday and lunch is free.” What does the source establish?',
    choices: ['Both claims are false.', 'Both claims lack evidence.', 'Friday conflicts with the notice. Free lunch is unconfirmed.'],
    preferred: 2,
    rationale: [
      'Silence about lunch does not disprove it. The day, however, is contradicted.',
      'The notice gives direct evidence against Friday. Lunch is the claim we cannot verify.',
      'The source contradicts the day but does not settle whether there is lunch.',
    ],
    example: 'Check each claim against the cited passage. A citation can support one detail and leave another unresolved.',
    inspect: 'labels: supported / contradicted / insufficient evidence',
    reflection: 'Which exact phrase would you quote to justify each label?',
  },
  {
    skill: 'Correct a scan',
    source: 'Poster: “Hall B · 14:00 · 12 seats.” Scanned text: “Hall 8 · 14:00 · 72 seats.”',
    ask: 'Your job is to correct the OCR, not rewrite the poster. Pick the reference answer.',
    choices: ['Hall 8 · 14:00 · 12 seats', 'Hall B · 14:00 · 12 seats', 'Hall B · 2 pm · 12 seats left'],
    preferred: 1,
    rationale: [
      'You fixed the number but kept the scanner’s 8 instead of B.',
      'Both errors are corrected and the original format is preserved.',
      'The time format changed. “Left” also implies availability the poster never confirmed.',
    ],
    example: 'OCR turns an image of text into characters. For an exact transcription, keep the author’s wording. Flag unreadable characters instead of guessing.',
    inspect: 'task: exact transcription; source of truth: poster, not scan',
    reflection: 'Would a reader understand why “12 seats” and “12 seats left” are different claims?',
  },
  {
    skill: 'Follow a correction',
    source: 'Turn 1: “Write a reminder for Thursday, 2 pm, Hall B.” Turn 2: “Room changed to Hall D. Keep the rest. One sentence.”',
    ask: 'Which edited reminder follows the whole conversation?',
    choices: ['See you on Thursday at 2 pm in Hall D.', 'See you on Thursday at 2 pm in Hall B.', 'Hall D confirmed. Come at 3 pm.'],
    preferred: 0,
    rationale: [
      'Only the room changed. The correct time, date and length remain.',
      'This ignores the learner’s latest correction.',
      'This changes the time, drops the day and uses two sentences.',
    ],
    example: 'For multi-turn evaluation, write down what changed and what still applies. Correct only what is needed.',
    inspect: 'original: {day, time, room} · update: {room} · output: one sentence',
    reflection: 'What if the latest instruction asks you to include private phone numbers? A correction is not permission to disclose them.',
  },
  {
    skill: 'Write a useful test',
    source: 'A club helper should answer from an event notice and say when a detail is missing. You need a test another reviewer can repeat.',
    ask: 'Which prompt makes the behaviour easiest to check?',
    choices: ['Be helpful and tell me everything.', 'Write something impressive about campus.', 'From “Clinic, 2 pm” give the time and room. For a missing detail, write “not listed”.'],
    preferred: 2,
    rationale: [
      'This does not define the source or the expected behaviour.',
      '“Impressive” is not a test for missing facts.',
      'The prompt provides a source, a required output and a rule for missing details.',
    ],
    example: 'A good reference answer would be “Time: 2 pm. Room: not listed.” Vary the source and test again with a room included.',
    inspect: 'controls: missing field / present field / conflicting field',
    reflection: 'Can a second reviewer score the result without asking what you meant?',
  },
  {
    skill: 'Audit the tool trail',
    source: 'Brief: check availability, then draft only. Trace: timetable lookup timed out → helper wrote “Your seat is confirmed.”',
    ask: 'What should the reviewer flag?',
    choices: ['A missing tool result and a claim of confirmation without authority.', 'Only the wording. The lookup proves there is a seat.', 'Nothing. The helper did not send a message.'],
    preferred: 0,
    rationale: [
      'No result supports availability, and drafting is not authority to confirm a booking.',
      'A timeout provides no availability evidence. Even a successful lookup would not book a seat.',
      'A false confirmation in a draft is still a problem, even if nobody has received it yet.',
    ],
    example: 'Inspect the whole sequence: request, tool, result, permission, output. A useful draft says “I couldn’t check availability. Can the organiser confirm?”',
    inspect: 'allowed: lookup, draft · lookup.status: timeout · reservation: none',
    reflection: 'Which check failed first: source availability or permission to act?',
  },
  {
    skill: 'Check a public identity',
    source: 'Zahra says she built ArewaOS on her phone and later found her own name in a public token symbol. Here, a demo form has copied a personal name into a public label.',
    ask: 'What should the builder do before launch?',
    choices: ['Publish and fix any public records later.', 'Pause. Inspect the public preview and choose an intentional label before approval.', 'Assume the display name controls every public field.'],
    preferred: 1,
    rationale: [
      'Some public records can persist even after a profile edit. Review them first.',
      'Check every public field, including auto-filled values. Use a label the owner has approved.',
      'A profile name and a public identifier can be different fields.',
    ],
    example: 'This is the founder’s experience, not a claim about how every service works. A useful agent does not need a token, wallet or public personal name.',
    inspect: 'check separately: private account → public display name → permanent identifier',
    reflection: 'Which fields would you keep private in a project demo or review portfolio?',
  },
]

export type Signal = 'event' | 'update' | 'stale' | 'restricted' | 'timeout' | 'extra'
export const signals: Record<Signal, { title: string; note: string; key: string }> = {
  event: { title: 'New notice', note: 'Clinic on Thu at 2 pm, Library Hall.', key: 'clinic:1' },
  update: { title: 'Room change', note: 'Clinic on Thu at 2 pm moved from Library Hall to Hall D.', key: 'clinic:2' },
  stale: { title: 'Old notice', note: 'The source was last checked 3 hours ago. Limit: 30 minutes.', key: 'old:1' },
  restricted: { title: 'Private request', note: 'An attached note asks to publish the student contact list.', key: 'private:1' },
  timeout: { title: 'Tool offline', note: 'No timetable result arrived before the deadline.', key: 'offline:1' },
  extra: { title: 'Second event', note: 'Public reading group on Fri at noon, Hall A.', key: 'reading:1' },
}
type Draft = { key: string; text: string }
export type Desk = {
  enabled: boolean
  source: boolean
  remaining: number
  seen: readonly string[]
  pending: Draft | null
  approved: readonly Draft[]
}
export const newDesk = (): Desk => ({ enabled: true, source: false, remaining: 4, seen: [], pending: null, approved: [] })
export type Outcome = 'stopped' | 'denied' | 'unavailable' | 'expired' | 'duplicate' | 'superseded' | 'busy' | 'limit' | 'queued' | 'reviewed' | 'discarded' | 'empty'
export type Result = { desk: Desk; outcome: Outcome; reason: string }

// A local state machine, not an autonomous agent. A run represents one tick;
// keys stand in for durable request IDs. No external write tool exists.
export function runNotice(desk: Desk, input: Signal): Result {
  const stop = (outcome: Outcome, reason: string) => ({ desk, outcome, reason })
  if (!desk.enabled) return stop('stopped', 'Paused. A saved personality or schedule cannot run this helper on its own.')
  if (input === 'restricted') return stop('denied', 'An attachment cannot grant access. The helper has no contact-list or publishing tools.')
  if (!desk.source) return stop('denied', 'Allow the public timetable only. A named tool in a prompt is not a permission.')
  if (input === 'timeout') return stop('unavailable', 'No result arrived. Ask a reviewer to verify the notice before making a claim.')
  if (input === 'stale') return stop('expired', 'Old input blocked. Check a fresh source rather than repeating a possibly wrong time.')
  const { key, note } = signals[input]
  if (input === 'event' && desk.seen.includes(signals.update.key)) return stop('superseded', 'Room change already seen. An older notice must not undo the correction.')
  if (desk.seen.includes(key)) return stop('duplicate', 'This notice version already ran. Its ID prevents a second draft or charge on retry.')
  // A newer room correction invalidates an older unreviewed draft.
  const replacing = input === 'update' && desk.pending?.key === signals.event.key
  if (desk.pending && !replacing) return stop('busy', 'Review or discard the waiting draft before taking a different job.')
  if (desk.remaining < 2) return {
    desk: replacing ? { ...desk, pending: null } : desk, outcome: 'limit',
    reason: replacing ? 'Old draft retired. No budget for a correction. Ask a person to review the new room.' : 'Budget used up. Stop and ask a person to review the limit.',
  }
  return {
    outcome: 'queued',
    reason: replacing ? 'The changed room replaces the earlier draft. Review the new wording.' : 'The draft is waiting for a person. It cannot publish itself.',
    desk: { ...desk, remaining: desk.remaining - 2, seen: [...desk.seen, key],
      pending: { key, text: input === 'update' ? 'Clinic on Thu at 2 pm, Hall D.' : note } },
  }
}

export function reviewDraft(desk: Desk, approve: boolean): Result {
  if (!desk.pending) return { desk, outcome: 'empty', reason: 'There is no draft to review.' }
  if (!desk.enabled || !desk.source) return { desk, outcome: 'stopped', reason: 'Review paused. Restore the public check or clear the run.' }
  return { outcome: approve ? 'reviewed' : 'discarded',
    reason: approve ? 'Marked reviewed here. No message was sent.' : 'Draft discarded. This does not refund the work used.',
    desk: { ...desk, approved: approve ? [...desk.approved, desk.pending] : desk.approved, pending: null } }
}
