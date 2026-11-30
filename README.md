# Tampermonkey Userscripts

A personal Tampermonkey userscript monorepo powered by **pnpm Workspace + TypeScript + vite-plugin-monkey**.

## Userscripts

| Name | Description | Install |
| :--- | :--- | :---: |
| Unlock Huya High-Resolution Quality | Unlock Huya high-resolution video quality and auto-select the highest option | [Install](https://dziin.github.io/tampermonkey/huya-unlock-quality.user.js) |

## Quick Start

```sh
pnpm install
pnpm -F <id> dev   # develop one userscript
pnpm -F <id> build # build one userscript
pnpm build         # clean and build all userscripts to dist/
pnpm typecheck     # typecheck all
```
