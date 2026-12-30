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

/** A window with a title bar, standing up and facing the lower left. */
function screen(x: number, y: number, z: number, w: number, h: number, content: string) {
  return box(x, y, z, w, 5, h)
    + onPlane(FRONT(x, y + 5, z + h), `<line class="iso-detail" x1="0" y1="9" x2="${w}" y2="9"/>`
      + `<circle style="fill:${MAGENTA}" cx="6" cy="4.5" r="1.4"/><circle style="fill:${VIOLET}" cx="11" cy="4.5" r="1.4"/><circle style="fill:${BLUE}" cx="16" cy="4.5" r="1.4"/>${content}`)
}

/** What a design system is: spacing, colours, type and, on top, the components. */
function layers(): Drawing {
  const size = 210
  const gap = 92
  const level = (n: number) => n * gap
  const plate = (n: number, name: string) => {
    const z = level(n)
    return box(0, 0, z, size, size, 9)
      + onPlane(FRONT(0, size, z + 9), `<text class="iso-label" x="8" y="6.8" font-size="6">${name}</text>`)
  }
  const top = (n: number) => level(n) + 9
  const posts = (n: number) => [[4, size - 4], [size - 4, 4]]
    .map(([x, y]) => line([x, y, top(n)], [x, y, level(n + 1)], 'iso-wire iso-wire--dashed')).join('')

  const spacing = plate(0, 'SPACING')
    + onTop(0, 0, top(0), grid(size, size, 15))
    + box(150, 15, top(0), 45, 30, 16) + box(150, 60, top(0), 45, 30, 16)
    + box(15, 150, top(0), 30, 30, 16) + box(60, 150, top(0), 45, 30, 16) + box(135, 150, top(0), 60, 30, 16)
    + onTop(0, 0, top(0), measure(45, 60, 192) + measure(105, 135, 192))
  const colors = plate(1, 'COLORS')
    + range(0, 2, 1).map((i) => block(155, 15 + i * 42, top(1), 34, 34, 7 + (2 - i) * 7, [MAGENTA, PLUM, VIOLET][i])).join('')
    + range(0, 3, 1).map((i) => block(15 + i * 46.7, 155, top(1), 34, 34, 7 + (3 - i) * 5, [INK, 'var(--text-secondary)', VIOLET, BLUE][i])).join('')
  const type = plate(2, 'TYPOGRAPHY')
    + onTop(150, 20, top(2), range(0, 5, 1).map((i) => `<rect class="design-text-line" x="0" y="${i * 15}" width="${[44, 44, 30, 44, 44, 20][i]}" height="5" rx="2.5"/>`).join(''))
    + letters('Aa', 16, 185, top(2), 62, 12, BLUE)
    + letters('Bb', 118, 185, top(2), 42, 9)
  const bars = [16, 27, 21, 36, 30]
  const components = plate(3, 'COMPONENTS')
    + screen(22, 24, top(3), 124, 84, '<rect class="iso-pane" x="7" y="16" width="72" height="60" rx="2"/>'
      + '<path class="iso-detail" d="M7 62L30 40L46 54L60 44L79 60"/>'
      + `<rect style="fill:none;stroke:${MAGENTA};stroke-width:1.5" x="32" y="34" width="17" height="32"/>`
      + '<circle class="iso-led" cx="40.5" cy="42" r="4"/><path class="iso-led" d="M34 62c0-16 13-16 13 0z"/>'
      + range(0, 3, 1).map((i) => `<rect class="design-text-line" x="86" y="${18 + i * 15}" width="${[30, 22, 30, 16][i]}" height="5" rx="2.5"/>`).join(''))
    + camera(180, 40, top(3), 48)
    + bars.map((h, i) => block(24 + i * 17, 128, top(3), 11, 11, h, BRAND[Math.min(i, 3)])).join('')
    + block(24, 164, top(3), 62, 26, 8, BLUE)
    + onTop(24, 164, top(3) + 8, '<rect fill="#fff" x="15" y="10.5" width="32" height="5" rx="2.5"/>')
    + box(104, 164, top(3), 50, 26, 6)
    + onTop(104, 164, top(3) + 6, '<rect class="iso-window" x="6" y="4" width="38" height="18" rx="9"/><circle fill="#fff" cx="35" cy="13" r="6.5"/>')
    + box(128, 128, top(3), 60, 14, 5)
    + block(158, 125, top(3) + 5, 10, 20, 9, VIOLET)
  return {
    viewBox: frame([[0, size, 0], [size, 0, 0], [size, size, 0], [0, 0, top(3)], [22, 24, top(3) + 92]], 10),
    markup: spacing + posts(0) + `<g class="design-float">${colors}</g>` + posts(1)
      + `<g class="design-float design-float--2">${type}</g>` + posts(2) + `<g class="design-float design-float--3">${components}</g>`,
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
  layers,
  colors: cardColors, typography: cardTypography, spacing: cardSpacing,
  branding: cardBranding, draw: cardDraw, storybook: cardStorybook,
} satisfies Record<string, () => Drawing>

export type DesignDrawing = keyof typeof DRAWINGS
