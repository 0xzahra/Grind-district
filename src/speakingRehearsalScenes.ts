// Authored rehearsal only. No answer, audio sample, timer, or score changes a
// prompt. The second turn is a predictable continuation, not a judgment.
type Turn = { who: string; role: string; line: string; nudge: string; starters: [string, string] }
export type Rehearsal = {
  id: 'note' | 'room' | 'interview' | 'panel'; title: string; brief: string
  turns: [Turn, Turn]; takeaway: string
}
export const rehearsals: Rehearsal[] = [
  {
    id: 'note', title: 'Leave a voice note', brief: 'Give a friend a clear update and one next step.',
    turns: [
      { who: 'Amara', role: 'Your teammate', line: 'I missed the meetup. Could you give me a quick update on the project?',
        nudge: 'Start with the reason for the note. Then give one useful detail.',
        starters: ['Quick update on our project: …', 'The main thing to know is …'] },
      { who: 'Amara', role: 'Your teammate', line: 'Thanks. What should I do before we meet again?',
        nudge: 'Name one action. If the timing is not certain, say so.',
        starters: ['Before we meet, could you …', 'The next step is …'] },
    ],
    takeaway: 'A short voice note can be a greeting, one update, and a clear next step. It’s fine to pause and start a draft over.',
  },
  {
    id: 'room', title: 'Join a live audio room', brief: 'Try listening first, then take a short turn with a fictional host.',
    turns: [
      { who: 'Hana', role: 'Room host', line: 'Welcome in. You’re welcome to listen. There’s a pause now if you’d like to say hello.',
        nudge: 'You can listen first. If you speak, one line about why you joined is enough.',
        starters: ['Hi, thanks for having me. I came to hear about …', 'I’ll listen for now. Thanks for inviting me.'] },
      { who: 'David', role: 'Another speaker', line: 'We’re swapping ideas about learning new skills. Would you like to add one idea or pass?',
        nudge: 'Connect your thought to the topic. Passing your turn is a valid reply.',
        starters: ['One thing that helped me was …', 'I’ll pass this turn, but I’m glad to listen.'] },
    ],
    takeaway: 'In a real room you can listen first, take a turn when the host opens the floor, or pass. Don’t share private details just to fill a pause.',
  },
  {
    id: 'interview', title: 'One-on-one interview', brief: 'Tell one clear story and practise a follow-up.',
    turns: [
      { who: 'Hana', role: 'Interviewer', line: 'Tell me about something you learned or built. What was your part?',
        nudge: 'Pick one real example, however small. Say what needed doing and what you did.',
        starters: ['One example is when I …', 'My part of that project was …'] },
      { who: 'Hana', role: 'Interviewer', line: 'What changed after you did that? What would you do differently next time?',
        nudge: 'Give a result you can stand behind. If you did not measure it, say what you would check.',
        starters: ['What changed was …', 'Next time, I’d check …'] },
    ],
    takeaway: 'Keep one example handy: what was happening, what you did, and what changed. A short pause is fine and you can ask to hear a question again.',
  },
  {
    id: 'panel', title: 'Panel interview', brief: 'Hear two different interviewers and answer one question at a time.',
    turns: [
      { who: 'Amara', role: 'Panel chair', line: 'Tell us about a time you worked with someone who approached the task differently.',
        nudge: 'Start with the situation and one thing you did to understand the other person’s approach.',
        starters: ['We had different ideas about …', 'I asked them to show me how they …'] },
      { who: 'David', role: 'Panel member', line: 'How did you decide which approach to use, and what did you learn?',
        nudge: 'If that feels like two questions, ask which part the interviewer would like first.',
        starters: ['Could I start with how we decided?', 'Here is what we tried and what it taught me: …'] },
    ],
    takeaway: 'Answer one part at a time. You can ask a panel member to repeat or narrow a question instead of trying to answer everything at once.',
  },
]
