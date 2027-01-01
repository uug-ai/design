// Scans a checkout of uug-ai/hub-frontend for where the design system is used.
//
//   node scripts/scan-hub-frontend-usage.mjs <path to hub-frontend>
//
// Writes src/components/usage.json, which build-catalog.mjs turns into a
// "Used in hub-frontend" section on each element's page and an overview page.
//
// hub-frontend links its widgets to this design system with one comment above
// the widget's @Component: `// design: HubSelect (https://design.uug.ai/...)`.
// From that the scan knows each element's widget and its selectors, then counts
// the templates that use those selectors. Nothing else in hub-frontend has to
// name the design system. It also lists:
//   - widgets without a design element (Hub-specific, not in Storybook yet),
//     ranked by how often they are used, as candidates to bring into the design;
//   - `design-candidate:` comments, UI built in a feature that waits for a
//     second use before it becomes a design element.
//
// The output holds no date or commit, so it only changes when usage changes.

import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const hubRoot = resolve(process.argv[2] || process.env.HUB_FRONTEND_DIR || '../hub-frontend')
const app = join(hubRoot, 'kerberos.ng', 'src', 'app')
const out = join(root, 'src', 'components', 'usage.json')

if (!existsSync(app)) {
  console.error(`No hub-frontend app at ${app}: pass the path to a hub-frontend checkout`)
  process.exit(1)
}

// V1 widgets: the interface customers run, and the one feature code imports.
// widgets-v2 is a restyled copy with the same selectors, so it is skipped to
// avoid counting every use twice.
const WIDGETS = join(app, 'shared', 'widgets')
const SKIP_DIRS = new Set(['node_modules', 'widgets-v2'])

function walk(dir, files = []) {
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) {
      if (!SKIP_DIRS.has(name)) walk(path, files)
    } else files.push(path)
  }
  return files
}

const rel = (path) => relative(app, path).split('\\').join('/')
const lineOf = (text, index) => text.slice(0, index).split('\n').length

// ------------------------------------------------------------ the widgets

// Every @Component in the widgets folder: its class, element selectors and,
// if any, the design element named in the comment just above it.
function readWidgets() {
  const widgets = []
  for (const file of walk(WIDGETS).filter((f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'))) {
    const text = readFileSync(file, 'utf8')
    let previous = 0
    for (const match of text.matchAll(/@Component\(\s*\{/g)) {
      // The comment block above this component, never reaching into the one before.
      const before = text.slice(previous, match.index).split('\n').slice(-15).join('\n')
      previous = match.index + match[0].length
      const design = [...before.matchAll(/\/\/\s*design:\s*([A-Za-z][\w-]*)/g)].pop()?.[1] || null
      const body = text.slice(match.index, match.index + 4000)
      const selector = /selector:\s*(['"`])([^'"`]+)\1/.exec(body)?.[2]
      const cls = /export\s+class\s+(\w+)/.exec(text.slice(match.index))?.[1]
      if (!selector || !cls) continue
      // Element selectors only (`SelectInput, selectinput, select-input`);
      // attribute selectors are directives, used in another way.
      const selectors = selector.split(',').map((s) => s.trim()).filter((s) => /^[A-Za-z][\w-]*$/.test(s))
      if (!selectors.length) continue
      widgets.push({ class: cls, file: rel(file), line: lineOf(text, match.index), selectors, design })
    }
  }
  return widgets
}

// -------------------------------------------------------------- templates

// Every template: the .html files and the inline `template:` of components.
// Specs are left out: a test host is not a use.
function readTemplates() {
  const templates = []
  for (const file of walk(app)) {
    if (file.endsWith('.html')) templates.push({ file: rel(file), text: readFileSync(file, 'utf8') })
    else if (file.endsWith('.ts') && !file.endsWith('.spec.ts')) {
      const text = readFileSync(file, 'utf8')
      for (const m of text.matchAll(/template:\s*`([\s\S]*?)`/g)) templates.push({ file: rel(file), text: m[1] })
    }
  }
  return templates
}

// The area of the app a file belongs to: `home/tasks/blocks/filter/x.html` is
// in `home/tasks`, `shared/widgets/modal/x.html` in `shared/widgets`.
const areaOf = (file) => file.split('/').slice(0, -1).slice(0, 2).join('/') || '(root)'

function usesOf(widget, templates) {
  const pattern = new RegExp(`<(?:${widget.selectors.map((s) => s.replace(/[-]/g, '\\-')).join('|')})(?=[\\s>/])`, 'g')
  const files = []
  for (const t of templates) {
    // A widget's own template does not use it.
    if (t.file.startsWith(widget.file.replace(/[^/]+$/, ''))) continue
    const count = [...t.text.matchAll(pattern)].length
    if (count) files.push({ file: t.file, count })
  }
  // Two inline templates of one .ts file count as one file.
  const merged = new Map()
  for (const f of files) merged.set(f.file, (merged.get(f.file) || 0) + f.count)
  const list = [...merged].map(([file, count]) => ({ file, count })).sort((a, b) => a.file.localeCompare(b.file))
  const areas = {}
  for (const f of list) areas[areaOf(f.file)] = (areas[areaOf(f.file)] || 0) + f.count
  return { total: list.reduce((sum, f) => sum + f.count, 0), areas: sortObject(areas), files: list }
}

const sortObject = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)))

// The comment after `design-candidate:`, over several lines, to its first sentence.
function purposeAt(text, from) {
  const rest = text.slice(from, from + 600)
  const end = rest.search(/-->|\*\//)
  const lines = (end < 0 ? rest : rest.slice(0, end)).split('\n')
  const kept = [lines[0]]
  // A // comment goes on while the next lines are // comments too.
  for (const line of lines.slice(1)) {
    const t = line.trim()
    if (end < 0 && !t.startsWith('//')) break
    if (!t) break
    kept.push(t)
  }
  const flat = kept.map((l) => l.trim().replace(/^(\/\/|\*)\s?/, '')).join(' ').replace(/\s+/g, ' ').trim()
  const sentence = /^(.*?[.:])(\s|$)/.exec(flat)?.[1] || flat
  return sentence.replace(/[.:]$/, '')
}

// `design-candidate: <what it is for>` comments, in any source file.
function readCandidates() {
  const candidates = []
  for (const file of walk(app).filter((f) => /\.(ts|html|scss)$/.test(f) && !f.endsWith('.spec.ts'))) {
    const text = readFileSync(file, 'utf8')
    for (const m of text.matchAll(/design-candidate:/g)) {
      candidates.push({ file: rel(file), line: lineOf(text, m.index), purpose: purposeAt(text, m.index + m[0].length) })
    }
  }
  return candidates
}

// ------------------------------------------------------------------- main

const widgets = readWidgets()
const templates = readTemplates()

// A widget without a comment of its own that is a part of a linked one
// (ModalBody of Modal, BlockHeader of Block, ActionsMenuItem of ActionsMenu)
// belongs to that element: same folder, or named after the linked widget.
const linkedWidgets = widgets.filter((w) => w.design)
const folder = (file) => file.replace(/[^/]+$/, '')
function ownerOf(widget) {
  return linkedWidgets.find((l) => folder(l.file) === folder(widget.file))
    || linkedWidgets.filter((l) => l.class.length >= 4 && widget.class.startsWith(l.class) && widget.class !== l.class)
      .sort((a, b) => b.class.length - a.class.length)[0]
}

const elements = {}
const unlinked = []
for (const widget of widgets) {
  const usage = usesOf(widget, templates)
  const entry = { class: widget.class, file: widget.file, line: widget.line, selectors: widget.selectors }
  const owner = widget.design ? null : ownerOf(widget)
  if (owner) {
    // Listed as a part; its uses come with the element's own.
    ;(elements[owner.design] ||= { widgets: [], parts: [], total: 0, areas: {}, files: [] }).parts.push({ ...entry, total: usage.total })
  } else if (widget.design) {
    const element = (elements[widget.design] ||= { widgets: [], parts: [], total: 0, areas: {}, files: [] })
    element.widgets.push(entry)
    element.total += usage.total
    for (const [area, count] of Object.entries(usage.areas)) element.areas[area] = (element.areas[area] || 0) + count
    element.files.push(...usage.files)
  } else {
    unlinked.push({ ...entry, ...usage })
  }
}
for (const element of Object.values(elements)) {
  element.areas = sortObject(element.areas)
  element.files.sort((a, b) => a.file.localeCompare(b.file))
}
unlinked.sort((a, b) => b.total - a.total || a.class.localeCompare(b.class))

const usage = {
  source: 'uug-ai/hub-frontend',
  note: 'Generated by scripts/scan-hub-frontend-usage.mjs. Paths are relative to kerberos.ng/src/app.',
  widgets: widgets.length,
  elements: sortObject(elements),
  unlinked,
  candidates: readCandidates(),
}
writeFileSync(out, `${JSON.stringify(usage, null, 2)}\n`)

const parts = Object.values(elements).reduce((sum, e) => sum + e.parts.length, 0)
console.log(`hub-frontend: ${widgets.length} widgets, ${linkedWidgets.length} linked to ${Object.keys(elements).length} design elements (+${parts} parts), ${unlinked.length} without one, ${usage.candidates.length} design candidates`)
console.log(`Wrote ${relative(root, out)}`)
