import { createMonkeyConfig } from '../../scripts/create-monkey-config.ts'

export default createMonkeyConfig({
  dir: import.meta.dirname,
  userscript: {
    name: {
      '': 'Unlock Huya High-Resolution Quality',
      'zh-CN': '解锁虎牙高分辨率画质',
    },
    description: {
      '': 'Unlock Huya high-resolution video quality and automatically select the highest option.',
      'zh-CN': '解锁虎牙高分辨率画质并自动切换至最高清晰度。',
    },
    match: ['*://*.huya.com/*'],
    icon: 'https://www.google.com/s2/favicons?sz=64&domain=huya.com',
    'run-at': 'document-end',
    // Skip sub-iframes, which enforce strict CSP (`script-src 'self'`) and do not host the player
    noframes: true,
  },
  server: {
    // Huya's CSP (`script-src` / `connect-src`) whitelists http://127.0.0.1:20192,
    // allowing vite-plugin-monkey dev injection without disabling CSP
    port: 20192,
    // Huya's CSP blocks ws://127.0.0.1:20192, so Vite HMR WebSocket cannot connect;
    // refresh the page manually after edits
    hmr: false,
  },
})
