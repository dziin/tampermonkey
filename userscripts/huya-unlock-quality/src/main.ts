import { unsafeWindow } from 'vite-plugin-monkey/dist/client'

interface HuyaBitrateData {
  status: number
}

interface HuyaJQueryCollection {
  length: number
  children(selector?: string): HuyaJQueryCollection
  first(): HuyaJQueryCollection
  hasClass(className: string): boolean
  each(
    callback: (this: HTMLElement, index: number, element: HTMLElement) => void,
  ): HuyaJQueryCollection
  data(key: 'data'): HuyaBitrateData | undefined
  click(): HuyaJQueryCollection
}

type HuyaJQuery = (selector: string | HTMLElement) => HuyaJQueryCollection

interface HuyaWindow extends Window {
  $?: HuyaJQuery
}

const MAX_ATTEMPTS = 10
const RETRY_DELAY_MS = 1000

function unlock(): boolean {
  // Fallback to window in dev mode where unsafeWindow can be undefined under MV3;
  // keeping the unsafeWindow import preserves `// @grant unsafeWindow` in production builds
  const pageWindow = (unsafeWindow ?? window) as HuyaWindow
  const $ = pageWindow.$
  if (typeof $ !== 'function') return false

  const $resolutionList = $('.player-videotype-list')
  // Quality options are ordered from highest to lowest
  const $best = $resolutionList.children().first()
  if ($best.length === 0) return false

  // Locked options (logged-out or QR-scanning cases) contain `.bitrate-right-btn`;
  // resetting their jQuery data `status = 0` bypasses Huya's click lock
  const $lockedList = $resolutionList.children(':has(> .bitrate-right-btn)')
  $lockedList.each(function () {
    const itemData = $(this).data('data')
    if (itemData) itemData.status = 0
  })

  // Still auto-select the first option even when nothing is locked (e.g. replays or logged-in sessions)
  if (!$best.hasClass('on')) $best.click()

  return true
}

function startDetection(): void {
  let attempts = 0

  const onVisibilityChange = (): void => {
    if (document.hidden) return
    document.removeEventListener('visibilitychange', onVisibilityChange)
    detect()
  }

  const detect = (): void => {
    if (unlock() || attempts >= MAX_ATTEMPTS) return

    // Huya defers player initialization in background tabs; pause retries until visible
    // so MAX_ATTEMPTS is not exhausted before switching to the tab
    if (document.hidden) {
      document.addEventListener('visibilitychange', onVisibilityChange)
      return
    }

    attempts += 1
    window.setTimeout(detect, RETRY_DELAY_MS)
  }

  detect()
}

startDetection()
