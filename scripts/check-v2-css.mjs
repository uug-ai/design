// Holds the Hub V2 stylesheet to the rules of the December 2026 design review:
// colours only in tokens (B1), the eight-step type scale (B3), radii and
// shadows from tokens (B4), durations from tokens (B5), named layers (B6).
// The same rules are proposed for hub-frontend as a stylelint budget (K1).
import fs from 'node:fs'
import process from 'node:process'

const file = new URL('../src/components/HubWidgets/V2/v2.css', import.meta.url)
const lines = fs.readFileSync(file, 'utf8').split('\n')
const SCALE = new Set([12, 13, 14, 16, 18, 24, 32, 48])
const problems = []
let inComment = false
lines.forEach((raw, index) => {
  let line = raw
  if (inComment) { if (!line.includes('*/')) return; line = line.slice(line.indexOf('*/') + 2); inComment = false }
  line = line.replace(/\/\*.*?\*\//g, '')
  if (line.includes('/*')) { inComment = true; line = line.slice(0, line.indexOf('/*')) }
  const at = (rule) => problems.push(`v2.css:${index + 1}  ${rule}\n    ${raw.trim().slice(0, 140)}`)
  for (const decl of line.split(';')) {
    const m = decl.match(/(?:^|[{\s])(--[\w-]+|[a-z-]+)\s*:\s*(.+)$/)
    if (!m) continue
    const [, prop, value] = m
    if (prop.startsWith('--')) continue
    if (/#[0-9a-f]{3,8}\b|\b(rgb|rgba|hsl|hsla)\(/i.test(value)) at('colour literal outside the token blocks (B1)')
    if (prop === 'font' || prop === 'font-size') {
      const size = prop === 'font' ? value.match(/(?:^|\s)(\d+(?:\.\d+)?)px(?:\/|\s)/) : value.match(/(\d+(?:\.\d+)?)px/)
      if (size && !SCALE.has(Number(size[1]))) at(`font size ${size[1]}px is not on the scale 12, 13, 14, 16, 18, 24, 32, 48 (B3)`)
    }
    // Sizes and radii in other units (rem, em, pt, vw…) would slip past the pixel checks.
    if (['font', 'font-size', 'border-radius'].includes(prop) && /\d(\.\d+)?(r?em|pt|pc|cm|mm|in|v[wh]|vmin|vmax|ch|ex)\b/.test(value.replace(/var\([^)]*\)/g, ''))) at(`${prop} uses a unit other than px; use the tokens (B3, B4)`)
    if (prop === 'border-radius' && /\d+px|%/.test(value.replace(/var\([^)]*\)/g, '').replace(/\b0\b/g, ''))) at('radius not from a token (B4)')
    if (prop === 'box-shadow' && !/^(var\(|none|inset 0 0 0 \dpx var\()/.test(value.trim())) at('shadow not from a token (B4)')
    if ((prop.startsWith('transition') || prop.startsWith('animation')) && !/^1ms !important/.test(value.trim()) && /\b\d+(\.\d+)?m?s\b/.test(value)) at(`${prop.split('-')[0]} duration not from a token (B5)`)
    if ((prop === 'transition' || prop === 'transition-property') && /(^|[\s,])all\b/.test(value)) at('transition names "all"; name the properties that change (B5)')
    if (prop === 'z-index' && !/^var\(--v2-z-/.test(value.trim())) at('z-index not from a named layer (B6)')
  }
})
if (problems.length) { console.error(problems.join('\n')); console.error(`\n${problems.length} problem(s) in v2.css`); process.exit(1) }
console.log('v2.css keeps the V2 rules: colours, type sizes, radii, shadows, durations and layers all come from tokens.')
