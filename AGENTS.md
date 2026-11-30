# Tampermonkey Userscripts

A collection of frequently used Tampermonkey userscripts.

## Structure

- `scripts/` — Node.js scripts and build helpers
- `userscripts/` — individual Tampermonkey userscripts
- `utils/` — shared utilities

## Commands

```sh
pnpm -F <id> dev   # develop one userscript
pnpm -F <id> build # build one userscript
pnpm build         # clean and build all userscripts to dist/
pnpm typecheck     # typecheck all
```
