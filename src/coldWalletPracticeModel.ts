// Fixed, intentionally non-chain data. Do not accept addresses or signatures.
export const demoFields = ['network', 'recipient', 'amount', 'fee'] as const
export type DemoField = typeof demoFields[number]
export type DemoScenario = 'matching' | 'recipientMismatch' | 'amountMismatch'
export const fieldLabels: Record<DemoField, string> = {
  network: 'Network', recipient: 'Recipient', amount: 'Amount', fee: 'Network fee',
}
export const phoneRequest: Readonly<Record<DemoField,string>> = {
  network: 'Demo Base', recipient: 'gd-demo:shop:01', amount: '3 DEMO', fee: '0.10 DEMO',
}
export type CompareState = { scenario: DemoScenario; checked: readonly DemoField[]; gate: 'compare' | 'retry' | 'reject' | 'ready' }
export const startCompare = (scenario: DemoScenario = 'matching'): CompareState => ({ scenario, checked: [], gate: 'compare' })
export function deviceValue(scenario: DemoScenario, field: DemoField, request = phoneRequest) {
  if (scenario === 'recipientMismatch' && field === 'recipient') return request.recipient === 'gd-demo:shop:02' ? 'gd-demo:shop:01' : 'gd-demo:shop:02'
  if (scenario === 'amountMismatch' && field === 'amount') return request.amount === '8 DEMO' ? '3 DEMO' : '8 DEMO'
  return request[field]
}
export function answerComparison(state: CompareState, field: DemoField, learnerSaysMatch: boolean, request = phoneRequest): CompareState {
  if (state.gate !== 'compare' || state.checked.includes(field)) return state
  const correct = deviceValue(state.scenario, field, request) === request[field]
  if (learnerSaysMatch !== correct) return { ...state, checked: [], gate: 'retry' }
  if (!correct) return { ...state, gate: 'reject' }
  const checked = [...state.checked, field]
  return { ...state, checked, gate: checked.length === demoFields.length ? 'ready' : 'compare' }
}
export function canApproveDemo(state: CompareState, request = phoneRequest) {
  return state.gate === 'ready' && demoFields.every(field =>
    state.checked.includes(field) && deviceValue(state.scenario, field, request) === request[field])
}
