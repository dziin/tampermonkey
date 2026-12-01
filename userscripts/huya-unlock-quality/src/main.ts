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
  // Locked options, including logged-out and QR-scanning cases
  const $lockedList = $resolutionList.children(':has(> .bitrate-right-btn)')
  // Unlocked options
  const $unlockedList = $resolutionList.children(
    ':not(:has(> .bitrate-right-btn))',
  )
  const needsUnlock = $lockedList.length > 0
  // Select the highest resolution quality
  const $best = (needsUnlock ? $lockedList : $unlockedList).first()
  if ($best.length === 0) return false

  const isSelected = $best.hasClass('on')

  if (needsUnlock) {
    // Make locked options clickable
    $lockedList.each(function () {
      const itemData = $(this).data('data')
      if (itemData) itemData.status = 0
    })
  }

  if (!isSelected) $best.click()

  return true
}

function startDetection(): void {
  let attempts = 0

  const detect = (): void => {
    if (unlock() || attempts >= MAX_ATTEMPTS) return

    attempts += 1
    window.setTimeout(detect, RETRY_DELAY_MS)
  }

  detect()
}

startDetection()
