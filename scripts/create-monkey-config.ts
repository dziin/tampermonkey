import { readFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { defineConfig, type ServerOptions } from 'vite'
import monkey, { type MonkeyUserScript } from 'vite-plugin-monkey'
import monkeyConfig from '../monkey.config.json' with { type: 'json' }

const { github, author, license } = monkeyConfig
const BASE_URL = `https://${github.user}.github.io/${github.repo}`
const REPO_URL = `https://github.com/${github.user}/${github.repo}`
const UTILS_DIR = resolve(import.meta.dirname, '../utils')

interface PluginPackageJson {
  name?: string
  version?: string
}

export interface CreateMonkeyConfigOptions {
  /** Pass import.meta.dirname from the plugin's vite.config.ts */
  dir: string
  /** Tampermonkey userscript metadata */
  userscript: MonkeyUserScript
  /** Vite dev server options */
  server?: ServerOptions
}

/** Build a standardized Vite + vite-plugin-monkey configuration for a userscript package. */
export function createMonkeyConfig({
  dir,
  userscript,
  server,
}: CreateMonkeyConfigOptions) {
  const pkgPath = resolve(dir, 'package.json')
  const { name: id, version } = JSON.parse(
    readFileSync(pkgPath, 'utf8'),
  ) as PluginPackageJson

  if (!id || !version) {
    throw new Error(`Missing "name" or "version" in ${pkgPath}`)
  }

  // Guard against copy-pasting a userscript folder without updating package.json `name`,
  // which would break homepageURL and overwrite another script's dist output
  const dirName = basename(dir)
  if (id !== dirName) {
    throw new Error(
      `Package name "${id}" in ${pkgPath} must match directory name "${dirName}"`,
    )
  }

  return defineConfig({
    ...(server ? { server } : {}),
    resolve: {
      alias: {
        '@utils': UTILS_DIR,
      },
    },
    plugins: [
      monkey({
        entry: resolve(dir, 'src/main.ts'),
        userscript: {
          namespace: REPO_URL,
          author,
          version,
          license,
          homepageURL: `${REPO_URL}/tree/main/userscripts/${id}`,
          supportURL: `${REPO_URL}/issues`,
          downloadURL: `${BASE_URL}/${id}.user.js`,
          updateURL: `${BASE_URL}/${id}.meta.js`,
          ...userscript,
        },
        build: {
          fileName: `${id}.user.js`,
          metaFileName: true,
        },
      }),
    ],
    build: {
      outDir: resolve(dir, '../../dist'),
      emptyOutDir: false,
      minify: false,
      rolldownOptions: {
        output: {
          topLevelVar: false,
        },
      },
    },
  })
}
