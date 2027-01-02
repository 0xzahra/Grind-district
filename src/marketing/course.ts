// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
import type { Course, Question } from '../courses.ts'

// The same copy and choices feed the player, the CV course and the server's grading bank.
export const topics = [
  'Sell yourself first', 'Sell the outcome, not the thing', 'Clear positioning',
  'Proof over claims', 'Distribution basics', 'Freelancing & client work', 'Web3 opportunities',
]
type Script = [heading:string, text:string, labels:string, prompt:string, choices:string[], answer:number, hint:string]
const scripts: Script[] = [
  ['Sell yourself first',
   'Amina spots two different start times on the film club poster. She privately flags the mix-up and asks which time to share. That small favour gives the organiser a reason to trust her.',
   'Notice|Check|Help', 'Two start times. What goes in the first message?',
   ['My design rates and a booking link', 'I saw 4 and 6 pm. Which should I share?', 'Your designer got it wrong. Hire me.'], 1, 'Start with the useful detail. Ask before assuming.'],
  ['Make a promise you can keep',
   '“I’ll send one layout by 4 pm.” Amina sends it at 3:45. Being useful can mean a small, agreed sample. A whole unpaid campaign is a different commitment.',
   'One sample|By 4 pm|Delivered', 'The club asks for five more drafts. You have an hour.',
   ['Offer one draft today and quote the rest', 'Agree to all five and hope for time', 'Send a surprise invoice for the free sample'], 0, 'Agree on the boundary before doing extra work.'],
  ['Sell the outcome, not the thing',
   'A drill makes a hole. The student wants a shelf for her books. Ask what someone will be able to do after using your work.',
   'Drill|Hole|Usable shelf', 'What outcome matters to a student with books on the floor?',
   ['A drill with two speed settings', 'Three kinds of screws', 'A clear desk and books within reach'], 2, 'Look past the tool to the change in daily life.'],
  ['Promise what you control',
   'The club wants a full room. Amina can make the time, venue and booking link easy to find. She cannot guarantee attendance. She offers to test the poster on three phones.',
   'Find venue|Tap link|Book', 'Which promise can a designer stand behind?',
   ['A sold-out screening', 'A tested booking link visible on a phone', 'Twice as many ticket sales'], 1, 'Commit to a result you can deliver and demonstrate.'],
  ['Name your audience',
   'Try one sentence. “I help campus clubs get students to the right room with phone-friendly event posters.” Listeners can tell who it helps and what gets easier.',
   'Campus clubs|Find room|Poster', 'Which introduction gives someone a reason to refer you?',
   ['I handle all things digital', 'I help tutors turn long notes into revision cards', 'I create premium solutions'], 1, 'A useful introduction names a specific audience and change.'],
  ['Test the sentence',
   'Amina asks a club rep to explain her offer back. He thinks she runs events. She puts “I design posters” first and tests again. The rep now knows when to call her.',
   'Say it|Hear it back|Revise', 'People think you sell tickets. You design posters. What next?',
   ['Add “expert” to the headline', 'Use a longer list of services', 'Name the deliverable and ask a new reader to paraphrase'], 2, 'Use a listener’s own words to catch a misunderstanding.'],
  ['Show work people can inspect',
   'Amina puts the crowded poster beside her redesign. She circles the venue and calls it a practice redesign. Ask permission before showing a client’s work or private messages.',
   'Before|After|Permission', 'You have no paid work yet. What can you publish?',
   ['An original sample clearly marked as practice', 'A friend’s work with your signature', 'A private chat as a testimonial'], 0, 'A clearly labelled sample can show skill without inventing a client.'],
  ['Give a result its context',
   'In a practice test, two of five students found the venue in ten seconds on the first poster. Four of five did on the new one. That small test says nothing about ticket sales.',
   '2 of 5|4 of 5|10 seconds', 'Which caption matches the evidence?',
   ['Our design doubled ticket sales', 'Everyone can now find the room', 'In our five-person test, four found the room in ten seconds'], 2, 'Report the task, time and sample size. Avoid claiming an unmeasured sale.'],
  ['Go where the question is',
   'Club organisers ask for help in a campus group. Amina checks the rules and shares a useful checklist there. On X she posts a walkthrough. On LinkedIn she explains the client problem.',
   'Community|X|LinkedIn', 'A group allows advice but bans promotions. Your move?',
   ['Answer a question with a short checklist', 'DM every member a price list', 'Post your offer under every question'], 0, 'Respect the channel and answer the question people already ask.'],
  ['Count useful responses',
   'For four Fridays, share one useful example each week. A post with 60 views led to three relevant enquiries. One with 900 led to none. Check what prompted the replies before repeating the format.',
   '60 views|3 enquiries|Follow up', 'Your goal is client conversations. Which signal guides your next test?',
   ['The largest impression count', 'Relevant replies asking about a project', 'The total number of emojis'], 1, 'Measure the next step you actually want.'],
  ['From sample to first client',
   '“Hi Ada, your next screening has two venues. May I send a sample route card?” If she says yes, share one relevant example. If she declines, stop. If unanswered, follow up once politely and move on.',
   'Ask|Sample|Follow up', 'Ada replies “No thanks.” What do you send?',
   ['A cheaper offer tomorrow', 'Three more samples', 'Thanks for letting me know. Have a great screening!'], 2, 'A clear no ends the outreach.'],
  ['Put the paid offer in writing',
   'For a small pilot, agree on one poster, two sizes, one revision, a Friday deadline and ₦15,000. Confirm the payment date, file rights and the price of extra changes before starting.',
   'Scope|Fee|Deadline', 'The client adds a video. What protects both of you?',
   ['Confirm the extra fee and revised date before work', 'Add it now and decide the price later', 'Drop one agreed file without telling them'], 0, 'A scope change needs agreement on cost and timing.'],
  ['Build a public record',
   'A community keeps asking how to join a call. Amina posts a guide, credits the organisers and pins the updated version on her profile. A useful contribution makes her skills easy to check.',
   'Question|Guide|Pinned proof', 'Your AI assistant drafted the guide. What should you publish?',
   ['A claim that the community endorsed your tool', 'A tested guide with credits and a note on AI assistance', 'Raw chat logs showing who needed help'], 1, 'Test the steps, protect contributors and explain your role.'],
  ['Turn community evidence into a grant proposal',
   'A grant asks for open resources. Check eligibility and licensing first. Propose one public guide, a small budget and a test with five newcomers. Link your sample and name the milestone that releases payment.',
   'Eligibility|Pilot|Milestone', 'Which proposal can a grant reviewer assess?',
   ['Guaranteed token growth', 'Pay now and I will decide what to build', 'A licensed guide, itemised costs and a five-user test by Friday'], 2, 'Make the deliverable, budget and completion evidence explicit.'],
]
export const marketing: Course = {
  id:'marketing', minutes:'5 min', paragraphs:scripts.map(s=>s[1]),
  questions:scripts.map(([, , ,prompt,choices,answer,hint]):Question=>({prompt,choices,answer,hint})),
}
export const beats = scripts.map(([heading,text,labels],index)=>({
  heading,text,labels,level:index%2?'Intermediate':'Beginner',
}))
export type Beat = (typeof beats)[number]
export const film = {id:marketing.id,title:'Marketing & Selling',beats,checks:marketing.questions}
export type Film = typeof film
