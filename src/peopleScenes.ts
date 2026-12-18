// Role-play only. These conversations do not grade a person or infer an
// emotion from a gesture. The speaker tells us what matters in this scene.
import type { HumanModel } from './humans.ts'

export const gestures = {
  pause: 'Looks down and pauses.',
  turn: 'Turns towards the door.',
  ask: 'Raises a hand.',
  nod: 'Nods once.',
  offer: 'Gestures with one hand.',
  wave: 'Gives a small wave.',
}
export type Gesture = keyof typeof gestures
type Moment = { gesture: Gesture; line: string }
type Reply = Moment & { choice: string; lesson: string }
type Turn = Moment & { prompt: string; guide: string; options: [Reply, Reply] }
type Scene = {
  id: string; tab: string; place: string; speaker: string; model: HumanModel
  tip: string
  start: Moment & { prompt: string; options: [Turn & { choice: string }, Turn & { choice: string }] }
}

export type Beat = Scene['start'] | Turn | Reply

export const scenes: Scene[] = [
  {
    id: 'listening', tab: 'Listening', place: 'Café', speaker: 'Amara', model: 'woman3',
    tip: 'You don’t have to make eye contact. Try giving Amara time to finish.',
    start: {
      gesture: 'pause', line: 'We had to delay the launch again…', prompt: 'How do you respond?',
      options: [
        {
          choice: 'Put your phone away and wait a moment.',
          gesture: 'offer', line: 'The audit won’t be ready until Friday. People keep asking me for news.',
          prompt: 'What do you say next?', guide: 'What happens on Friday? Check what Amara actually said before promising anything.',
          options: [
            {
              choice: '“I’ll tell everyone it launches on Friday.”', gesture: 'ask',
              line: 'Wait, Friday is just the audit. We don’t have a launch date.',
              lesson: 'Check what the date means before making a promise. Try: “Is Friday for the audit or the launch?”',
            },
            {
              choice: '“So the audit’s holding things up. What would help?”', gesture: 'nod',
              line: 'Could you read my update before I post it?',
              lesson: 'Your pause gave Amara room to explain. Reflecting one detail helped you find the task she wanted help with.',
            },
          ],
        },
        {
          choice: 'Lean forward. “I can help you fix the code.”',
          gesture: 'ask', line: 'It’s not the code. Can I finish?',
          prompt: 'How do you give Amara the floor?', guide: 'She asked to finish. You can change your approach on this turn.',
          options: [
            {
              choice: 'Sit back. “Sorry, go on.” Then wait.', gesture: 'offer',
              line: 'The audit is late. I need help writing to customers.',
              lesson: 'You can recover from interrupting. A short apology and a pause left space for the real problem.',
            },
            {
              choice: '“Sure, let me just show you one thing first.”', gesture: 'pause',
              line: 'I’d rather explain what happened first.',
              lesson: 'Amara asked for a turn. Let her finish before offering a solution, even if you have a good one.',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'conversation', tab: 'Conversation', place: 'Campus meetup', speaker: 'Hana', model: 'woman2',
    tip: 'A gesture can mean different things. Give Hana room to tell you what she wants.',
    start: {
      gesture: 'turn', line: 'I came for the design talk. It’s my first time here.',
      prompt: 'Hana glances away. What do you say?',
      options: [
        {
          choice: '“You look bored. I’ll let you go.”',
          gesture: 'offer', line: 'Oh, I was watching for my sister. She’s new here too.',
          prompt: 'How do you respond?', guide: 'Hana told you who she was looking for. You no longer need to guess.',
          options: [
            {
              choice: '“Sorry I guessed. Want company while you wait?”', gesture: 'nod',
              line: 'Yes, thanks! What brought you here?',
              lesson: 'Giving Hana a choice let her tell you what she wanted. A glance alone doesn’t tell you how someone feels.',
            },
            {
              choice: '“Then you must both be shy.”', gesture: 'pause',
              line: 'Actually, I’m speaking next. I’d like to go find her now.',
              lesson: 'A glance or a pause isn’t a personality test. Take Hana’s words seriously and give her space.',
            },
          ],
        },
        {
          choice: 'Step aside. “Do you have time to chat, or are you heading off?”',
          gesture: 'wave', line: 'My sister just got here. I promised to show her around.',
          prompt: 'How do you end the conversation?', guide: 'She already has plans. What reply leaves the choice in her hands?',
          options: [
            {
              choice: '“One minute. I need to show you my portfolio.”', gesture: 'turn',
              line: 'I really need to go. See you inside.',
              lesson: 'You asked about time, but kept talking after the answer. Save the portfolio for a moment you both choose.',
            },
            {
              choice: 'Wave back. “Enjoy the talk. Maybe we can chat after?”', gesture: 'nod',
              line: 'Let’s meet by the sketches afterwards.',
              lesson: 'You left the path clear and offered a specific next moment without insisting. It’s also fine if she says no.',
            },
          ],
        },
      ],
    },
  },
  {
    id: 'speaking', tab: 'Speaking', place: 'Campus stage', speaker: 'David', model: 'man2',
    tip: 'Speak to one listener. Which idea do you want David to remember?',
    start: {
      gesture: 'ask', line: 'You said a broken phone taught you about saving. What happened?',
      prompt: 'You lose your place on stage. What now?',
      options: [
        {
          choice: 'Pause for a breath. “My phone broke the week of my exams.”',
          gesture: 'nod', line: 'What did you do?',
          prompt: 'How will you land one clear idea?', guide: 'David asked what happened next. A detail from your story is enough.',
          options: [
            {
              choice: 'Slow down. “I’d set a little aside each week. It covered the repair.”', gesture: 'offer',
              line: 'I’ll remember that. The small amounts added up.',
              lesson: 'A pause helped you restart. One example made your point clear. Try saying the key sentence aloud, then stop for a beat.',
            },
            {
              choice: 'Speed up and name five ways to save.', gesture: 'ask',
              line: 'Which one helped you fix the phone?',
              lesson: 'Extra tips pulled the room away from your story. Pause after the example and let your audience hear the point.',
            },
          ],
        },
        {
          choice: 'Keep talking quickly while searching your notes.',
          gesture: 'pause', line: 'Sorry, I missed that last part. Could you say it again?',
          prompt: 'How do you help David catch up?', guide: 'He missed the point, not necessarily the sound. Try one clear thought.',
          options: [
            {
              choice: 'Repeat the same list, a little louder.', gesture: 'ask',
              line: 'I can hear you. I’m still not sure how the phone got fixed.',
              lesson: 'Volume wasn’t the problem here. Make the connection explicit: “What I’d saved paid for the repair.”',
            },
            {
              choice: 'Rest your hands. “My small weekly savings paid for the repair.”', gesture: 'nod',
              line: 'That makes sense. A little each week.',
              lesson: 'You made room for a question and came back to one idea. Try a quiet pause before the sentence you want remembered.',
            },
          ],
        },
      ],
    },
  },
]
