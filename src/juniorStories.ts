// Lesson content: all rights reserved, see LESSONS-LICENSE.md. Not covered by the MIT license.
// Original word-to-conversation sequence inspired by https://www.giggleacademy.com/courses.
// Children can repeat the lines aloud. No microphone, account or external service is used.
import type { Beat } from './studio.ts'

type Stop = [title:string,scene:Beat['scene'],labels:string,text:string,question:string,correct:string,other:string]
export const welcome:Stop[] = [
 ['The missing bag','school','Ball|Bag|Book','It is Ada’s first day. She sees a ball, a bag and a book. Say them slowly. Can you hear the same sound at the start?','Which word starts like bag?','Book','Sun'],
 ['A clue in the bag','school','Blue ball|Red bag|Green book','Ada finds a red bag on the bench. A green book peeks out. Say it with Ada. A red bag. A green book.','What colour is the missing bag?','Red','Green'],
 ['Ask before you look','chat','A red bag|May I look?|Wait','Ada wants to look inside. Her teacher says, “Let’s find the owner first.” Practise asking, “May I open your bag?” Then wait for an answer.','What should Ada do before opening the bag?','Ask and wait','Open it now'],
 ['At the school desk','chat','Hello!|Is this yours?|Yes, thanks!','A boy is looking for his bag. Ada walks over. “Hello! Is this your bag?” He smiles. “Yes, thank you!” Try saying both parts.','Which question helps find the owner?','Is this your bag?','Where is my lunch?'],
 ['Tell the story','school','Blue ball|Red bag|Green book','Ada returns the bag. Now it’s your turn. Tell the story in your own words. Try to describe two things Ada saw on her first day.','Which sentence gives two details?','A red bag held a green book.','Ada found a bag.'],
]

export const cityStops:Stop[] = [
 ['Campus','wire','Phone|Server|Reply','You tap the school timetable. Your phone asks a computer called a server for the page. The server sends a reply.','Which one sends the page back?','The server','The charger'],
 ['Safety Desk','shield','Pause|Block|Tell','A stranger offers free game coins for your home address. Keep it private. Block the message and show a trusted adult.','What do you share with the stranger?','Nothing','My street'],
 ['Café','scale','10 coins|6 lunch|4 left','You have ten pretend coins. Save six for lunch before buying stickers. You can spend four and still afford lunch.','Which pack leaves enough for lunch?','Four coins','Six coins'],
 ['Influencer Row','chat','Ask|Listen|Respect','Ada takes a photo of a friend. She asks before sharing it. Her friend says no. Ada keeps it private.','Can Ada post it if she adds a filter?','No','Yes'],
 ['Builders Hub','steps','Draw|Test|Improve','Musa draws a map for new pupils. A friend follows it but misses the library. Musa adds a clear arrow and tries again.','How can Musa check the fix?','Ask another pupil to try','Add more colours and stop'],
]
