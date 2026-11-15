/** One observer for all decorative loops; scrolling does not trigger React renders. */
const elements = new Map<HTMLElement, boolean>()
let observer: IntersectionObserver | null = null
function update(element: HTMLElement, visible: boolean) { element.dataset.motionActive = String(visible && !document.hidden) }
function visibility() { for (const [element, visible] of elements) update(element, visible) }

export function observeMotion(element: HTMLElement): () => void {
  if (!elements.size) {
    observer = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver(entries => {
      for (const entry of entries) { const node = entry.target as HTMLElement; if (elements.has(node)) { elements.set(node, entry.isIntersecting); update(node, entry.isIntersecting) } }
    })
    document.addEventListener('visibilitychange', visibility)
  }
  elements.set(element, !observer); update(element, !observer); observer?.observe(element)
  return () => {
    observer?.unobserve(element); elements.delete(element)
    if (!elements.size) { observer?.disconnect(); observer = null; document.removeEventListener('visibilitychange', visibility) }
  }
}
