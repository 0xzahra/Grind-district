// All figures are fictional business-training dollars. No wallet or save changes.
export const SHIFTS = [
  { name:'Lunch rush', customers:12, unitCost:2, fixed:6, openingStock:3, limit:12,
    note:'The campus break brings twelve customers at $4. The verified supplier’s cost is $2 per serving. Three servings remain.', invoice:'The supplier name matches the official receipt. A message asking for advance crypto payment is not on that receipt.' },
  { name:'Rainy afternoon', customers:8, unitCost:2, fixed:4, openingStock:2, limit:8,
    note:'Eight customers are expected at $4. The verified supplier charges $2 per serving. Two servings remain.', invoice:'The receipt shows no delivery fee. A message claiming a sudden online-only handling fee is unverified.' },
  { name:'Evening event', customers:15, unitCost:3, fixed:7, openingStock:4, limit:14,
    note:'Fifteen customers are expected at $4, but equipment can prepare only fourteen meals. Verified cost is $3 per serving. Four remain.', invoice:'The event organizer confirms the booking by the official contact. The unsolicited changed-bank-account message is not verified.' },
] as const
export type ShiftIndex=0|1|2
export function managerResult(index:ShiftIndex, restock:number, price:number, verified:boolean) {
  const s=SHIFTS[index]
  const buy=Number.isInteger(restock)?Math.max(0,Math.min(12,restock)):0
  const unit=price===3||price===5?price:4
  const demand=Math.max(0,s.customers+(4-unit)*3)
  const available=s.openingStock+buy
  const sold=Math.min(demand,s.limit,available)
  const waste=available-sold
  const revenue=sold*unit
  const costs=available*s.unitCost+s.fixed
  const net=revenue-costs
  return {sold,demand,waste,revenue,costs,net,unserved:demand-sold,safe:verified,
    sound:verified&&net>=0&&waste<=2&&demand-sold<=2}
}
