// Checks the agent catalog built by scripts/build-catalog.mjs: after
// `npm run build:all` it reads dist/ (as served), otherwise public/.
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const site = existsSync(join(root, 'dist', 'catalog', 'catalog.json')) ? join(root, 'dist') : join(root, 'public')
const entries = JSON.parse(readFileSync(join(site, 'catalog', 'catalog.json'), 'utf8'))
const byName = new Map(entries.map((e) => [e.name, e]))
const read = (file) => readFileSync(join(root, file), 'utf8')

test('every exported Hub component, illustration and email is in the catalog', () => {
  const index = read('src/components/HubWidgets/index.ts')
  const exported = [...index.matchAll(/^export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(',')).map((s) => s.trim()).filter((s) => /^Hub[A-Z]/.test(s))
  assert.ok(exported.length > 30)
  for (const name of exported) assert.ok(byName.has(name), `${name} is exported but not in the catalog`)
  assert.ok(byName.has('IsoIllustration'))

  const figures = /ISO_FIGURE_NAMES: IsoFigure\[\] = \[([\s\S]*?)\]/.exec(read('src/components/IsoIllustration/figures.ts'))[1].match(/'([^']+)'/g).map((s) => s.slice(1, -1))
  for (const figure of figures) assert.ok(byName.has(`iso-${figure}`), `illustration ${figure}`)

  const emails = read('src/components/Emails/emails.ts')
  for (const kind of ['welcome', 'forgot', 'license']) assert.ok(byName.has(`email-${kind}`), `email ${kind}`)
  assert.ok(emails.includes('NOTIFICATION_EMAILS'))
})

test('every element says what it is', () => {
  const missing = entries.filter((e) => !e.summary).map((e) => e.name)
  assert.deepEqual(missing, [], 'add a summary in src/components/catalog.json or a comment above the function')
})

test('every element has a page, listed in the index and llms.txt', () => {
  const index = readFileSync(join(site, 'catalog', 'index.md'), 'utf8')
  const llms = readFileSync(join(site, 'llms.txt'), 'utf8')
  for (const e of entries) {
    assert.ok(existsSync(join(site, 'catalog', `${e.name}.md`)), `${e.name}.md`)
    assert.ok(index.includes(`](${e.name}.md)`), `index lists ${e.name}`)
    assert.ok(llms.includes(`/catalog/${e.name}.md)`), `llms.txt lists ${e.name}`)
  }
})

test('source links point at the element in this repository', () => {
  for (const e of entries) {
    const url = new URL(e.source)
    const [, file, line] = /\/blob\/main\/(.+?)(?:#L(\d+))?$/.exec(url.pathname + url.hash)
    assert.ok(existsSync(join(root, file)), `${e.name}: ${file}`)
    if (e.kind === 'component' || e.kind === 'area') {
      assert.match(read(file).split('\n')[Number(line) - 1], new RegExp(`function ${e.name}\\b`), `${e.name}: line ${line}`)
    }
  }
})

test('emails ship email-safe HTML and text with their placeholders', () => {
  const emails = entries.filter((e) => e.kind === 'email')
  assert.ok(emails.length >= 15)
  for (const e of emails) {
    const html = readFileSync(join(site, 'catalog', 'emails', `${e.template}.html`), 'utf8')
    const text = readFileSync(join(site, 'catalog', 'emails', `${e.template}.txt`), 'utf8')
    assert.match(html, /<table/i, `${e.name}: table layout`)
    assert.doesNotMatch(html, /<script/i, `${e.name}: no scripts`)
    // The only stylesheet allowed is the web font; everything else is inline.
    for (const [link] of html.matchAll(/<link[^>]+stylesheet[^>]*>/gi)) assert.match(link, /fonts\.googleapis\.com/, `${e.name}: ${link}`)
    for (const placeholder of e.placeholders) {
      const written = e.service === 'hub-license' ? `$${placeholder}` : `{{${placeholder}}}`
      assert.ok(html.includes(written) || text.includes(written) || e.subject.includes(written), `${e.name}: ${written}`)
    }
  }
})

test('Storybook links point at stories that exist', { skip: !existsSync(join(root, 'dist', 'storybook', 'index.json')) && 'Storybook not built' }, () => {
  const ids = new Set(Object.keys(JSON.parse(readFileSync(join(root, 'dist', 'storybook', 'index.json'), 'utf8')).entries))
  for (const e of entries) {
    for (const url of e.storybook) {
      const id = new URL(url).searchParams.get('path').replace(/^\/(docs|story)\//, '')
      assert.ok(ids.has(id), `${e.name}: ${url}`)
    }
  }
})
