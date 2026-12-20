// Builds the agent catalog: what already exists in the design system, so a
// coding agent can check whether an element fits before designing a new one.
//
//   public/catalog/index.md        one line per element: what it is, when to use it
//   public/catalog/<element>.md    props, allowed values, states, Storybook, source
//   public/catalog/catalog.json    the same data for scripts
//   public/catalog/emails/*.html   generated email templates (and .txt)
//   public/llms.txt                the index with absolute links
//
// Summaries come from src/components/catalog.json, or else from the first
// sentence of the comment above a component's function.

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { createServer } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'catalog')
const SITE = 'https://design.uug.ai'
const SOURCE = 'https://github.com/uug-ai/design/blob/main'

const HUB = 'src/components/HubWidgets'
const ISO = 'src/components/IsoIllustration'
const EMAILS = 'src/components/Emails'
// Every component file of HubWidgets (examples.tsx holds the story examples,
// not components) and every stylesheet next to them, so a new file is
// catalogued without being listed here; the catalog test checks that each
// exported Hub component ends up in it.
const hubFiles = readdirSync(join(root, HUB)).sort()
const COMPONENT_FILES = hubFiles.filter((f) => f.endsWith('.tsx') && f !== 'examples.tsx').map((f) => `${HUB}/${f}`)
  .concat(`${ISO}/component.tsx`)
const CSS_FILES = hubFiles.filter((f) => f.endsWith('.css')).map((f) => `${HUB}/${f}`)
  .concat(`${ISO}/component.css`)

const EMAIL_SERVICES = {
  notification: { name: 'hub-pipeline-notification', placeholders: /\{\{\s*([a-zA-Z_]+)\s*\}\}/g, syntax: '`{{name}}`, which hub-pipeline-notification fills' },
  license: { name: 'hub-license', placeholders: /\$([a-z_]+)/g, syntax: '`$name`, which hub-license fills with Python string.Template (`$$` is a literal `$`)' },
}

const read = (file) => readFileSync(join(root, file), 'utf8')
const summaries = JSON.parse(read('src/components/catalog.json'))
// Where hub-frontend uses each element: written by scan-hub-frontend-usage.mjs
// (a nightly workflow); the catalog builds without it.
const USAGE_FILE = 'src/components/usage.json'
const usage = existsSync(join(root, USAGE_FILE)) ? JSON.parse(read(USAGE_FILE)) : null
const HUB_FRONTEND = 'https://github.com/uug-ai/hub-frontend/blob/main/kerberos.ng/src/app'
const hubLink = (file, line) => `[${file}${line ? `#L${line}` : ''}](${HUB_FRONTEND}/${file}${line ? `#L${line}` : ''})`
const MAX_FILES = 40
const sourceUrl = (file, line) => `${SOURCE}/${file}${line ? `#L${line}` : ''}`
const lineOf = (text, index) => text.slice(0, index).split('\n').length
const firstSentence = (text) => {
  const flat = text.replace(/\s+/g, ' ').trim()
  const end = flat.search(/[.!?](\s|$)/)
  return end > 0 ? flat.slice(0, end + 1) : flat
}

// ------------------------------------------------------------- components

function commentBefore(sf, node) {
  const text = sf.getFullText()
  return (ts.getLeadingCommentRanges(text, node.getFullStart()) || [])
    .map((r) => text.slice(r.pos, r.end))
    .map((c) => c.replace(/^\/\*\*?|\*\/$/g, '').split('\n').map((l) => l.replace(/^\s*(\/\/+|\*)\s?/, '').trim()).filter(Boolean).join(' '))
    .join(' ')
    .trim()
}

function readComponents(file) {
  const text = read(file)
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const localTypes = new Map()
  const exportedDefault = new Set()
  sf.forEachChild((node) => {
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) localTypes.set(node.name.text, node)
    if (ts.isExportAssignment(node) && ts.isIdentifier(node.expression)) exportedDefault.add(node.expression.text)
  })
  const found = []
  sf.forEachChild((node) => {
    if (!ts.isFunctionDeclaration(node) || !node.name || !/^[A-Z]/.test(node.name.text)) return
    const exported = node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) || exportedDefault.has(node.name.text)
    if (!exported) return
    const param = node.parameters[0]
    const defaults = new Map()
    if (param && ts.isObjectBindingPattern(param.name)) {
      for (const el of param.name.elements) {
        if (el.initializer && !el.dotDotDotToken) defaults.set((el.propertyName || el.name).getText(sf), el.initializer.getText(sf))
      }
    }
    const props = []
    const extend = []
    const values = new Map()
    const noteValues = (type) => {
      // A prop typed with a local union of literals: list its values.
      for (const ref of type.getText(sf).match(/\b[A-Z]\w+\b/g) || []) {
        const decl = localTypes.get(ref)
        if (decl && ts.isTypeAliasDeclaration(decl) && ts.isUnionTypeNode(decl.type)) values.set(ref, decl.type.getText(sf).replace(/\s+/g, ' '))
      }
      // Imported variant types (HubBadgeTone and the like) come from other files.
      for (const ref of type.getText(sf).match(/\bHub\w+(Tone|Variant)\b/g) || []) if (!values.has(ref)) values.set(ref, undefined)
    }
    const members = (list) => {
      for (const m of list) {
        if (!ts.isPropertySignature(m) || !m.name) continue
        const name = m.name.getText(sf)
        if (m.type) noteValues(m.type)
        props.push({
          name,
          type: m.type ? m.type.getText(sf).replace(/\s+/g, ' ') : 'unknown',
          required: !m.questionToken,
          default: defaults.get(name),
          note: commentBefore(sf, m) || undefined,
        })
      }
    }
    const collect = (type) => {
      if (!type) return
      if (ts.isTypeLiteralNode(type)) members(type.members)
      else if (ts.isIntersectionTypeNode(type)) type.types.forEach(collect)
      else if (ts.isTypeReferenceNode(type) && localTypes.has(type.typeName.getText(sf))) {
        const decl = localTypes.get(type.typeName.getText(sf))
        if (ts.isInterfaceDeclaration(decl)) members(decl.members)
        else collect(decl.type)
      } else extend.push(type.getText(sf).replace(/\s+/g, ' '))
    }
    collect(param?.type)
    const body = node.getText(sf)
    found.push({
      kind: 'component',
      name: node.name.text,
      file,
      line: lineOf(text, node.getStart(sf)),
      comment: commentBefore(sf, node),
      props,
      extends: extend,
      values,
      classes: [...new Set(body.match(/\b(?:hub|iso)-[a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9-]+)?\b/g) || [])]
        .filter((c) => !c.endsWith('-'))
        .sort(),
      body,
    })
  })
  return found
}

// Allowed values of variant types imported from another file.
function typeValues(name) {
  for (const file of COMPONENT_FILES) {
    const m = new RegExp(`export type ${name}\\s*=\\s*([^\\n]+)`).exec(read(file))
    if (m) return m[1].trim()
  }
  return undefined
}

function cssFilesFor(classes) {
  const files = CSS_FILES.filter((f) => classes.some((c) => new RegExp(`\\.${c.replace(/[-_]/g, '\\$&')}\\b`).test(read(f))))
  return files
}

// ---------------------------------------------------------------- stories

const sanitize = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const storyName = (key) => key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2').replace(/_/g, ' ')
const storyUrl = (title, key) => `${SITE}/storybook/?path=/story/${sanitize(title)}--${sanitize(storyName(key))}`
const docsUrl = (title) => `${SITE}/storybook/?path=/docs/${sanitize(title)}--docs`

function readStories(dir) {
  const files = []
  // V2 (HubWidgets/V2) is a design-review preview with its own widgets, some named like the catalog's
  // (HubStatus, HubButton); it is not part of the catalog, so its stories must not stand in for them.
  const walk = (d) => {
    for (const entry of readdirSync(join(root, d), { withFileTypes: true })) {
      if (entry.isDirectory()) { if (entry.name !== 'V2') walk(`${d}/${entry.name}`) }
      else if (entry.name === 'stories.tsx') files.push(`${d}/${entry.name}`)
    }
  }
  walk(dir)
  return files.sort().map((file) => {
    const text = read(file)
    const title = /\btitle:\s*'([^']+)'/.exec(text)?.[1]
    return {
      file,
      text,
      title,
      url: title ? docsUrl(title) : undefined,
      description: /\bcomponent:\s*'((?:[^'\\]|\\.)*)'/.exec(text)?.[1]?.replace(/\\'/g, "'") || '',
      component: /^\s*component:\s*([A-Z]\w*)/m.exec(text)?.[1],
      imports: [...text.matchAll(/import\s*\{([^}]*)\}\s*from\s*'\.\.\/[^']+'/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().replace(/^type\s+/, '')).filter(Boolean)),
      stories: [...text.matchAll(/^export const (\w+)\s*:\s*Story\b/gm)].map((m) => ({ key: m[1], name: storyName(m[1]), url: title ? storyUrl(title, m[1]) : undefined })),
    }
  }).filter((s) => s.title)
}

// Which Storybook groups show a component, best first: the group it is the
// subject of; a group whose subject is an example (examples.tsx) using it;
// then groups that borrow it, directly or through an example.
function storiesFor(component, stories, examples) {
  const subject = stories.filter((s) => s.component === component.name)
  if (subject.length) return subject
  const usedBy = new Set(examples.filter((e) => new RegExp(`<${component.name}[\\s/>]`).test(e.body)).map((e) => e.name))
  const viaExample = stories.filter((s) => usedBy.has(s.component))
  const borrowed = stories.filter((s) => !viaExample.includes(s) && (s.imports.includes(component.name) || s.imports.some((i) => usedBy.has(i))))
  return [...viaExample, ...borrowed]
}

function readExamples() {
  const text = read(`${HUB}/examples.tsx`)
  return text.split(/^export function /m).slice(1).map((chunk) => ({ name: /^(\w+)/.exec(chunk)[1], body: chunk }))
}

// ----------------------------------------------------------------- emails

async function readEmails(stories) {
  const server = await createServer({
    root, configFile: false, logLevel: 'error', appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    const mod = await server.ssrLoadModule(`/${EMAILS}/emails.ts`)
    const kinds = [
      ...Object.keys(mod.NOTIFICATION_EMAILS).map((key) => [key, 'notification']),
      ...Object.keys(mod.LICENSE_EMAILS).map((key) => [key, 'license']),
    ]
    return kinds.map(([key, kind]) => {
      const email = mod.EMAILS[key]
      const service = EMAIL_SERVICES[kind]
      const html = mod.emailHtml(email)
      const text = mod.emailText(email)
      const story = stories.find((s) => s.title !== 'Emails/Overview' && s.text.includes(`'${key}'`))
      return {
        kind: 'email',
        name: `email-${key.replace(/_/g, '-')}`,
        key,
        group: 'Emails',
        summary: `${email.title}. Subject "${email.subject}"; sent by ${service.name}.`,
        service,
        subject: email.subject,
        category: mod.CATEGORIES[email.category].label,
        figure: mod.figureUrl(email.figure),
        placeholders: [...new Set([...`${email.subject}\n${html}\n${text}`.matchAll(service.placeholders)].map((m) => m[1]))].sort(),
        storybook: story ? [{ title: story.title, url: story.url }] : [],
        html,
        text,
        source: sourceUrl(`${EMAILS}/emails.ts`, lineOf(read(`${EMAILS}/emails.ts`), read(`${EMAILS}/emails.ts`).search(new RegExp(`^\\s+'?${key}'?: \\{`, 'm')))),
      }
    })
  } finally {
    await server.close()
  }
}

// ---------------------------------------------------------- illustrations

function readFigures(stories) {
  const text = read(`${ISO}/figures.ts`)
  const names = JSON.parse(`[${/ISO_FIGURE_NAMES: IsoFigure\[\] = \[([\s\S]*?)\]/.exec(text)[1].replace(/'/g, '"').replace(/,\s*$/, '')}]`)
  const story = stories.find((s) => s.title === 'Components/Illustrations')
  const figureStory = new Map()
  if (story) {
    const defaultFigure = /args:\s*\{\s*figure:\s*'([^']+)'/.exec(story.text)?.[1]
    for (const block of story.text.split(/^export const /m).slice(1)) {
      const key = /^(\w+)/.exec(block)[1]
      const figure = /figure:\s*'([^']+)'/.exec(block)?.[1] || (block.includes('tutorial-') || /Tutorial/.test(key) ? 'tutorial-' : !/figure/.test(block) ? defaultFigure : undefined)
      if (figure && !figureStory.has(figure)) figureStory.set(figure, key)
    }
  }
  const mapBlock = /const FIGURES[^{]*\{([\s\S]*?)\n\}/.exec(text)
  return names.map((figure) => {
    const entry = new RegExp(`^\\s*'?${figure}'?(?::\\s*(\\w+))?,`, 'm').exec(mapBlock[1])
    const ident = entry?.[1] || figure
    const at = text.search(new RegExp(`^(?:function ${ident}\\b|const ${ident}\\s*=)`, 'm'))
    const key = figureStory.get(figure) || (figure.startsWith('tutorial-') ? figureStory.get('tutorial-') : undefined)
    return {
      kind: 'illustration',
      name: `iso-${figure}`,
      figure,
      group: 'Illustrations',
      summary: summaries.illustrations[figure],
      storybook: story ? [key ? { title: `${story.title} › ${storyName(key)}`, url: storyUrl(story.title, key) } : { title: story.title, url: story.url }] : [],
      source: sourceUrl(`${ISO}/figures.ts`, at >= 0 ? lineOf(text, at) : undefined),
    }
  })
}

// ------------------------------------------------------------------ pages

const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')
const code = (s) => `\`${s}\``

function themeTokens() {
  const css = read(`${HUB}/widgets.css`)
  const block = (selector) => {
    const start = css.indexOf(`${selector} {`)
    if (start < 0) return new Map()
    return new Map([...css.slice(start, css.indexOf('}', start)).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
  }
  const dark = block(".hub-widgets[data-hub-theme='dark']")
  return [...block('.hub-widgets')].filter(([name]) => !name.endsWith('-hsl')).map(([name, value]) => [name, value, dark.get(name)])
}

function componentPage(c) {
  const lines = [`# ${c.name}`, '', c.summary || '_No summary yet._', '']
  lines.push(`- **Group:** ${c.group}`)
  if (c.storybook.length) lines.push(`- **Storybook:** ${c.storybook.map((s) => `[${s.title}](${s.url})`).join(', ')}${c.via ? ` (shown as part of ${c.via})` : ''}`)
  else lines.push('- **Storybook:** no story yet')
  lines.push(`- **Source:** [${c.file}#L${c.line}](${sourceUrl(c.file, c.line)})`)
  if (c.classes.length) {
    const css = cssFilesFor(c.classes)
    lines.push(`- **CSS classes:** ${c.classes.map(code).join(', ')}${css.length ? `, styled in ${css.map((f) => `[${f.split('/').pop()}](${sourceUrl(f)})`).join(' and ')}` : ''}`)
  }
  if (c.name !== 'HubTheme' && c.file.startsWith(HUB)) lines.push('- Renders inside [HubTheme](HubTheme.md), which supplies the tokens and styles.')
  lines.push('')
  if (c.props.length) {
    lines.push('## Props', '', '| Prop | Type | Default | Notes |', '| --- | --- | --- | --- |')
    for (const p of c.props) lines.push(`| ${code(p.name)}${p.required ? ' (required)' : ''} | ${code(cell(p.type))} | ${p.default ? code(cell(p.default)) : '—'} | ${cell(p.note)} |`)
    lines.push('')
  }
  if (c.extends.length) lines.push(`Also accepts ${c.extends.map(code).join(', ')}.`, '')
  const values = [...c.values].map(([name, value]) => [name, value || typeValues(name)]).filter(([, value]) => value)
  if (values.length) {
    lines.push('## Allowed values', '')
    for (const [name, value] of values) lines.push(`- ${code(name)}: ${code(value)}`)
    lines.push('')
  }
  if (c.name === 'HubTheme') {
    lines.push('## Tokens', '', '| Token | Light | Dark |', '| --- | --- | --- |')
    for (const [name, light, dark] of themeTokens()) lines.push(`| ${code(name)} | ${code(cell(light))} | ${dark ? code(cell(dark)) : 'same'} |`)
    lines.push('', 'Hub is set in Inter.', '')
  }
  for (const s of c.storybook) {
    lines.push(`## Storybook: ${s.title}`, '')
    if (s.stories.length) lines.push(`States: ${s.stories.map((st) => `[${st.name}](${st.url})`).join(' · ')}`, '')
    if (s.description) lines.push(s.description, '')
  }
  lines.push(...usageSection(c.name))
  return lines.join('\n')
}

// Where hub-frontend uses the element, so a change here shows which pages it
// reaches. Found through the `// design: <Name>` comment on the widget.
function usageSection(name) {
  if (!usage) return []
  const e = usage.elements[name]
  if (!e) {
    return ['## Used in hub-frontend', '',
      `No hub-frontend widget names this element yet (a \`// design: ${name}\` comment above its @Component). See [hub-frontend usage](hub-frontend-usage.md).`, '']
  }
  const lines = ['## Used in hub-frontend', '']
  for (const w of e.widgets) lines.push(`- **Widget:** \`${w.class}\` (${w.selectors.map((x) => `\`<${x}>\``).join(', ')}), ${hubLink(w.file, w.line)}`)
  if (e.parts.length) lines.push(`- **Parts:** ${e.parts.map((p) => `\`${p.class}\` (${p.total})`).join(', ')}`)
  lines.push(`- **Uses:** ${e.total} in ${e.files.length} file${e.files.length === 1 ? '' : 's'}`, '')
  if (!e.total) return lines
  lines.push('| Area | Uses |', '| --- | --- |')
  for (const [area, count] of Object.entries(e.areas)) lines.push(`| ${code(area)} | ${count} |`)
  lines.push('', 'Files:', '')
  for (const f of e.files.slice(0, MAX_FILES)) lines.push(`- ${hubLink(f.file)}${f.count > 1 ? ` (${f.count})` : ''}`)
  if (e.files.length > MAX_FILES) lines.push(`- and ${e.files.length - MAX_FILES} more (all in [hub-frontend-usage.json](hub-frontend-usage.json))`)
  lines.push('')
  return lines
}

// The overview: every element by its uses, the widgets that have no design
// element yet (candidates to bring into the design, most used first) and the
// design-candidate comments.
function usagePage(entries) {
  const names = new Set(entries.map((e) => e.name))
  const elements = Object.entries(usage.elements).sort(([, a], [, b]) => b.total - a.total)
  const missing = entries.filter((e) => e.kind === 'component' && !usage.elements[e.name])
  const lines = [
    '# Design system usage in hub-frontend', '',
    `How [uug-ai/hub-frontend](https://github.com/uug-ai/hub-frontend) uses the design system: ${usage.widgets} widgets, ${elements.length} of them linked to a design element by a \`// design: <Name>\` comment above their @Component, ${usage.unlinked.length} without one. Uses are counted in the templates (\`.html\` and inline). Written nightly by \`scripts/scan-hub-frontend-usage.mjs\`; the data is in [hub-frontend-usage.json](hub-frontend-usage.json).`, '',
    '## Elements by use', '', '| Element | Widget | Uses | Files |', '| --- | --- | --- | --- |',
  ]
  for (const [name, e] of elements) {
    lines.push(`| ${names.has(name) ? `[${name}](${name}.md)` : name} | ${e.widgets.map((w) => code(w.class)).join(', ')} | ${e.total} | ${e.files.length} |`)
  }
  lines.push('')
  if (missing.length) {
    lines.push('## Elements without a hub-frontend widget', '', 'In the design system, but no widget names them.', '')
    for (const e of missing) lines.push(`- [${e.name}](${e.name}.md)`)
    lines.push('')
  }
  lines.push('## Widgets without a design element', '',
    'Hub widgets that are not in the design system yet, most used first: the first candidates to bring into Storybook. Once one is, add the `// design: <Name>` comment above the widget.', '',
    '| Widget | Uses | Files | Areas | Source |', '| --- | --- | --- | --- | --- |')
  for (const w of usage.unlinked) {
    const areas = Object.entries(w.areas).sort(([, a], [, b]) => b - a).slice(0, 3).map(([a, n]) => `${a} (${n})`).join(', ')
    lines.push(`| ${code(w.class)} | ${w.total} | ${w.files.length} | ${areas || '—'} | ${hubLink(w.file, w.line)} |`)
  }
  lines.push('')
  lines.push('## Design candidates', '',
    'UI built in a feature and marked `design-candidate:`, waiting for a second use before it becomes a design element. Before building something new, check whether one of these fits.', '')
  if (!usage.candidates.length) lines.push('None.')
  for (const c of usage.candidates) lines.push(`- ${c.purpose || '(no purpose given)'}: ${hubLink(c.file, c.line)}`)
  lines.push('')
  return lines.join('\n')
}

function illustrationPage(f) {
  return [
    `# Illustration: ${f.figure}`, '',
    f.summary || '_No summary yet._', '',
    `- **Group:** Illustrations`,
    `- **Storybook:** ${f.storybook.map((s) => `[${s.title}](${s.url})`).join(', ') || 'no story yet'}`,
    `- **Source:** [${ISO}/figures.ts](${f.source})`,
    `- **Use:** ${code(`<IsoIllustration figure="${f.figure}" />`)} in React ([IsoIllustration](IsoIllustration.md)), or ${code(`renderIsoSvg('${f.figure}', id)`)} for the SVG string, which the Angular Hub frontend reuses.`,
    '',
  ].join('\n')
}

function emailPage(e) {
  return [
    `# Email: ${e.key}`, '',
    e.summary, '',
    `- **Service:** ${e.service.name}, template ${code(e.key)}`,
    `- **Subject:** ${e.subject}`,
    `- **Category:** ${e.category}`,
    `- **Placeholders:** ${e.placeholders.map(code).join(', ') || 'none'}, written as ${e.service.syntax}`,
    `- **Illustration:** ${e.figure}`,
    `- **Storybook:** ${e.storybook.map((s) => `[${s.title}](${s.url})`).join(', ') || 'no story yet'}`,
    `- **Templates:** [emails/${e.key}.html](emails/${e.key}.html) and [emails/${e.key}.txt](emails/${e.key}.txt), generated from [emails.ts](${e.source})`,
    '',
    'The HTML is table-based with inline styles, for email clients; its only external stylesheet is the Inter/Outfit web font, with fallbacks.',
    '',
    '## Text version', '', '```text', e.text.trim(), '```', '',
  ].join('\n')
}

const GROUP_ORDER = ['Setup', 'Buttons', 'Forms', 'Selection', 'Feedback', 'Surfaces', 'Modal', 'Menus', 'Navigation', 'Date and time', 'Scheduling', 'Data', 'Notifications']

function index(entries, link) {
  const lines = [
    '# UUG.AI design system catalog',
    '',
    `Every element of the design system ([Storybook](${SITE}/storybook/)), one line each: check here whether one already fits before designing something new. Each links to a page with its props, allowed values, states, Storybook stories and source.`,
    '',
    'The components are the React reference for the Hub UI. In another stack, such as the Angular Hub frontend or a mail service, build from the page and the source, keeping the class names, tokens and states.',
    '',
    '## Reuse, adjust or add',
    '',
    '1. **Reuse** an element when its purpose matches and its props cover the need. Composing elements into something new is reuse.',
    '2. **Adjust** an element (a variant, prop or state) when its purpose and structure stay the same and only its look or content changes. Existing uses must keep working. A change to its structure or behaviour makes a new element.',
    '3. **Add** an element only once a second place needs it. The first time, build it in the feature from these elements and mark it with a `design-candidate: <what it is for>` comment. Before building something new, search the codebase for `design-candidate`: a match that fits is the second use, so propose the element in a pull request on uug-ai/design (a story and a summary) and replace both uses with it.',
    '',
    'New and changed elements start in the design system, then move to Hub.',
    '',
    ...(usage ? [`Where Hub uses each element, and which Hub widgets are not in the design system yet: [hub-frontend usage](${link('hub-frontend-usage')}).`, ''] : []),
    '## Components',
    '',
  ]
  const components = entries.filter((e) => e.kind === 'component')
  const groups = [...new Set(components.map((c) => c.subgroup))].sort((a, b) => {
    const ia = GROUP_ORDER.indexOf(a); const ib = GROUP_ORDER.indexOf(b)
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b)
  })
  for (const group of groups) {
    lines.push(`### ${group}`, '')
    for (const c of components.filter((x) => x.subgroup === group)) lines.push(`- [${c.name}](${link(c.name)}): ${firstSentenceOrAll(c.summary)}`)
    lines.push('')
  }
  for (const [title, kind, label] of [['Areas', 'area', (e) => e.name], ['Illustrations', 'illustration', (e) => e.figure], ['Emails', 'email', (e) => e.key]]) {
    lines.push(`## ${title}`, '')
    for (const e of entries.filter((x) => x.kind === kind)) lines.push(`- [${label(e)}](${link(e.name)}): ${e.summary || ''}`)
    lines.push('')
  }
  return lines.join('\n')
}

// Index lines stay short: the first sentence, unless that drops a list of variants.
const firstSentenceOrAll = (s) => (s ? (s.length > 160 ? firstSentence(s) : s) : '')

// ------------------------------------------------------------------- main

const stories = [...readStories(HUB), ...readStories(EMAILS)]
const examples = readExamples()
const components = COMPONENT_FILES.flatMap(readComponents)

for (const c of components) {
  c.summary = summaries.components[c.name] || (c.comment ? firstSentence(c.comment) : undefined)
  c.storybook = storiesFor(c, stories, examples)
}
// A component shown only inside another one of its file (HubPinInput inside
// HubActivation) points to that component's stories.
for (const c of components.filter((x) => !x.storybook.length)) {
  const host = components.find((o) => o !== c && o.file === c.file && o.storybook.length)
  if (host) { c.storybook = host.storybook; c.via = host.name }
}
for (const c of components) {
  const primary = c.storybook[0]?.title || ''
  if (primary.startsWith('Areas/') || /\/(activation|onboarding)\.tsx$/.test(c.file)) c.kind = 'area'
  c.subgroup = c.name === 'HubTheme' ? 'Setup' : primary.replace(/^(Components|Areas)\//, '') || 'Other'
  c.group = c.kind === 'area' ? `Areas › ${c.subgroup}` : `Components › ${c.subgroup}`
}

const figures = readFigures(stories)
const emails = await readEmails(stories)
const entries = [...components, ...figures, ...emails]

const missing = entries.filter((e) => !e.summary).map((e) => e.name)
if (missing.length) console.warn(`No summary for: ${missing.join(', ')} (add one in src/components/catalog.json or a comment above the function)`)
const unknown = [
  ...Object.keys(summaries.components).filter((n) => !components.some((c) => c.name === n)),
  ...Object.keys(summaries.illustrations).filter((n) => !figures.some((f) => f.figure === n)),
]
if (unknown.length) console.warn(`src/components/catalog.json names elements that do not exist: ${unknown.join(', ')}`)

rmSync(outDir, { recursive: true, force: true })
mkdirSync(join(outDir, 'emails'), { recursive: true })
for (const e of entries) {
  const page = e.kind === 'illustration' ? illustrationPage(e) : e.kind === 'email' ? emailPage(e) : componentPage(e)
  writeFileSync(join(outDir, `${e.name}.md`), page)
  if (e.kind === 'email') {
    writeFileSync(join(outDir, 'emails', `${e.key}.html`), e.html)
    writeFileSync(join(outDir, 'emails', `${e.key}.txt`), e.text)
  }
}
if (usage) {
  writeFileSync(join(outDir, 'hub-frontend-usage.md'), usagePage(entries))
  writeFileSync(join(outDir, 'hub-frontend-usage.json'), `${JSON.stringify(usage, null, 2)}\n`)
}
writeFileSync(join(outDir, 'index.md'), index(entries, (name) => `${name}.md`))
writeFileSync(join(root, 'public', 'llms.txt'), index(entries, (name) => `${SITE}/catalog/${name}.md`)
  .replace('# UUG.AI design system catalog', `# UUG.AI design system\n\n> Catalog of the design system's components, areas, illustrations and emails. Data for scripts: ${SITE}/catalog/catalog.json`))
writeFileSync(join(outDir, 'catalog.json'), `${JSON.stringify(entries.map((e) => ({
  kind: e.kind,
  name: e.name,
  group: e.group,
  summary: e.summary,
  page: `${SITE}/catalog/${e.name}.md`,
  storybook: (e.storybook || []).map((s) => s.url),
  source: e.source || sourceUrl(e.file, e.line),
  ...(e.props ? { props: e.props.map(({ name, type, required, default: def }) => ({ name, type, required, ...(def ? { default: def } : {}) })) } : {}),
  ...(usage?.elements[e.name] ? { hubFrontend: { widgets: usage.elements[e.name].widgets.map((w) => w.class), uses: usage.elements[e.name].total, files: usage.elements[e.name].files.length } } : {}),
  ...(e.kind === 'email' ? { service: e.service.name, template: e.key, subject: e.subject, placeholders: e.placeholders, html: `${SITE}/catalog/emails/${e.key}.html`, text: `${SITE}/catalog/emails/${e.key}.txt` } : {}),
})), null, 2)}\n`)

if (usage) console.log(`hub-frontend usage: ${Object.keys(usage.elements).length} elements used, ${usage.unlinked.length} widgets without a design element`)
console.log(`Catalog: ${components.filter((c) => c.kind === 'component').length} components, ${components.filter((c) => c.kind === 'area').length} area components, ${figures.length} illustrations, ${emails.length} emails`)
