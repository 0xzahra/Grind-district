import { CAFE_NAME, SHOW_GRANT_CAFE } from './cafeFlag.ts'
export type GuideStop = {
  title: string
  where: string
  text: string
}

export const GUIDE: GuideStop[] = [
  { title: 'Campus', where: 'North', text: 'Start with The Internet, then Wallet Basics and Scam Safety. A passed lesson goes on your CV; complete a section and sign in to verify its certificate.' },
  { title: 'Conference centre', where: 'Campus', text: 'Stage, rows of seats and a schedule of in-game Web3 events: AMAs, Spaces-style talks, hackathon demo days. Join one for in-game cash and reputation.' },
  { title: CAFE_NAME, where: SHOW_GRANT_CAFE ? 'By McGrind' : 'At the McGrind window', text: 'Coffee, tea, boba and a bite, and today’s market board in plain words. One read a day.' },
  { title: 'McGrind', where: SHOW_GRANT_CAFE ? 'Beside Grind Café' : 'West of the Conference Centre', text: 'Coffee, smoothies, boba, burgers, loaded fries and shawarma. Eat, or work a paid shift in the kitchen.' },
  { title: 'Grind Market', where: 'West of McGrind', text: 'A covered market hall. Rent a stall, stock it and sell.' },
  { title: 'Grind Bank', where: 'West', text: 'How crypto institutions keep your coins, spot crypto ETFs to practise with, and halal savings.' },
  { title: 'Supper Club', where: 'West', text: 'Dinner with friends at tables for four.' },
  { title: 'Trading floor', where: 'West', text: 'Practice book for coins and tokens. Size the clip. A red close can still count if the plan was sized.' },
  { title: 'Meme Gallery', where: 'East', text: 'Explore meme history, share a template, post a bounty, or practise the MEME order book at the gallery’s market desk. All balances are simulated.' },
  { title: 'Boutique', where: 'Menu, or the Atelier in Grind Mall', text: 'Bodies, outfits, jewellery and makeup. Everyday clothes are free.' },
  { title: 'Gadgets', where: 'Southwest of the plaza', text: 'Phones, laptops, accessories and drones. The nearby auto dealership sells cars and jets.' },
  { title: 'Gym', where: 'Northwest', text: 'A timing set. One logged set a day.' },
  { title: 'Chain Gallery', where: 'Southwest', text: 'A glass hall with a block for every blockchain and the Chain Atlas inside: what each chain is, how fast it runs, what people build and earn there, and its blocks arriving live.' },
  { title: 'Builders Hub', where: 'The menu', text: 'Who is who in Web3, the slang, and a quiz that matches your Web2 skills to a Web3 role.' },
  { title: 'The houses', where: 'East row', text: 'Your house, the set house, the grove house, and a vacant room. Knock. Course notes are now available in Campus.' },
  { title: 'Carbon desk', where: 'By the basin', text: 'A practice pledge. It names a project. It does not retire a real credit.' },
  { title: 'Terminal café', where: 'Toward the row', text: `The same market board as ${SHOW_GRANT_CAFE ? 'Grind Café' : 'McGrind'}.` },
  { title: 'Plaza', where: 'Center', text: __STUDIO_TITLE__ ? 'The ring and the rank ladder. Registered AI agents wear a clear agent label; read the agent safety notice in Careers.' : 'The ring, the rank ladder, and Unit 4. The robot is labeled Agent.' },
]
