/**
 * Wait until an element matching `selector` appears in the DOM, or reject after `timeoutMs`.
 */
export function waitForElement<T extends Element = HTMLElement>(
  selector: string,
  timeoutMs = 10_000,
): Promise<T> {
  const existing = document.querySelector<T>(selector)
  if (existing) return Promise.resolve(existing)

  return new Promise((resolve, reject) => {
    const root = document.documentElement || document
    const timer = window.setTimeout(() => {
      observer.disconnect()
      reject(new Error(`Timed out waiting for element: ${selector}`))
    }, timeoutMs)

    const observer = new MutationObserver(() => {
      const target = document.querySelector<T>(selector)
      if (target) {
        window.clearTimeout(timer)
        observer.disconnect()
        resolve(target)
      }
    })

    observer.observe(root, { childList: true, subtree: true })
  })
}
