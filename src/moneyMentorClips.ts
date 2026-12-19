// Original English mentor clips for the existing What money is course.
// The pre-existing four checks stay anchored exactly as authored: [1, 0, 1, 6].
type MoneySegment = Readonly<{ file:string; label:string; start:number; end?:number; quizAt:number; previous:number; part:'exchange'|'price'|'budget' }>
const EXCHANGE:MoneySegment={file:'/demo/campus-money-exchange.mp4',label:'Zahra demonstrates paying with cash',start:0,quizAt:0,previous:0,part:'exchange'}
const PRICE:MoneySegment={file:'/demo/campus-money-price-and-savings.mp4',label:'Zahra compares a price tag and money set aside',start:0,quizAt:1,previous:0,part:'price'}
const BUDGET:MoneySegment={file:'/demo/campus-money-budget.mp4',label:'Zahra works through income, costs and buying power',start:0,quizAt:6,previous:1,part:'budget'}
const chapterStarts=[0,11.87,17.05,29.45,45.25] as const
export function moneyMentorClip(at:number): MoneySegment|undefined {
 if(at===0)return EXCHANGE
 if(at===1)return PRICE
 if(at>=2&&at<=6)return {...BUDGET,start:chapterStarts[at-2]!,previous:at===2?1:at-1}
}
