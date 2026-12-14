// Copies the control bar (src/components/HubWidgets/ControlBar) into another
// app, or with --check fails when the app's copy differs from this one.
//
//   npm run sync:control-bar -- ../factory/frontend/src/components/ControlBar
//   npm run test:control-bar:sync -- ../factory/frontend/src/components/ControlBar
//
// The copy carries a banner naming this repository; the app imports
// ControlBar.jsx (which imports control-bar.css) and changes nothing in it.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join, resolve } from 'node:path'

const root = fileURLToPath(new URL('../', import.meta.url))
const source = join(root, 'src/components/HubWidgets/ControlBar')
const args = process.argv.slice(2)
const check = args.includes('--check')
const target = args.find(arg => arg !== '--check')
if (!target) {
  console.error('usage: sync-control-bar.mjs <app>/src/components/ControlBar [--check]')
  process.exit(2)
}
const destination = resolve(target)
const note = 'Copied from uug-ai/design (src/components/HubWidgets/ControlBar) by scripts/sync-control-bar.mjs.\n'
  + 'Do not edit it here: change it in the design repository and its Storybook, then sync.'
const files = {
  'ControlBar.jsx': `// ${note.replace('\n', '\n// ')}\n`,
  'ControlBar.d.ts': `// ${note.replace('\n', '\n// ')}\n`,
  'control-bar.css': `/* ${note.replace('\n', '\n   ')} */\n`,
}

const stale = []
if (!check) await mkdir(destination, { recursive: true })
for (const [name, banner] of Object.entries(files)) {
  const content = banner + await readFile(join(source, name), 'utf8')
  const path = join(destination, name)
  if (check) {
    const current = await readFile(path, 'utf8').catch(() => null)
    if (current !== content) stale.push(path)
  } else {
    await writeFile(path, content)
  }
}
if (stale.length > 0) {
  console.error(`Control bar out of sync with uug-ai/design:\n  ${stale.join('\n  ')}\nRun: npm run sync:control-bar -- ${target}`)
  process.exit(1)
}
console.log(check ? `Control bar in sync: ${destination}` : `Control bar copied to ${destination}`)
