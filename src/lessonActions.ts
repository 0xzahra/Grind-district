// One disclosure for optional tools in the Campus and Life Skills players.
export function lessonActions(root: HTMLElement, pause: () => void) {
  const tools = document.createElement('details')
  tools.className = 'st-more st-tools'
  const title = document.createElement('summary')
  title.textContent = 'Lesson tools'
  tools.append(title)
  tools.ontoggle = () => {
    if (!tools.open) return
    pause()
    title.scrollIntoView({ block: 'nearest' })
  }
  root.append(tools)
  return tools
}
