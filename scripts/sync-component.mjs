// Copies a distributed component into another app, or with --check fails
// when the app's copy differs from this one.
//
//   npm run sync:control-bar -- ../factory/frontend/src/components/ControlBar
//   npm run test:control-bar:sync -- ../factory/frontend/src/components/ControlBar
//   npm run sync:tooltip -- ../factory/frontend/src/components/Tooltip
//   npm run test:tooltip:sync -- ../factory/frontend/src/components/Tooltip
//   npm run sync:kpi-tile -- ../factory/frontend/src/components/KpiTile
//   npm run test:kpi-tile:sync -- ../factory/frontend/src/components/KpiTile
//   npm run sync:retention-input -- ../vault/frontend/src/components/RetentionInput
//   npm run test:retention-input:sync -- ../vault/frontend/src/components/RetentionInput
//
// Each copy carries a banner naming this repository; the app imports the .jsx
// (which imports its CSS) and changes nothing in it.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { join, resolve } from 'node:path'

const COMPONENTS = {
  'control-bar': { title: 'Control bar', dir: 'ControlBar', files: ['ControlBar.jsx', 'ControlBar.d.ts', 'control-bar.css'] },
  tooltip: { title: 'Tooltip', dir: 'Tooltip', files: ['Tooltip.jsx', 'Tooltip.d.ts', 'tooltip.css'] },
  'kpi-tile': { title: 'KPI tile', dir: 'KpiTile', files: ['KpiTile.jsx', 'KpiTile.d.ts', 'kpi-tile.css'] },
  'retention-input': { title: 'Retention input', dir: 'RetentionInput', files: ['RetentionInput.jsx', 'RetentionInput.d.ts', 'retention-input.css'] },
}

const root = fileURLToPath(new URL('../', import.meta.url))
const args = process.argv.slice(2)
const check = args.includes('--check')
const [name, target] = args.filter(arg => arg !== '--check')
const component = COMPONENTS[name]
if (!component || !target) {
  console.error(`usage: sync-component.mjs <${Object.keys(COMPONENTS).join('|')}> <app>/src/components/<Name> [--check]`)
  process.exit(2)
}
const source = join(root, 'src/components/HubWidgets', component.dir)
const destination = resolve(target)
const note = `Copied from uug-ai/design (src/components/HubWidgets/${component.dir}) by scripts/sync-component.mjs.\n`
  + 'Do not edit it here: change it in the design repository and its Storybook, then sync.'
const banner = file => file.endsWith('.css')
  ? `/* ${note.replace('\n', '\n   ')} */\n`
  : `// ${note.replace('\n', '\n// ')}\n`

const stale = []
if (!check) await mkdir(destination, { recursive: true })
for (const file of component.files) {
  const content = banner(file) + await readFile(join(source, file), 'utf8')
  const path = join(destination, file)
  if (check) {
    const current = await readFile(path, 'utf8').catch(() => null)
    if (current !== content) stale.push(path)
  } else {
    await writeFile(path, content)
  }
}
if (stale.length > 0) {
  console.error(`${component.title} out of sync with uug-ai/design:\n  ${stale.join('\n  ')}\nRun: npm run sync:${name} -- ${target}`)
  process.exit(1)
}
console.log(check ? `${component.title} in sync: ${destination}` : `${component.title} copied to ${destination}`)
