export function firstCaseStage(passedInternet: boolean, casesClosed: number, optedOut: boolean, saved: boolean) {
  if (!passedInternet || optedOut || saved) return null
  return casesClosed >= 1 ? 'debrief' : 'briefing'
}
