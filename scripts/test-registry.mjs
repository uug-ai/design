// Checks the agent registry built by scripts/build-registry.mjs: after
// `npm run build:all` it reads dist/ (as served), otherwise public/.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, normalize, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const site = existsSync(join(root, 'dist', 'r', 'registry.json')) ? join(root, 'dist') : join(root, 'public')
const readJson = (path) => JSON.parse(readFileSync(join(site, path), 'utf8'))
const registry = readJson('r/registry.json')
const items = new Map(registry.items.map((entry) => [entry.name, readJson(`r/${entry.name}.json`)]))
const nameOf = (url) => url.split('/').pop().replace(/\.json$/, '')

const TYPES = new Set(['registry:lib', 'registry:block', 'registry:component', 'registry:ui', 'registry:hook', 'registry:file', 'registry:style'])

test('the registry lists every group of the design system', () => {
  const categories = new Set(registry.items.flatMap((item) => item.categories))
  for (const group of ['components', 'areas', 'illustrations', 'emails']) assert.ok(categories.has(group), group)
  assert.ok(items.has('hub-theme') && items.has('hub-controls') && items.has('iso-illustration'))
})

test('every item is a complete shadcn registry item', () => {
  for (const [name, item] of items) {
    assert.equal(item.name, name)
    assert.ok(TYPES.has(item.type), `${name}: type ${item.type}`)
    assert.ok(item.description, `${name}: description`)
    assert.ok(item.files.length, `${name}: files`)
    for (const file of item.files) {
      assert.ok(TYPES.has(file.type), `${name}: ${file.path} type`)
      assert.ok(file.target, `${name}: ${file.path} target`)
      assert.ok(file.content.length, `${name}: ${file.path} content`)
    }
    for (const dep of item.registryDependencies || []) assert.ok(items.has(nameOf(dep)), `${name}: unknown dependency ${dep}`)
  }
})

// Install an item and its dependencies into an imaginary project, then
// resolve every relative import of the installed code.
function installed(name, files = new Map(), visited = new Set()) {
  if (visited.has(name)) return files
  visited.add(name)
  const item = items.get(name)
  for (const file of item.files) files.set(normalize(file.target.replace(/^@components\//, 'components/')), file.content)
  for (const dep of item.registryDependencies || []) installed(nameOf(dep), files, visited)
  return files
}

test('installed items resolve all their relative imports', () => {
  for (const [name, item] of items) {
    if (item.type === 'registry:file') continue
    const files = installed(name)
    for (const [path, content] of files) {
      if (!/\.(ts|tsx)$/.test(path)) continue
      for (const [, spec] of content.matchAll(/(?:from|import)\s+'(\.[^']+)'/g)) {
        const target = normalize(join(dirname(path), spec))
        const found = [target, `${target}.ts`, `${target}.tsx`, join(target, 'index.ts'), join(target, 'index.tsx')].some((p) => files.has(p))
        assert.ok(found, `${name}: ${path} imports ${spec}, which installing ${name} does not provide`)
      }
    }
  }
})

test('code items declare the npm packages they import', () => {
  for (const [name, item] of items) {
    const declared = new Set((item.dependencies || []).map((d) => d.replace(/@[^@/]+$/, '')))
    for (const file of item.files) {
      for (const [, spec] of file.content.matchAll(/from\s+'([^.'][^']*)'/g)) {
        const pkg = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]
        if (['react', 'react-dom'].includes(pkg)) continue
        assert.ok(declared.has(pkg), `${name}: ${file.path} imports ${pkg} without declaring it`)
      }
    }
  }
})

test('emails ship email-safe HTML and text with their placeholders', () => {
  const emails = [...items.values()].filter((item) => item.categories.includes('emails'))
  assert.ok(emails.length >= 15)
  for (const email of emails) {
    const html = email.files.find((f) => f.path.endsWith('.html')).content
    const text = email.files.find((f) => f.path.endsWith('.txt')).content
    assert.match(html, /<table/i, `${email.name}: table layout`)
    assert.doesNotMatch(html, /<script/i, `${email.name}: no scripts`)
    // The only stylesheet allowed is the web font; everything else is inline.
    for (const [link] of html.matchAll(/<link[^>]+stylesheet[^>]*>/gi)) assert.match(link, /fonts\.googleapis\.com/, `${email.name}: ${link}`)
    assert.ok(email.meta.subject && email.meta.service, `${email.name}: subject and service`)
    for (const placeholder of email.meta.placeholders) {
      const pattern = email.meta.service === 'hub-license' ? `$${placeholder}` : `{{${placeholder}}}`
      assert.ok(html.includes(pattern) || text.includes(pattern) || email.meta.subject.includes(pattern), `${email.name}: ${pattern}`)
    }
  }
})

test('every item has an agent page, listed in llms.txt', () => {
  const llms = readFileSync(join(site, 'llms.txt'), 'utf8')
  for (const [name, item] of items) {
    assert.ok(existsSync(join(site, 'r', `${name}.md`)), `${name}.md`)
    assert.ok(llms.includes(`/r/${name}.md`), `llms.txt lists ${name}`)
    assert.ok(item.meta.docs.endsWith(`/r/${name}.md`))
  }
})

test('Storybook links point at stories that exist', { skip: !existsSync(join(root, 'dist', 'storybook', 'index.json')) && 'Storybook not built' }, () => {
  const index = JSON.parse(readFileSync(join(root, 'dist', 'storybook', 'index.json'), 'utf8'))
  const ids = new Set(Object.keys(index.entries))
  for (const [name, item] of items) {
    for (const url of item.meta.storybook) {
      const id = new URL(url).searchParams.get('path').replace(/^\/(docs|story)\//, '')
      assert.ok(ids.has(id), `${name}: ${url}`)
    }
  }
})
