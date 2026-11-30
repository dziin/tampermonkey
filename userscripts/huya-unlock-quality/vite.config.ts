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
    noframes: true,
  },
  server: {
    port: 20192,
    hmr: false,
  },
})
