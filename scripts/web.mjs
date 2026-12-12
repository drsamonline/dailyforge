// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
/**
 * Run a Vite command for the web app from the repository root.
 *
 * SvelteKit resolves `src/app.html` and its build output from the process
 * working directory, so the command must run inside `apps/web`. We spawn Vite
 * through Node's own executable because a `.cmd` shim (with `shell: true`)
 * mangles paths that contain spaces, and a nested `pnpm` call inside a script
 * fails on the quoted npm-global shim on Windows.
 */
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const webRoot = join(repoRoot, 'apps', 'web')
const viteEntry = join(webRoot, 'node_modules', 'vite', 'bin', 'vite.js')

const [command = 'build', ...args] = process.argv.slice(2)

const result = spawnSync(process.execPath, [viteEntry, command, ...args], {
  cwd: webRoot,
  stdio: 'inherit',
})

if (result.error) {
  console.error(`failed to start vite: ${result.error.message}`)
  process.exit(1)
}

process.exit(result.status ?? 1)
