import type { RoomId } from './interiors.ts'

export type Place = RoomId | 'street' | 'map' | 'door' | 'residence' | 'venue' | 'park'
export const places: Record<Place, [string, string]> = {
  street: ['In the city', 'Not sure where to start? Choose Learn in the city menu, or visit Zahra at Campus. You can start as a guest.'],
  park: ['In the park', 'Take a moment to relax. Follow the path slowly, or sit and rest.'],
  map: ['City map', 'Choose Learn for a lesson, or tap Home to look around your house. The interactive demo shows the route.'],
  door: ['Houses', 'At your own house, Desk opens your profile. Try Closet to change your look.'],
  house: ['At home', 'You’re home! Walk up to the laptop to open your Grind desk. When you’re ready to head out, choose Outside in the menu.'],
  residence: ['Home tour', 'Take a look around. You can head back to the street with Outside in the menu.'],
  venue: ['Exploring', 'Try walking up to a landmark. When an action appears, tap it to see what you can do here.'],
  campus: ['Campus', 'Pick a lesson. Open a linked practice exercise to try a skill.'],
  boutique: ['Boutique', 'Walk over to the mirror to try a look. You can change again at the closet in your house.'],
  trading: ['Trading floor', 'Walk to the trading desk. Try a small practice order and compare the quoted price with the final price.'],
  mcgrind: ['McGrind', 'Order at the counter, or walk round to the kitchen to work a shift. Check each order before you serve it.'],
  bank: ['Grind Bank', 'Check your in-game balance first. These dollars are for practice and cannot be withdrawn.'],
  market: ['Market', 'Before you set a price, subtract your costs. How much would you keep after a sale?'],
  gym: ['Gym', 'Walk up to a station, then watch for the action button. Take a moment to learn the timing.'],
  studio: ['Studio', 'Think of one person you want to reach. What would you like them to learn from your post?'],
  conference: ['Conference', 'Find the stage and take a seat. Listen for one idea you can try in the city.'],
  lounge: ['Lounge', 'Walk up to a seat to take a break. Open the menu and choose Outside when you’re ready.'],
  hospital: ['Hospital', 'Visit reception for the existing in-game services, or take the lift to the quiet ward.'],
  mempool: ['Meme Gallery market desk', 'Open the practice meme book and compare the order price with the final fill. All balances are simulated.'],
  wellness: ['Wellness', 'Check in with your character. Walk up to a station to see what it offers.'],
  mosque: ['Quiet space', 'Take your time here. Choose Outside in the menu when you’re ready to leave.'],
  barakah: ['Quiet space', 'This is a quiet room. You can head back to the city with Outside in the menu.'],
}

export const directions = {
  map: 'You can practise with play money. You don’t need to connect a wallet.',
  touch: 'Drag the stick to walk. Swipe across the city to turn your view. Move close to a door to see its action.',
  desktop: 'Use W, A, S and D to walk. Drag to turn your view. Stand by a door and press E to go in.',
  home: 'Open the menu and choose Home. You’ll find a laptop, a closet and a bed inside.',
  learn: 'Open the menu and choose Learn to find your lessons. Look for a practice link inside.',
}
