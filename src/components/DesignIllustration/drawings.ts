import { box, FRONT, frame, onPlane, P, range, SIDE, TOP, type Vec3 } from '../IsoIllustration/iso'

// Drawings of the design system itself, in the line style of the iso
// illustrations. The brand colours only appear on the parts that are about colour.

interface Drawing { viewBox: string; markup: string }

const BLUE = 'var(--primary-color)'
const VIOLET = 'var(--accent-color)'
const MAGENTA = 'var(--secondary-color)'
const PLUM = 'color-mix(in srgb, var(--primary-color) 45%, var(--secondary-color))'
const INK = 'var(--text-primary)'
const BRAND = [BLUE, VIOLET, PLUM, MAGENTA, INK]

const shade = (color: string, amount: number) => `color-mix(in srgb, ${color} ${amount}%, var(--iso-base))`

/** A box in one of the brand colours. */
function block(x: number, y: number, z: number, w: number, d: number, h: number, color: string) {
  return '<g class="design-block">'
    + `<rect transform="${FRONT(x, y + d, z + h)}" width="${w}" height="${h}" style="fill:${shade(color, 78)}"/>`
    + `<rect transform="${SIDE(x + w, y + d, z + h)}" width="${d}" height="${h}" style="fill:${shade(color, 62)}"/>`
    + `<rect transform="${TOP(x, y, z + h)}" width="${w}" height="${d}" style="fill:${color}"/>`
    + '</g>'
}

/** Outfit letters standing on (x, y, z), facing the viewer's lower left. */
function letters(text: string, x: number, y: number, z: number, size: number, depth: number, color?: string) {
  const copy = (dy: number, cls: string, style = '') => onPlane(
    FRONT(x, y - depth + dy, z),
    `<text class="design-letter ${cls}" x="0" y="0" font-size="${size}"${style && ` style="${style}"`}>${text}</text>`,
  )
  const steps = range(0, depth, 1)
  return steps.map((dy) => copy(dy, 'design-letter-edge')).join('')
    + steps.map((dy) => copy(dy, 'design-letter-side', color ? `fill:${shade(color, 62)}` : '')).join('')
    + copy(depth, 'design-letter-face', color ? `fill:${color}` : '')
}

const onTop = (x: number, y: number, z: number, content: string) => onPlane(TOP(x, y, z), content)
const line = (a: Vec3, b: Vec3, cls = 'iso-wire') => {
  const [[x1, y1], [x2, y2]] = [P(...a), P(...b)]
  return `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`
}
const grid = (w: number, d: number, step: number) =>
  range(step, w - step, step).map((x) => `<line class="iso-grid" x1="${x}" y1="0" x2="${x}" y2="${d}"/>`).join('')
  + range(step, d - step, step).map((y) => `<line class="iso-grid" x1="0" y1="${y}" x2="${w}" y2="${y}"/>`).join('')
/** A dimension line along x, with end ticks. */
const measure = (from: number, to: number, y: number) =>
  `<path class="design-measure" d="M${from} ${y - 5}V${y + 5}M${to} ${y - 5}V${y + 5}M${from} ${y}H${to}"/>`

/** A camera on a pole, its lens towards the lower left. */
function camera(x: number, y: number, z: number, height: number) {
  const top = z + height
  return box(x - 5, y - 5, z, 10, 10, 2) + box(x - 1.5, y - 1.5, z + 2, 3, 3, height - 2) + box(x - 6, y - 12, top, 12, 20, 10)
    + onPlane(FRONT(x - 6, y + 8, top + 10), '<circle class="iso-face iso-top" cx="6" cy="5" r="3.6"/><circle class="iso-led" cx="6" cy="5" r="1.7"/>')
}

function person(x: number, y: number, z: number, color: string) {
  const [hx, hy] = P(x + 3, y + 2.5, z + 25)
  return block(x, y, z, 6, 5, 18, color) + `<circle class="iso-face iso-top" cx="${hx}" cy="${hy}" r="4"/>`
}

/** A window with a title bar, standing up and facing the lower left. */
function screen(x: number, y: number, z: number, w: number, h: number, content: string) {
  return box(x, y, z, w, 5, h)
    + onPlane(FRONT(x, y + 5, z + h), `<line class="iso-detail" x1="0" y1="9" x2="${w}" y2="9"/>`
      + `<circle style="fill:${MAGENTA}" cx="6" cy="4.5" r="1.4"/><circle style="fill:${VIOLET}" cx="11" cy="4.5" r="1.4"/><circle style="fill:${BLUE}" cx="16" cy="4.5" r="1.4"/>${content}`)
}

/** A tower crane with its mast at (x, y); the jib runs along -x to `reach`. */
function crane(x: number, y: number, z: number, jib: number, reach: number) {
  const c = y + 6
  const truss = (from: number, to: number) => range(from, to - 12, 12).map((a, i) =>
    line([a, c, i % 2 ? jib : jib + 12], [a + 12, c, i % 2 ? jib + 12 : jib])).join('')
    + line([from, c, jib], [to, c, jib]) + line([from, c, jib + 12], [to, c, jib + 12])
  const bay = 17
  const brace = range(0, Math.floor((jib - z - 8) / bay) - 1, 1).map((i) => `<path class="iso-detail" d="M0 ${i * bay}L12 ${(i + 1) * bay}"/>`).join('')
  return box(x - 8, y - 8, z, 28, 28, 8) + box(x, y, z + 8, 12, 12, jib - z - 8)
    + onPlane(FRONT(x, y + 12, jib), brace) + onPlane(SIDE(x + 12, y + 12, jib), brace)
    + truss(reach, x) + truss(x + 12, x + 48)
    + box(x - 4, y - 4, jib, 20, 20, 20)
    + onPlane(FRONT(x - 4, y + 16, jib + 20), '<rect class="iso-window" x="3" y="4" width="14" height="9"/>')
    + block(x + 36, y - 3, jib - 16, 16, 18, 16, INK)
    + line([x + 6, c, jib + 38], [reach + 24, c, jib + 12]) + line([x + 6, c, jib + 38], [x + 46, c, jib + 12]) + line([x + 6, c, jib + 20], [x + 6, c, jib + 38])
}
/** A load on the crane: a cable, a hook and two slings to (from, to) at height z. */
const hanging = (hook: Vec3, from: number, to: number, z: number, jib: number, load: string) =>
  line([hook[0], hook[1], jib], hook) + '<g class="design-lift">' + line([hook[0], hook[1], jib - 20], hook)
  + line(hook, [from, hook[1], z]) + line(hook, [to, hook[1], z]) + load + '</g>'
const base = (w: number, d: number) => box(0, 0, 0, w, d, 9)
  + onPlane(FRONT(0, d, 9), '<text class="iso-label" x="8" y="6.8" font-size="6">DESIGN.UUG.AI</text>')
const fit = (w: number, d: number, crx: number, cry: number, top: number, reach: number) =>
  frame([[reach, cry, top + 14], [0, d, 0], [w, 0, 0], [w, d, 0], [crx, cry, top + 40]], 8)
const mix = (t: number) => `color-mix(in oklab, ${BLUE} ${Math.round((1 - t) * 100)}%, ${MAGENTA})`

/** The brand built from small blocks, the last one still hanging from the crane. */
function blocks(): Drawing {
  const jib = 236
  const c = 21
  const rows = ['X..X.X..X..XXX', 'X..X.X..X.X...', 'X..X.X..X.X.XX', 'X..X.X..X.X..X', 'XXXX.XXXX..XXX']
  const y = 64
  const cubes: string[] = []
  // Back to front: columns from left to right, each from the ground up.
  range(0, 13, 1).forEach((col) => range(0, 4, 1).forEach((row) => {
    if (rows[4 - row][col] !== 'X' || (col === 13 && row === 4)) return
    cubes.push(block(20 + col * c, y, 9 + row * c, c, 11, c, mix(col / 13)))
  }))
  const x = 20 + 13 * c
  return {
    viewBox: fit(410, 160, 356, 70, jib, 214),
    markup: base(410, 160) + onTop(0, 0, 9, grid(410, 160, 20)) + cubes.join('')
      + hanging([x + 10, y + 5, 176], x + 2, x + 19, 149, jib, block(x, y, 128, c, 11, c, MAGENTA))
      + crane(356, 70, 9, jib, 214)
      + block(24, 118, 9, c, 11, c, mix(0)) + block(24 + c, 118, 9, c, 11, c, mix(0.5)) + block(35, 118, 9 + c, c, 11, c, mix(1))
      + person(108, 124, 9, VIOLET) + person(128, 132, 9, INK)
      + onTop(170, 116, 9, '<rect class="iso-face iso-top" width="66" height="40"/>' + rows.map((r, j) => [...r].map((v, i) => v === 'X' ? `<rect class="design-measure" style="stroke-width:1" x="${5 + i * 4}" y="${9 + j * 4}" width="4" height="4"/>` : '').join('')).join(''))
      + camera(286, 142, 9, 44),
  }
}

const card = (markup: string): Drawing => ({ viewBox: '-106 -92 212 158', markup: box(-60, -60, 0, 120, 120, 6) + markup })

function cardColors() {
  return card(BRAND.map((c, i) => block(-48 + i * 20, -38 + i * 4, 6, 16, 60, 40 - i * 8, c)).join(''))
}
function cardTypography() {
  return card(letters('Aa', -46, 26, 6, 74, 16, BLUE) + onTop(-44, 40, 6, '<rect class="design-text-line" width="84" height="4" rx="2"/><rect class="design-text-line" y="9" width="52" height="4" rx="2"/>'))
}
function cardSpacing() {
  return card(onTop(-60, -60, 6, grid(120, 120, 10))
    + box(-50, -30, 6, 20, 50, 30) + box(-20, -30, 6, 20, 50, 30) + box(20, -30, 6, 30, 50, 30)
    + onTop(0, 0, 6, measure(-30, -20, 36) + measure(0, 20, 36)))
}
function cardBranding() {
  return card(box(-46, -8, 6, 6, 6, 14) + box(40, -8, 6, 6, 6, 14) + box(-54, -10, 18, 108, 10, 50)
    + onPlane(FRONT(-54, 0, 68), '<rect class="design-drop" x="8" y="8" width="92" height="34"/><text class="design-sign" x="54" y="34" text-anchor="middle" font-size="26">UUG</text>')
    + block(-54, 34, 6, 72, 12, 5, BLUE) + block(18, 34, 6, 36, 12, 5, MAGENTA))
}
function cardDraw() {
  return card(onTop(-60, -60, 6, grid(120, 120, 15))
    + onTop(0, 0, 6, '<path class="design-wire" d="M-34 -34H36V34H-34V-34"/>')
    + box(-50, -50, 6, 30, 30, 12) + box(20, -48, 6, 28, 28, 8)
    + block(-48, 20, 6, 28, 28, 8, VIOLET) + box(18, 18, 6, 32, 32, 20)
    + onPlane(FRONT(18, 50, 26), '<rect class="iso-window" x="5" y="5" width="8" height="9"/><rect class="iso-window" x="18" y="5" width="8" height="9"/>'))
}
function cardStorybook() {
  return card(screen(-48, -44, 6, 92, 58, `<rect class="iso-pane" x="6" y="14" width="44" height="36" rx="2"/>${range(0, 2, 1).map((i) => `<rect class="design-text-line" x="57" y="${16 + i * 11}" width="${[28, 20, 26][i]}" height="4" rx="2"/>`).join('')}`)
    + block(-46, 4, 6, 44, 18, 7, BLUE) + box(8, 4, 6, 38, 18, 5)
    + onTop(8, 4, 11, '<rect class="iso-window" x="5" y="2.5" width="28" height="13" rx="6.5"/><circle fill="#fff" cx="26" cy="9" r="4.5"/>')
    + box(-46, 36, 6, 92, 10, 4) + block(10, 33, 10, 8, 16, 8, VIOLET))
}

export const DRAWINGS = {
  blocks,
  colors: cardColors, typography: cardTypography, spacing: cardSpacing,
  branding: cardBranding, draw: cardDraw, storybook: cardStorybook,
} satisfies Record<string, () => Drawing>

export type DesignDrawing = keyof typeof DRAWINGS
