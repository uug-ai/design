// Publishes the design system as a shadcn registry that coding agents can use:
//
//   public/r/<item>.json   registry item: source, CSS, dependencies (shadcn format)
//   public/r/<item>.md     the same item for reading: props, stories, tokens
//   public/r/registry.json the registry index
//   public/llms.txt        index of the .md pages
//
// React projects install an item with `npx shadcn@latest add <url>.json`, and
// the shadcn MCP server can browse the registry. Agents porting a component to
// the Angular Hub frontend, or an email to a mail service, read the same item
// as the spec. Run with REGISTRY_BASE_URL to serve it from another origin.

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { createServer } from 'vite'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const base = (process.env.REGISTRY_BASE_URL || 'https://design.uug.ai').replace(/\/$/, '')
const outDir = join(root, 'public', 'r')
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

const HUB = 'src/components/HubWidgets'
const ISO = 'src/components/IsoIllustration'
const EMAILS = 'src/components/Emails'

// Items group files the way they import each other: controls and selection
// import one another, so they ship together. Dependencies between items are
// worked out from the imports; `stories` names the Storybook groups that
// document an item (stories borrow components from other items, so their
// imports cannot tell).
const CODE_ITEMS = [
  {
    name: 'hub-theme', type: 'registry:style', group: 'Components', title: 'Hub theme',
    description: 'The Hub look: light and dark tokens and the styles of every Hub component. Wrap Hub components in `<HubTheme>`.',
    files: [`${HUB}/theme.tsx`, `${HUB}/widgets.css`, `${HUB}/extended.css`],
  },
  {
    name: 'hub-utils', type: 'registry:lib', group: 'Components', title: 'Hub component helpers',
    description: 'Date, schedule and colour helpers and the usePopup hook the Hub components share.',
    files: [`${HUB}/widget-utils.ts`, `${HUB}/usePopup.ts`],
  },
  {
    name: 'hub-controls', type: 'registry:ui', group: 'Components', title: 'Buttons, form fields and selects',
    description: 'HubButton, inputs, textarea, checkbox, toggle, multi-toggle, search, colour input, tags, inline and block buttons, select and multi-select.',
    files: [`${HUB}/controls.tsx`, `${HUB}/selection.tsx`],
    stories: ['Components/Buttons', 'Components/Forms', 'Components/Selection'],
  },
  {
    name: 'hub-feedback', type: 'registry:ui', group: 'Components', title: 'Feedback',
    description: 'Badges, status, infobox, block status, error summary, progress, spinner and empty-state placeholder.',
    files: [`${HUB}/feedback.tsx`],
    stories: ['Components/Feedback'],
  },
  {
    name: 'hub-surfaces', type: 'registry:ui', group: 'Components', title: 'Surfaces',
    description: 'Card, Block (header, body, footer), KPI tile and Modal.',
    files: [`${HUB}/surfaces.tsx`],
    stories: ['Components/Surfaces', 'Components/Modal'],
  },
  {
    name: 'hub-navigation', type: 'registry:ui', group: 'Components', title: 'Navigation and menus',
    description: 'Actions menu, controls popup, breadcrumb page header, grid and aspect-ratio toggles, language switcher.',
    files: [`${HUB}/navigation.tsx`],
    stories: ['Components/Navigation', 'Components/Menus'],
  },
  {
    name: 'hub-datetime', type: 'registry:ui', group: 'Components', title: 'Date and time',
    description: 'Date input, date picker and time spinner.',
    files: [`${HUB}/datetime.tsx`],
    stories: ['Components/Date and time'],
  },
  {
    name: 'hub-scheduling', type: 'registry:ui', group: 'Components', title: 'Scheduling',
    description: 'Range slider for time-of-day segments and the weekly schedule editor.',
    files: [`${HUB}/scheduling.tsx`],
    stories: ['Components/Scheduling'],
  },
  {
    name: 'hub-data', type: 'registry:ui', group: 'Components', title: 'Data',
    description: 'Table with pagination and the load-more button.',
    files: [`${HUB}/data.tsx`],
    stories: ['Components/Data'],
  },
  {
    name: 'hub-notifications', type: 'registry:ui', group: 'Components', title: 'Notifications',
    description: 'Toast container, label tag and identity badge.',
    files: [`${HUB}/notifications.tsx`],
    stories: ['Components/Notifications'],
  },
  {
    name: 'iso-illustration', type: 'registry:ui', group: 'Illustrations', title: 'Iso illustrations',
    description: 'Isometric line-art figures for empty states, prompts, heroes and docs, as a React component and as plain SVG strings (renderIsoSvg).',
    files: [`${ISO}/index.ts`, `${ISO}/component.tsx`, `${ISO}/figures.ts`, `${ISO}/iso.ts`, `${ISO}/component.css`],
    stories: ['Components/Illustrations'],
  },
  {
    name: 'area-activation', type: 'registry:block', group: 'Areas', title: 'Account activation',
    description: 'The account activation page: PIN entry and every answer of POST /activate.',
    files: [`${HUB}/activation.tsx`, `${HUB}/activation.css`],
    stories: ['Areas/Account activation'],
  },
  {
    name: 'area-onboarding', type: 'registry:block', group: 'Areas', title: 'Onboarding',
    description: 'First sign-in of an account without an organisation: create or join one, invite people, set up.',
    files: [`${HUB}/onboarding.tsx`, `${HUB}/onboarding-data.ts`, `${HUB}/onboarding.css`],
    stories: ['Areas/Onboarding'],
  },
]

const EMAIL_SERVICES = {
  notification: { name: 'hub-pipeline-notification', placeholders: /\{\{\s*([a-zA-Z_]+)\s*\}\}/g, syntax: '{{name}}, which hub-pipeline-notification fills' },
  license: { name: 'hub-license', placeholders: /\$([a-z_]+)/g, syntax: '$name, which hub-license fills with Python string.Template ($$ is a literal $)' },
}

const itemUrl = (name, ext = 'json') => `${base}/r/${name}.${ext}`
// The components are set in Inter, which the design site loads globally.
const FONT_URL = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'
const rel = (file) => relative(root, file).split('\\').join('/')
const read = (file) => readFileSync(join(root, file), 'utf8')

// ------------------------------------------------------------------ imports

function importsOf(file) {
  if (!/\.(ts|tsx)$/.test(file)) return []
  const sf = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true)
  const specs = []
  sf.forEachChild((node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      specs.push(node.moduleSpecifier.text)
    }
  })
  return specs
}

function resolveImport(from, spec) {
  const target = join(dirname(join(root, from)), spec)
  for (const candidate of [target, `${target}.ts`, `${target}.tsx`, join(target, 'index.ts'), join(target, 'index.tsx')]) {
    if (existsSync(candidate) && !candidate.endsWith('/')) {
      try { if (readdirSync(candidate)) continue } catch { /* a file */ }
      return rel(candidate)
    }
  }
  throw new Error(`${from}: cannot resolve ${spec}`)
}

function packageName(spec) {
  return spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]
}

// ------------------------------------------------------------------- props

// Props of each exported component, from the type of its first parameter:
// an inline type literal or a type or interface declared in the same file.
function componentsOf(file) {
  if (!file.endsWith('.tsx')) return []
  const sf = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const localTypes = new Map()
  sf.forEachChild((node) => {
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) localTypes.set(node.name.text, node)
  })
  const exported = new Set()
  sf.forEachChild((node) => {
    if (ts.isExportAssignment(node) && ts.isIdentifier(node.expression)) exported.add(node.expression.text)
  })
  const out = []
  sf.forEachChild((node) => {
    if (!ts.isFunctionDeclaration(node) || !node.name || !/^[A-Z]/.test(node.name.text)) return
    const isExported = node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) || exported.has(node.name.text)
    if (!isExported) return
    const param = node.parameters[0]
    const defaults = new Map()
    if (param && ts.isObjectBindingPattern(param.name)) {
      for (const el of param.name.elements) {
        if (el.initializer && !el.dotDotDotToken) defaults.set((el.propertyName || el.name).getText(sf), el.initializer.getText(sf))
      }
    }
    const props = []
    const extra = []
    const collect = (type) => {
      if (!type) return
      if (ts.isTypeLiteralNode(type)) members(type.members)
      else if (ts.isIntersectionTypeNode(type)) type.types.forEach(collect)
      else if (ts.isTypeReferenceNode(type) && localTypes.has(type.typeName.getText(sf))) {
        const decl = localTypes.get(type.typeName.getText(sf))
        if (ts.isInterfaceDeclaration(decl)) members(decl.members)
        else collect(decl.type)
      } else extra.push(type.getText(sf))
    }
    const members = (list) => {
      for (const m of list) {
        if (!ts.isPropertySignature(m) || !m.name) continue
        const name = m.name.getText(sf)
        const doc = ts.getLeadingCommentRanges(sf.getFullText(), m.getFullStart())
          ?.map((r) => sf.getFullText().slice(r.pos, r.end).replace(/^\/\*\*?|\*\/$|^\s*\/\/\s?/gm, '').replace(/^\s*\*\s?/gm, '').trim())
          .join(' ')
        props.push({ name, type: m.type ? m.type.getText(sf).replace(/\s+/g, ' ') : 'unknown', optional: Boolean(m.questionToken), default: defaults.get(name), note: doc || undefined })
      }
    }
    collect(param?.type)
    const lead = ts.getLeadingCommentRanges(sf.getFullText(), node.getFullStart())
      ?.map((r) => sf.getFullText().slice(r.pos, r.end).replace(/^\s*\/\/\s?/gm, '').replace(/^\/\*\*?|\*\/$/g, '').trim())
      .join(' ')
    out.push({ name: node.name.text, props, extends: extra, summary: lead || undefined })
  })
  return out
}

// Exported type aliases that are not object shapes (unions of variants and
// the like), so a reader sees the allowed values.
function typeAliasesOf(file) {
  if (!/\.(ts|tsx)$/.test(file)) return []
  const sf = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const out = []
  sf.forEachChild((node) => {
    if (!ts.isTypeAliasDeclaration(node) || !node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) return
    if (ts.isTypeLiteralNode(node.type)) return
    out.push({ name: node.name.text, type: node.type.getText(sf).replace(/\s+/g, ' ') })
  })
  return out
}

function exportsOf(file) {
  if (!/\.(ts|tsx)$/.test(file)) return []
  const sf = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, file.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const names = []
  sf.forEachChild((node) => {
    const exported = node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    if (!exported) return
    if ((ts.isFunctionDeclaration(node) || ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) && node.name) names.push(node.name.text)
    if (ts.isVariableStatement(node)) node.declarationList.declarations.forEach((d) => ts.isIdentifier(d.name) && names.push(d.name.text))
  })
  return names
}

// ----------------------------------------------------------------- stories

const sanitize = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
// Storybook's story name from an export name: "WithIcon" -> "With Icon".
const storyName = (key) => key.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2').replace(/_/g, ' ')

function readStories(dir) {
  const files = []
  const walk = (d) => {
    for (const entry of readdirSync(join(root, d), { withFileTypes: true })) {
      if (entry.isDirectory()) walk(`${d}/${entry.name}`)
      else if (entry.name === 'stories.tsx') files.push(`${d}/${entry.name}`)
    }
  }
  walk(dir)
  return files.sort().map((file) => {
    const text = read(file)
    const title = /\btitle:\s*'([^']+)'/.exec(text)?.[1]
    const description = /\bcomponent:\s*'((?:[^'\\]|\\.)*)'/.exec(text)?.[1]?.replace(/\\'/g, "'") || ''
    const id = title ? sanitize(title) : ''
    const stories = [...text.matchAll(/^export const (\w+)\s*:\s*Story\b/gm)].map((m) => ({
      name: storyName(m[1]),
      url: `${base}/storybook/?path=/story/${id}--${sanitize(storyName(m[1]))}`,
    }))
    const imports = importsOf(file).filter((s) => s.startsWith('.')).map((s) => {
      try { return resolveImport(file, s) } catch { return undefined }
    }).filter(Boolean)
    return { file, title, description, url: `${base}/storybook/?path=/docs/${id}--docs`, stories, imports, text }
  }).filter((s) => s.title)
}

// ------------------------------------------------------------------- items

function fileType(item, file) {
  if (file.endsWith('.css')) return 'registry:file'
  if (/\/use[A-Z]\w*\.ts$/.test(file)) return 'registry:hook'
  if (file.endsWith('.ts')) return 'registry:lib'
  return item.type === 'registry:block' ? 'registry:block' : item.type === 'registry:style' ? 'registry:component' : item.type
}

// Files keep their folder under the project's components alias, so the
// relative imports between items work unchanged after install.
const target = (file) => `@components/uug/${file.replace(/^src\/components\//, '')}`

function buildCodeItems(stories) {
  const owner = new Map()
  for (const item of CODE_ITEMS) for (const file of item.files) owner.set(file, item.name)
  const dependsOnTheme = (item) => item.name.startsWith('hub-') && !['hub-theme', 'hub-utils'].includes(item.name) || item.group === 'Areas'

  const mapped = new Set(CODE_ITEMS.flatMap((item) => item.stories || []))
  for (const story of stories) {
    if (!story.file.startsWith(EMAILS) && !mapped.has(story.title)) console.warn(`Storybook "${story.title}" is not linked to a registry item (CODE_ITEMS stories)`)
  }
  return CODE_ITEMS.map((item) => {
    const npm = new Set()
    const deps = new Set(dependsOnTheme(item) ? ['hub-theme'] : [])
    for (const file of item.files) {
      for (const spec of importsOf(file)) {
        if (!spec.startsWith('.')) {
          const name = packageName(spec)
          if (['react', 'react-dom'].includes(name)) continue
          const version = pkg.dependencies?.[name]
          if (!version) throw new Error(`${file} imports ${name}, which is not a dependency in package.json`)
          npm.add(`${name}@${version}`)
          continue
        }
        const resolved = resolveImport(file, spec)
        const itemName = owner.get(resolved)
        if (!itemName) throw new Error(`${file} imports ${resolved}, which is in no registry item`)
        if (itemName !== item.name) deps.add(itemName)
      }
    }
    const linked = (item.stories || []).map((title) => {
      const story = stories.find((s) => s.title === title)
      if (!story) throw new Error(`${item.name}: no Storybook story titled "${title}"`)
      return story
    })
    return {
      ...item,
      dependencies: [...npm].sort(),
      registryDependencies: [...deps].sort(),
      stories: linked,
      components: item.files.flatMap(componentsOf),
      exports: item.files.flatMap(exportsOf),
      types: item.files.flatMap(typeAliasesOf),
    }
  })
}

async function buildEmailItems(stories) {
  const server = await createServer({
    root, configFile: false, logLevel: 'error', appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    const mod = await server.ssrLoadModule(`/${EMAILS}/emails.ts`)
    const groups = [
      ...Object.keys(mod.NOTIFICATION_EMAILS).map((key) => [key, 'notification']),
      ...Object.keys(mod.LICENSE_EMAILS).map((key) => [key, 'license']),
    ]
    return groups.map(([key, kind]) => {
      const email = mod.EMAILS[key]
      const service = EMAIL_SERVICES[kind]
      const html = mod.emailHtml(email)
      const text = mod.emailText(email)
      const placeholders = [...new Set([...`${email.subject}\n${html}\n${text}`.matchAll(service.placeholders)].map((m) => m[1]))].sort()
      const story = stories.find((s) => s.title !== 'Emails/Overview' && new RegExp(`'${key}'`).test(s.text))
      return {
        name: `email-${key.replace(/_/g, '-')}`,
        key,
        type: 'registry:file',
        group: 'Emails',
        title: `${email.subject} (email)`,
        description: `The "${key}" email of ${service.name}: ${email.title}.`,
        service,
        category: mod.CATEGORIES[email.category].label,
        subject: email.subject,
        figure: mod.figureUrl(email.figure),
        placeholders,
        stories: story ? [story] : [],
        generated: [
          { path: `emails/${key}.html`, type: 'registry:file', target: `~/emails/${key}.html`, content: html },
          { path: `emails/${key}.txt`, type: 'registry:file', target: `~/emails/${key}.txt`, content: text },
        ],
        text,
      }
    })
  } finally {
    await server.close()
  }
}

// ------------------------------------------------------------------ output

function registryItem(item) {
  const files = item.generated || item.files.map((file) => ({ path: file.replace(/^src\/components\//, ''), type: fileType(item, file), target: target(file), content: read(file) }))
  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    author: 'UUG.AI <https://uug.ai>',
    ...(item.dependencies?.length ? { dependencies: item.dependencies } : {}),
    ...(item.registryDependencies?.length ? { registryDependencies: item.registryDependencies.map((n) => itemUrl(n)) } : {}),
    files,
    categories: [item.group.toLowerCase()],
    // Printed after install; on the theme only, so a chain of items says it once.
    ...(item.name === 'hub-theme' ? { docs: `Render Hub components inside <HubTheme theme="light"> (or "dark") from components/uug/HubWidgets/theme, and load the Inter font (${FONT_URL}). Docs: ${base}/llms.txt` } : {}),
    meta: {
      docs: itemUrl(item.name, 'md'),
      storybook: item.stories.map((s) => s.url),
      ...(item.service ? { service: item.service.name, subject: item.subject, placeholders: item.placeholders, figure: item.figure } : {}),
    },
  }
}

const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ')

function tokens() {
  // Light and dark custom properties of the Hub theme.
  const css = read(`${HUB}/widgets.css`)
  const block = (selector) => {
    const start = css.indexOf(`${selector} {`)
    if (start < 0) return new Map()
    const body = css.slice(start, css.indexOf('}', start))
    return new Map([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]))
  }
  const light = block('.hub-widgets')
  const dark = block(".hub-widgets[data-hub-theme='dark']")
  return [...light].filter(([name]) => !name.endsWith('-hsl')).map(([name, value]) => [name, value, dark.get(name) || ''])
}

function markdown(item) {
  const lines = [`# ${item.title}`, '', item.description, '']
  const install = `npx shadcn@latest add ${itemUrl(item.name)}`
  if (item.group === 'Emails') {
    lines.push(
      `- **Service:** ${item.service.name}; replaces its \`${item.key}\` template`,
      `- **Subject:** ${item.subject}`,
      `- **Category:** ${item.category}`,
      `- **Placeholders:** ${item.placeholders.map((p) => `\`${p}\``).join(', ') || 'none'}, in ${item.service.syntax}`,
      `- **Illustration:** ${item.figure}`,
      `- **Storybook:** ${item.stories.map((s) => `[${s.title}](${s.url})`).join(', ') || '—'}`,
      `- **Templates:** \`files[].content\` of [${item.name}.json](${itemUrl(item.name)}): \`emails/${item.key}.html\` and \`emails/${item.key}.txt\`; \`${install}\` writes them to \`emails/\` at the project root.`,
      '',
      'The HTML is table-based with inline styles, for email clients; the only external stylesheet is the Inter/Outfit web font, with fallbacks. Keep it that way when porting: no other external CSS, no scripts.',
      '',
      '## Text version',
      '',
      '```text',
      item.text.trim(),
      '```',
      '',
    )
    return lines.join('\n')
  }
  lines.push(
    `- **Install (React):** \`${install}\``,
    `- **Source and CSS:** \`files[].content\` of [${item.name}.json](${itemUrl(item.name)})`,
    `- **Files:** ${item.files.map((f) => `\`${target(f).replace('@components/', 'components/')}\``).join(', ')}`,
  )
  if (item.registryDependencies.length) lines.push(`- **Needs:** ${item.registryDependencies.map((d) => `[${d}](${itemUrl(d, 'md')})`).join(', ')} (installed with it)`)
  if (item.dependencies.length) lines.push(`- **npm:** ${item.dependencies.map((d) => `\`${d}\``).join(', ')}`)
  if (item.stories.length) lines.push(`- **Storybook:** ${item.stories.map((s) => `[${s.title}](${s.url})`).join(', ')}`)
  lines.push('')
  if (item.group !== 'Illustrations' && item.name !== 'hub-utils') {
    lines.push(`Hub components render inside \`<HubTheme theme="light">\` (or \`"dark"\`) from \`hub-theme\`, which scopes the tokens and styles under \`.hub-widgets\`. They are set in Inter: load it in the page (${FONT_URL}), or text falls back to a wider font and rows wrap differently.`, '')
  }
  if (item.group === 'Illustrations') {
    lines.push('Inside `<HubTheme>` the figures use the Hub card tones and `--hub` accent. Elsewhere they read `--accent-color`, `--background`, `--surface`, `--surface-strong` and `--text-primary`; set `--iso-accent` to recolour. `renderIsoSvg(figure, id)` returns the plain SVG string, which the Angular Hub frontend reuses.', '')
  }
  if (item.name === 'hub-theme') {
    lines.push('## Tokens', '', '| Token | Light | Dark |', '| --- | --- | --- |')
    for (const [name, light, dark] of tokens()) lines.push(`| \`${name}\` | \`${cell(light)}\` | ${dark ? `\`${cell(dark)}\`` : 'same'} |`)
    lines.push('')
  }
  if (item.components.length) {
    lines.push('## Components', '')
    for (const c of item.components) {
      lines.push(`### ${c.name}`, '')
      if (c.summary) lines.push(c.summary, '')
      if (c.props.length) {
        lines.push('| Prop | Type | Default | Notes |', '| --- | --- | --- | --- |')
        for (const p of c.props) lines.push(`| \`${p.name}\`${p.optional ? '' : ' (required)'} | \`${cell(p.type)}\` | ${p.default ? `\`${cell(p.default)}\`` : '—'} | ${cell(p.note)} |`)
        lines.push('')
      }
      if (c.extends.length) lines.push(`Also accepts ${c.extends.map((e) => `\`${e}\``).join(', ')}.`, '')
    }
  }
  if (item.types.length) {
    lines.push('## Types', '')
    for (const t of item.types) lines.push(`- \`${t.name}\` = \`${t.type.length > 300 ? `${t.type.slice(0, 299)}…` : t.type}\``)
    lines.push('')
  }
  const other = item.exports.filter((e) => !item.components.some((c) => c.name === e) && !item.types.some((t) => t.name === e))
  if (other.length) lines.push('## Other exports', '', other.map((e) => `\`${e}\``).join(', '), '')
  for (const s of item.stories) {
    lines.push(`## Storybook: ${s.title}`, '', s.description, '', s.stories.map((st) => `[${st.name}](${st.url})`).join(' · '), '')
  }
  lines.push(
    '## Porting',
    '',
    'To build this in another stack (the Angular Hub frontend, a mail service), treat the source and CSS in the JSON as the spec: keep the class names, tokens, states and keyboard behaviour, and compare against the Storybook stories.',
    '',
  )
  return lines.join('\n')
}

function llms(items) {
  const lines = [
    '# UUG.AI design system',
    '',
    '> The components, illustrations, screens and emails behind Hub, published as a shadcn registry. React projects install items; agents building in other stacks read them as the spec.',
    '',
    '## Using it',
    '',
    `- React: \`npx shadcn@latest add ${itemUrl('hub-controls')}\`. Dependencies (the Hub theme, helpers) come along.`,
    `- Namespace: add \`"registries": { "@uug": "${base}/r/{name}.json" }\` to components.json, then \`npx shadcn@latest add @uug/hub-controls\`. The shadcn MCP server can then search and install from it.`,
    '- Other stacks: read the item\'s .md page, then the source and CSS in its .json (`files[].content`).',
    `- Index: ${base}/r/registry.json · Storybook: ${base}/storybook/`,
    '',
  ]
  for (const group of ['Components', 'Areas', 'Illustrations', 'Emails']) {
    lines.push(`## ${group}`, '')
    for (const item of items.filter((i) => i.group === group)) lines.push(`- [${item.title}](${itemUrl(item.name, 'md')}): ${item.description}`)
    lines.push('')
  }
  return lines.join('\n')
}

// -------------------------------------------------------------------- main

const stories = [...readStories(HUB), ...readStories(EMAILS)]
const items = [...buildCodeItems(stories), ...(await buildEmailItems(stories))]

rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })
for (const item of items) {
  writeFileSync(join(outDir, `${item.name}.json`), `${JSON.stringify(registryItem(item), null, 2)}\n`)
  writeFileSync(join(outDir, `${item.name}.md`), markdown(item))
}
writeFileSync(join(outDir, 'registry.json'), `${JSON.stringify({
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'uug',
  homepage: base,
  items: items.map((item) => {
    const { files, $schema, ...rest } = registryItem(item)
    return { ...rest, files: files.map(({ content, ...f }) => f) }
  }),
}, null, 2)}\n`)
writeFileSync(join(root, 'public', 'llms.txt'), llms(items))
console.log(`Registry: ${items.length} items (${items.filter((i) => i.group === 'Emails').length} emails) in public/r for ${base}`)
