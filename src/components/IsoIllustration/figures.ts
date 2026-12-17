import { box, frame, FRONT, onPlane, P, range, SIDE, TOP, type Vec3 } from './iso'

export type IsoFigure = 'agent' | 'away' | 'activate' | 'control-tower' | 'hub' | 'vault' | 'factory' | 'ecosystem' | 'agent-link'
  | 'tutorial-agent-install'
  | 'tutorial-agent-camera'
  | 'tutorial-hub-workflow-stage'
  | 'tutorial-hub-moq-relay'
  | 'tutorial-hub-transports'
  | 'tutorial-hub-hls'
  | 'tutorial-hub-webrtc-turn'
  | 'tutorial-hub-operator'
  | 'blog-release-gate'
  | 'no-access'
  | 'lost-camera'
  | 'subscribe'
  | 'platform-setup'
  | 'platform-setup-done'
  | 'watchlist'
  | 'workflows'
  | 'cases'
  | 'videowall'

export const ISO_FIGURE_NAMES: IsoFigure[] = [
  'agent', 'away', 'activate', 'control-tower', 'hub', 'vault', 'factory', 'ecosystem', 'agent-link',
  'tutorial-agent-install', 'tutorial-agent-camera', 'tutorial-hub-workflow-stage', 'tutorial-hub-moq-relay', 'tutorial-hub-transports', 'tutorial-hub-hls', 'tutorial-hub-webrtc-turn', 'tutorial-hub-operator',
  'blog-release-gate', 'no-access', 'lost-camera', 'subscribe', 'platform-setup', 'platform-setup-done', 'watchlist', 'workflows', 'cases', 'videowall',
]

// The product zones of the ecosystem figure. Pass links to make each one a link.
export type IsoZone = 'factory' | 'agent' | 'vault' | 'hub'

export interface IsoRenderOptions {
  links?: Partial<Record<IsoZone, string>>
}

interface FigureDrawing {
  viewBox: string
  markup: string
  // Glow and bloom blur radius in scene units, so large scenes glow as softly as small ones.
  glow: number
  bloom: number
  // Length of the animation round in seconds. Parts marked data-iso-at (seconds
  // into the round where their moment starts) let a page seek the figure there.
  loop?: number  // Extra classes on the <svg>, e.g. the shared tutorial animation styles.
  classes?: string
}

// A camera on a pole with an Agent box at its foot, wired to a small Hub control
// tower. A pulse leaves the Agent, runs along the wire and lights the tower cab
// when it arrives; the radar on the roof keeps sweeping. Used for empty states.
function agent(): FigureDrawing {
  const wire = 'M 38 66 H 118 V 20'

  const grid = range(-20, 160, 20).map((at) =>
    `<line class="iso-grid" x1="${at}" y1="-40" x2="${at}" y2="100"/>`,
  ).join('') + range(-40, 100, 20).map((at) =>
    `<line class="iso-grid" x1="-20" y1="${at}" x2="160" y2="${at}"/>`,
  ).join('')

  const panes = range(0, 2, 1).map((i) =>
    `<rect class="iso-pane iso-lit" x="${1.5 + i * 7.5}" y="3" width="6" height="8"/>`,
  ).join('')

  const [beaconX, beaconY] = P(128.75, -11.25, 106)
  const [cabX, cabY] = P(120, 0, 80)

  const markup = [
    onPlane(TOP(0, 0, 0), grid
      + `<path class="iso-wire iso-wire--dashed" d="${wire}"/>`
      + `<path class="iso-pulse iso-lit" d="${wire}" pathLength="1000"/>`),

    `<ellipse class="iso-halo" cx="${cabX}" cy="${cabY}" rx="26" ry="18"/>`,

    // Hub control tower: podium, shaft, catwalk, glazed cab, roof.
    box(100, -20, 0, 40, 40, 8),
    box(113, -7, 8, 14, 14, 60),
    onPlane(SIDE(127, 7, 68), range(6, 48, 10).map((v) =>
      `<rect class="iso-detail" x="5" y="${v}" width="4" height="5"/>`,
    ).join('')),
    box(105, -15, 68, 30, 30, 4),
    box(108, -12, 72, 24, 24, 14),
    onPlane(FRONT(108, 12, 86), panes),
    onPlane(SIDE(132, 12, 86), panes),
    box(106, -14, 86, 28, 28, 3),
    box(128, -12, 89, 1.5, 1.5, 17),
    `<circle class="iso-beacon iso-lit" cx="${beaconX}" cy="${beaconY}" r="1.6"/>`,
    box(118, -2, 89, 4, 4, 2),
    onPlane(TOP(120, 0, 91),
      '<g class="iso-radar">'
      + '<path class="iso-sweep" d="M 0 0 L 14 0 A 14 14 0 0 0 10.7 -9 Z"/>'
      + '<rect class="iso-face iso-top" x="-9" y="-1.5" width="18" height="3"/>'
      + '</g>'),

    // Camera on a pole, lens facing the viewer, recording light on its side.
    box(0, 60, 0, 5, 5, 46),
    box(-3, 40, 46, 11, 30, 11),
    onPlane(FRONT(-3, 70, 57),
      '<circle class="iso-face iso-top" cx="5.5" cy="5.5" r="3.8"/>'
      + '<circle class="iso-detail" cx="5.5" cy="5.5" r="2"/>'),
    onPlane(SIDE(8, 70, 57), '<circle class="iso-rec iso-lit" cx="3.5" cy="3" r="1.1"/>'),

    // Agent box: status lights on the front, vents on the side.
    box(14, 56, 0, 24, 18, 14),
    onPlane(FRONT(14, 74, 14),
      '<rect class="iso-led iso-lit" x="3" y="4" width="4" height="2"/>'
      + '<rect class="iso-detail" x="9" y="4" width="4" height="2"/>'
      + '<line class="iso-detail" x1="3" y1="10" x2="21" y2="10"/>'),
    onPlane(SIDE(38, 74, 14), range(3, 15, 3).map((u) =>
      `<line class="iso-detail" x1="${u}" y1="3" x2="${u}" y2="11"/>`,
    ).join('')),
  ].join('')

  return {
    viewBox: frame([[-3, 70, 0], [-3, 40, 57], [140, -20, 0], [128.75, -11.25, 108], [134, 14, 89], [38, 74, 0], [118, 66, 0]]),
    markup,
    glow: 1.6,
    bloom: 10,
  }
}

// An empty desk for the Hub "Are you still there?" prompt: the chair pushed
// back, the monitor still showing a prompt whose button blinks, and a wall
// clock whose second hand steps once a second.
function away(): FigureDrawing {
  const grid = range(10, 100, 15).map((at) =>
    `<line class="iso-grid" x1="${at}" y1="0" x2="${at}" y2="75"/>`,
  ).join('') + range(0, 75, 15).map((at) =>
    `<line class="iso-grid" x1="10" y1="${at}" x2="100" y2="${at}"/>`,
  ).join('')

  const ticks = range(0, 330, 30).map((angle) =>
    `<line class="iso-detail" x1="0" y1="-7.5" x2="0" y2="-6" transform="rotate(${angle})"/>`,
  ).join('')

  const [screenX, screenY] = P(50, 16, 55.5)

  const markup = [
    onPlane(TOP(0, 0, 0), grid),

    // Back wall with a clock; its hand steps once a second.
    box(10, -4, 0, 90, 4, 72),
    onPlane(FRONT(10, 0, 72),
      '<g transform="translate(74 15)">'
      + '<circle class="iso-face iso-top" r="9"/>'
      + ticks
      + '<line class="iso-detail" x1="0" y1="0" x2="4" y2="-2.5"/>'
      + '<g class="iso-away-hand"><line class="iso-away-needle iso-lit" x1="0" y1="1.5" x2="0" y2="-7"/></g>'
      + '<circle class="iso-away-pin iso-lit" r="1"/>'
      + '</g>'),

    `<ellipse class="iso-halo" cx="${screenX}" cy="${screenY}" rx="30" ry="22"/>`,

    // Desk: legs, then the top.
    box(17, 8, 0, 3, 3, 28),
    box(80, 8, 0, 3, 3, 28),
    box(17, 29, 0, 3, 3, 28),
    box(80, 29, 0, 3, 3, 28),
    box(15, 6, 28, 70, 28, 3),

    // Monitor facing the empty seat, showing the prompt.
    box(42, 12, 31, 16, 7, 1.5),
    box(48, 13, 32.5, 4, 3, 10),
    box(30, 13, 42.5, 40, 3, 26),
    onPlane(FRONT(30, 16, 68.5),
      '<rect class="iso-pane iso-lit" x="2.5" y="2.5" width="35" height="21"/>'
      + '<rect class="iso-face iso-top" x="11" y="7" width="18" height="11"/>'
      + '<line class="iso-detail" x1="13.5" y1="10" x2="23" y2="10"/>'
      + '<rect class="iso-away-button iso-lit" x="20" y="13.5" width="6.5" height="2.5"/>'),

    // Keyboard.
    box(36, 21, 31, 28, 8, 1.2),

    // Chair, pushed back and empty: base, column, seat and backrest.
    onPlane(TOP(78.5, 58.5, 0),
      range(0, 288, 72).map((angle) =>
        `<line class="iso-detail" x1="0" y1="0" x2="0" y2="-9" transform="rotate(${angle})"/>`,
      ).join('')),
    box(77, 57, 0, 3, 3, 14),
    box(68, 48, 14, 21, 19, 3),
    box(68, 65, 17, 21, 2, 18),
  ].join('')

  return {
    viewBox: frame([[15, 34, 31], [17, 32, 0], [10, -4, 72], [100, -4, 72], [100, 0, 0], [100, 75, 0], [10, 75, 0], [89, 67, 35], [68, 67, 35]]),
    markup,
    glow: 1.6,
    bloom: 10,
  }
}

// The account activation screen: a badge standing behind a switch. The badge
// shows the five PIN cells of the welcome email under a check; the switch in
// front is flipped on. The page hides the check (.iso-activate-check) and
// recolours the accent (--iso-accent) to tell the activation states apart.
function activate(): FigureDrawing {
  const grid = range(0, 110, 15).map((at) =>
    `<line class="iso-grid" x1="${at}" y1="-5" x2="${at}" y2="85"/>`,
  ).join('') + range(-5, 85, 15).map((at) =>
    `<line class="iso-grid" x1="0" y1="${at}" x2="110" y2="${at}"/>`,
  ).join('')

  const cells = range(0, 4, 1).map((i) =>
    `<rect class="iso-pane" x="${4 + i * 9}" y="30" width="7" height="9" rx="1"/>`
    + `<line class="iso-detail" x1="${5.5 + i * 9}" y1="36.5" x2="${9.5 + i * 9}" y2="36.5"/>`,
  ).join('')

  const [checkX, checkY] = P(55, 14, 33)

  const markup = [
    onPlane(TOP(0, 0, 0), grid),

    `<ellipse class="iso-halo" cx="${checkX}" cy="${checkY}" rx="22" ry="16"/>`,

    // The badge: a check over the five PIN cells.
    box(30, 10, 0, 50, 4, 46),
    onPlane(FRONT(30, 14, 46),
      '<g class="iso-activate-check">'
      + '<circle class="iso-window iso-lit" cx="25" cy="14" r="8.5"/>'
      + '<path class="iso-activate-tick" d="M 21 14 L 24 17 L 29.5 11"/>'
      + '</g>'
      + cells),

    // The switch, flipped on.
    box(14, 30, 0, 82, 34, 7),
    onPlane(TOP(14, 30, 7),
      '<rect class="iso-window iso-lit iso-activate-track" x="18" y="9" width="46" height="16" rx="8"/>'
      + '<circle class="iso-face iso-top" cx="56" cy="17" r="6"/>'),
  ].join('')

  return {
    viewBox: frame([[14, 64, 0], [96, 64, 0], [96, 30, 0], [30, 10, 46], [80, 10, 46], [80, 14, 0], [0, 85, 0], [110, -5, 0]]),
    markup,
    glow: 1.6,
    bloom: 10,
  }
}

// A tall air-traffic control tower for hero backgrounds.
// Cab panes light up one after another, the radar sweeps, the mast beacon blinks
// and pulses run along four ground wires into the podium. The ground wires
// start outside the viewBox on purpose, so they enter from beyond the frame.
function controlTower(): FigureDrawing {
  const shaft = 760
  const shaftTop = 22 + shaft
  const cab = shaftTop + 18
  const roof = cab + 42 + 8
  const radarReach = 46
  const radarSweep = 42 * (Math.PI / 180)

  const grid = range(-250, 250, 50).map((at) =>
    `<line class="iso-grid" x1="${at}" y1="-250" x2="${at}" y2="250"/>`
    + `<line class="iso-grid" x1="-250" y1="${at}" x2="250" y2="${at}"/>`,
  ).join('')

  const wires = ['M 340 30 H 60', 'M -30 340 V 60', 'M -340 -20 H -60', 'M 20 -340 V -60'].map((d, i) =>
    `<path class="iso-wire" d="${d}"/>`
    + `<path class="iso-pulse iso-lit" d="${d}" pathLength="1000" style="animation-delay: ${i * 1.1}s"/>`,
  ).join('')

  // Four panes per visible face, scanning around the cab: front first, then side.
  const panes = (offset: number) => range(0, 3, 1).map((i) =>
    `<rect class="iso-pane iso-lit" x="${4 + i * 21}" y="8" width="17" height="28" style="animation-delay: ${round1((i + offset) * 0.6)}s"/>`,
  ).join('')

  const [beaconX, beaconY] = P(31.5, -42.5, roof + 52)
  const [cabX, cabY] = P(0, 0, cab + 22)
  const sweepEnd = `${round1(radarReach * Math.cos(radarSweep))} ${round1(-radarReach * Math.sin(radarSweep))}`

  const markup = [
    onPlane(TOP(0, 0, 0), grid + wires),

    `<ellipse class="iso-halo" cx="${cabX}" cy="${cabY}" rx="110" ry="70"/>`,

    // Podium with an entrance and a strip of office windows.
    box(-60, -60, 0, 120, 120, 22),
    onPlane(FRONT(-60, 60, 22),
      '<rect class="iso-detail" x="50" y="6" width="20" height="16"/>'
      + '<line class="iso-detail" x1="0" y1="4" x2="120" y2="4"/>'),
    onPlane(SIDE(60, 60, 22), range(0, 8, 1).map((i) =>
      `<rect class="iso-detail" x="${10 + i * 11.5}" y="8" width="7" height="8"/>`,
    ).join('')),

    // Shaft with hairline ribs and a column of stairwell windows, two of them lit.
    box(-24, -24, 22, 48, 48, shaft),
    onPlane(FRONT(-24, 24, shaftTop),
      `<line class="iso-detail" x1="8" y1="12" x2="8" y2="${shaft - 8}"/>`
      + `<line class="iso-detail" x1="40" y1="12" x2="40" y2="${shaft - 8}"/>`),
    onPlane(SIDE(24, 24, shaftTop), range(0, 11, 1).map((i) =>
      `<rect class="${i === 4 || i === 9 ? 'iso-window iso-lit' : 'iso-detail'}" x="20" y="${40 + i * 60}" width="8" height="16"/>`,
    ).join('')),

    // Collar, catwalk, glazed cab and roof.
    box(-34, -34, shaftTop, 68, 68, 10),
    box(-50, -50, shaftTop + 10, 100, 100, 8),
    box(-44, -44, cab, 88, 88, 42),
    onPlane(FRONT(-44, 44, cab + 42), panes(0)),
    onPlane(SIDE(44, 44, cab + 42), panes(4)),
    box(-50, -50, cab + 42, 100, 100, 8),

    // Antenna mast at the back corner, topped with a blinking beacon.
    box(30, -44, roof, 3, 3, 52),
    `<circle class="iso-beacon-halo" cx="${beaconX}" cy="${beaconY}" r="12"/>`,
    `<circle class="iso-beacon iso-lit" cx="${beaconX}" cy="${beaconY}" r="3"/>`,

    // Radar: mast plus a rotating antenna and sweep drawn in the roof plane.
    box(-5, -5, roof, 10, 10, 24),
    onPlane(TOP(0, 0, roof + 26),
      '<g class="iso-radar">'
      + `<path class="iso-sweep" d="M 0 0 L ${radarReach} 0 A ${radarReach} ${radarReach} 0 0 0 ${sweepEnd} Z"/>`
      + '<rect class="iso-face iso-top" x="-30" y="-4" width="60" height="8"/>'
      + '<line class="iso-antenna iso-lit" x1="-28" y1="0" x2="28" y2="0"/>'
      + '</g>'),
  ].join('')

  return { viewBox: '-150 -925 300 1065', markup, glow: 3, bloom: 22 }
}

const round1 = (value: number) => Math.round(value * 10) / 10

// Convex hull of projected points (monotone chain), for round solids.
function hull(points: [number, number][]) {
  const sorted = [...points].sort(([ax, ay], [bx, by]) => ax - bx || ay - by)
  const cross = (o: [number, number], a: [number, number], b: [number, number]) =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const half = (list: [number, number][]) => list.reduce<[number, number][]>((chain, point) => {
    while (chain.length >= 2 && cross(chain[chain.length - 2], chain[chain.length - 1], point) <= 0) {
      chain.pop()
    }
    chain.push(point)
    return chain
  }, [])
  const lower = half(sorted)
  const upper = half([...sorted].reverse())
  return [...lower.slice(0, -1), ...upper.slice(0, -1)]
}

// Round solids for small parts such as cameras. A cylinder stands on z with
// its axis up; a sphere (or its upper half) is the hull of points on it.
function cylinder(cx: number, cy: number, z: number, r: number, h: number) {
  const ring = (zz: number) => range(0, 35, 1).map((k) => {
    const a = (k * Math.PI) / 18
    return P(cx + r * Math.cos(a), cy + r * Math.sin(a), zz)
  })
  const top = ring(z + h)
  return `<polygon class="iso-face iso-side" points="${hull([...ring(z), ...top]).map(([x, y]) => `${x},${y}`).join(' ')}"/>`
    + `<polygon class="iso-face iso-top" points="${top.map(([x, y]) => `${x},${y}`).join(' ')}"/>`
}

function sphere(cx: number, cy: number, cz: number, r: number, cls: string, upperHalf = false) {
  const points = range(upperHalf ? 0 : -6, 6, 1).flatMap((lat) => range(0, 23, 1).map((lon) => {
    const [a, b] = [(lat * Math.PI) / 12, (lon * Math.PI) / 12]
    return P(cx + r * Math.cos(a) * Math.cos(b), cy + r * Math.cos(a) * Math.sin(b), cz + r * Math.sin(a))
  }))
  return `<polygon class="${cls}" points="${hull(points).map(([x, y]) => `${x},${y}`).join(' ')}"/>`
}

// A lens seen from the front: a rim and a pupil around a projected point.
function lens([x, y]: [number, number], r: number) {
  return `<circle class="iso-face iso-top" cx="${x}" cy="${y}" r="${r}"/><circle class="iso-detail" cx="${x}" cy="${y}" r="${round1(r / 2)}"/>`
}

// A camera of the given kind standing on (x, y) at height z, lens facing +y.
type CameraKind = 'bullet' | 'dome' | 'ptz' | 'turret'

function cameraHead(kind: CameraKind, x: number, y: number, z: number) {
  switch (kind) {
    case 'bullet':
      return box(x - 5, y - 3, z, 3, 3, 10)
        + box(x - 10, y - 10, z + 10, 12, 16, 9)
        + onPlane(FRONT(x - 10, y + 6, z + 19), '<circle class="iso-face iso-top" cx="4.5" cy="4.5" r="3"/><circle class="iso-detail" cx="4.5" cy="4.5" r="1.5"/>')
    case 'dome':
      return cylinder(x, y, z, 8, 2) + sphere(x, y, z + 2, 7, 'iso-face iso-front', true) + lens(P(x, y + 4.6, z + 6.5), 1.6)
    case 'ptz':
      return cylinder(x, y, z, 3.5, 7) + cylinder(x, y, z + 7, 7, 2)
        + box(x - 8, y - 2, z + 9, 2, 4, 11) + sphere(x, y, z + 15, 5.5, 'iso-face iso-top') + box(x + 6, y - 2, z + 9, 2, 4, 11)
        + lens(P(x, y + 5.2, z + 15), 2)
    case 'turret':
      return cylinder(x, y, z, 7.5, 3) + sphere(x, y, z + 8, 6, 'iso-face iso-top') + lens(P(x, y + 5.6, z + 9), 2.1)
  }
}

// The Hub building: a podium, three pipeline floors (workflows, analyse,
// notify) whose window panes take `pane(floor)` as their attributes, and a
// roof core with an antenna whose beacon takes `beacon`. Pass labels = false
// for a plain building, with windows across the whole front. Drawn with its podium at (160, 80); other figures
// place and scale it with placeAt().
const HUB_FLOORS = ['WORKFLOWS', 'ANALYSE', 'NOTIFY']

function hubBuilding(pane: (floor: number) => string, beacon: string, labels = true) {
  const [beaconX, beaconY] = P(223, 123, 136)
  const floors = HUB_FLOORS.map((name, f) => {
    const z = 18 + f * 28
    const panes = (count: number, step: number) => range(0, count - 1, 1).map((i) =>
      `<rect ${pane(f)} x="${4 + i * step}" y="7" width="9" height="13"/>`,
    ).join('')
    return box(176, 96, z, 78, 78, 26)
      + onPlane(FRONT(176, 174, z + 26), labels
        ? `<text class="iso-label" x="39" y="17" font-size="6">${name}</text>${panes(3, 11)}`
        : panes(6, 12.2))
      + onPlane(SIDE(254, 174, z + 26), panes(6, 12.2))
      + box(172, 92, z + 26, 86, 86, 2)
  }).join('')

  return box(160, 80, 8, 110, 110, 10)
    + onPlane(FRONT(160, 190, 18), (labels ? '<text class="iso-label" x="6" y="7.5" font-size="6">HUB</text>' : '')
      + '<line class="iso-detail" x1="30" y1="5" x2="104" y2="5"/>')
    + floors
    + box(200, 120, 102, 30, 30, 14)
    + onPlane(SIDE(230, 150, 116), '<line class="iso-detail" x1="4" y1="5" x2="26" y2="5"/>'
      + '<line class="iso-detail" x1="4" y1="9" x2="26" y2="9"/>')
    + box(222, 122, 116, 2, 2, 18)
    + `<circle ${beacon} cx="${beaconX}" cy="${beaconY}" r="2.2"/>`
}

// Moves a drawing made around `from` to `to`, scaled by `scale`. The
// projection is linear, so a uniform scale in space is the same scale on screen.
function placeAt(markup: string, from: Vec3, to: Vec3, scale: number) {
  const [fx, fy] = P(...from)
  const [tx, ty] = P(...to)
  return `<g transform="translate(${round1(tx - fx * scale)} ${round1(ty - fy * scale)}) scale(${scale})">${markup}</g>`
}

// The Hub end to end: three cameras on site, each wired to its own Agent (the
// three Agents share one gateway machine), the Hub with its three pipeline
// floors (workflows, analyse, notify), and the operators' videowall and phone.
// Every 3s something happens in front of one camera in turn (a person walks or
// a car drives into its field of view), the camera fires, a pulse runs to that
// camera's Agent, then
// over the gateway's uplink into the Hub, the floors light bottom to top, then the detection appears on
// that camera's videowall tile and the phone shows an alert. The stylesheet
// times it all; per-camera parts carry their own animation delay.
function hub(): FigureDrawing {
  const cams = [130, 190, 250]
  const scenes = ['person', 'car', 'person']
  const detections = ['PERSON 94%', 'VEHICLE 91%', 'PERSON 88%']
  const delay = (seconds: number) => `style="animation-delay: ${seconds}s"`
  // Each camera and its Agent mark the moment its event starts (the scene walks
  // in 0.6s before the camera fires), so a page can replay that event on click.
  const at = (i: number) => `data-iso-at="${round1(i * 3 - 0.6)}"`
  const pulse = (d: string, cls: string, extra = '') =>
    `<path class="iso-wire" d="${d}"/><path class="iso-pulse iso-lit ${cls}" d="${d}" pathLength="1000" ${extra}/>`

  // What a camera sees: a person walking or a car driving past its lens.
  const person = (cy: number) => box(28, cy + 28, 8, 6, 5, 15) + box(28.5, cy + 28.5, 23, 5, 4, 5)
  const car = (cy: number) => box(8, cy + 22, 8, 40, 17, 9)
    + box(17, cy + 24, 17, 20, 14, 7)
    + onPlane(FRONT(17, cy + 38, 24), '<line class="iso-detail" x1="10" y1="1" x2="10" y2="7"/>')
    + onPlane(FRONT(8, cy + 39, 17), '<line class="iso-detail" x1="2" y1="4" x2="38" y2="4"/>')

  const grid = range(30, 390, 30).map((x) => `<line class="iso-grid" x1="${x}" y1="10" x2="${x}" y2="290"/>`).join('')
    + range(30, 270, 30).map((y) => `<line class="iso-grid" x1="10" y1="${y}" x2="410" y2="${y}"/>`).join('')

  const wires = cams.map((cy, i) => pulse(`M 24 ${cy + 2} H 70`, 'iso-hub-cam-pulse', delay(i * 3))).join('')
    + pulse('M 106 200 H 205 V 190', 'iso-hub-uplink-pulse')
    + pulse('M 270 100 H 355 V 26', 'iso-hub-out-pulse')
    + pulse('M 270 160 H 351 V 144', 'iso-hub-out-pulse')

  const tiles = '<rect class="iso-face iso-side" x="2" y="2" width="86" height="52" rx="2"/>'
    + range(0, 3, 1).map((i) => {
      const x = 3 + (i % 2) * 43
      const y = 3 + Math.floor(i / 2) * 25.5
      const live = i < 3
      return `<rect class="iso-pane iso-lit${live ? ' iso-hub-tile' : ''}" x="${x}" y="${y}" width="41" height="24" rx="1"${live ? ` ${delay(i * 3)}` : ''}/>`
        + `<text class="iso-label" x="${x + 2.5}" y="${y + 5.5}" font-size="3.6">${live ? `CAM ${i + 1}` : 'OVERVIEW'}</text>`
        + (live
          ? `<g class="iso-hub-reveal iso-hub-tile-reveal" ${delay(i * 3)}>`
            + `<rect class="iso-det" x="${x + 15}" y="${y + 7}" width="11" height="14"/>`
            + `<text class="iso-screen-text" x="${x + 15}" y="${y + 5.6}" font-size="3.4">${detections[i]}</text></g>`
          : '')
    }).join('')

  const [haloX, haloY] = P(215, 135, 90)
  const markup = [
    // Ground plate with a grid and the three zones.
    box(0, 0, 0, 420, 300, 8),
    onPlane(TOP(0, 0, 8), '<rect class="iso-detail" x="8" y="8" width="404" height="284" rx="10"/>'
      + grid
      + '<text class="iso-label iso-label--zone" x="70" y="290" font-size="7">SITE · AGENTS</text>'
      + '<text class="iso-label iso-label--zone" x="160" y="214" font-size="7">HUB · PIPELINE</text>'
      + '<text class="iso-label iso-label--zone" x="300" y="182" font-size="7">OPERATORS</text>'
      + cams.map((cy, i) =>
        `<path class="iso-hub-fov" d="M 22 ${cy + 8} L 4 ${cy + 44} H 56 Z" ${delay(i * 3)}/>`,
      ).join('')
      + wires),

    // Videowall at the back right, facing the Hub.
    box(325, 21, 8, 4, 4, 14),
    box(380, 21, 8, 4, 4, 14),
    box(310, 20, 22, 90, 6, 56),
    onPlane(FRONT(310, 26, 78), tiles),

    // Hub: podium, pipeline floors, roof core with an antenna beacon.
    `<ellipse class="iso-halo" cx="${haloX}" cy="${haloY}" rx="70" ry="48"/>`,
    hubBuilding((f) => `class="iso-pane iso-lit iso-hub-floor" ${delay(f * 0.35)}`, 'class="iso-beacon iso-lit"'),

    // Phone on a dock: the operator's alert.
    box(336, 128, 8, 32, 16, 4),
    box(342, 136, 12, 20, 5, 40),
    onPlane(FRONT(342, 141, 52),
      '<rect class="iso-pane iso-lit iso-hub-phone" x="2" y="3" width="16" height="32" rx="2"/>'
      + '<g class="iso-hub-reveal iso-hub-phone-reveal">'
      + '<text class="iso-screen-text" x="10" y="12" font-size="4.2" text-anchor="middle">ALERT</text>'
      + '<text class="iso-screen-text" x="10" y="19" font-size="3.2" text-anchor="middle">event</text>'
      + '</g>'),

    // Site: three cameras on poles, each with what triggers it in front of
    // the lens, and each wired to its own Agent; the Agents run side by side on
    // one gateway machine with a single uplink to Hub.
    cams.map((cy, i) => `<g class="iso-trigger" ${at(i)}>`
      + box(20, cy, 8, 4, 4, 42)
      + box(17, cy - 16, 50, 10, 22, 10)
      + onPlane(FRONT(17, cy + 6, 60), '<circle class="iso-face iso-top" cx="5" cy="5" r="3.4"/>'
        + '<circle class="iso-detail" cx="5" cy="5" r="1.8"/>')
      + onPlane(SIDE(27, cy + 6, 60), `<circle class="iso-led iso-lit iso-hub-rec" cx="4" cy="3" r="1.2" ${delay(i * 3)}/>`
        + `<text class="iso-label" x="9" y="7.5" font-size="5">${i + 1}</text>`)
      + '</g>'
      + `<g class="iso-hub-event" ${delay(i * 3 - 9)}>${scenes[i] === 'car' ? car(cy) : person(cy)}</g>`,
    ).join(''),
    box(70, 116, 8, 36, 150, 12),
    onPlane(SIDE(106, 266, 20), '<rect class="iso-led iso-lit iso-hub-uplink-led" x="4" y="4.5" width="4" height="2.4"/>'
      + '<text class="iso-label" x="11" y="7.6" font-size="4.6">GATEWAY</text>'
      + range(52, 140, 4).map((u) => `<line class="iso-detail" x1="${u}" y1="3" x2="${u}" y2="9"/>`).join('')),
    cams.map((cy, i) => `<g class="iso-trigger" ${at(i)}>`
      + box(74, cy - 9, 20, 28, 20, 12)
      + onPlane(FRONT(74, cy + 11, 32), `<rect class="iso-led iso-lit iso-hub-agent-led" x="3" y="4.5" width="4" height="2.4" ${delay(i * 3)}/>`
        + `<text class="iso-label" x="9.5" y="7.6" font-size="4.2">AGENT ${i + 1}</text>`)
      + onPlane(SIDE(102, cy + 11, 32), range(4, 16, 3).map((u) =>
        `<line class="iso-detail" x1="${u}" y1="4" x2="${u}" y2="9"/>`,
      ).join(''))
      + '</g>',
    ).join(''),
  ].join('')

  return {
    viewBox: frame([[0, 0, 0], [420, 0, 0], [0, 300, 0], [420, 300, 0], [223, 123, 140], [310, 20, 78], [400, 20, 78], [20, 130, 62]], 10),
    markup,
    glow: 2,
    bloom: 14,
    loop: 9,
  }
}

// A drum whose axis runs along +y (toward the viewer): its outline is the
// hull of its back and front rims. The caller draws the front face on top.
function drum(cx: number, y: number, cz: number, r: number, depth: number) {
  const rims = range(0, 35, 1).flatMap((k) => {
    const a = (k * Math.PI) / 18
    return [P(cx + r * Math.cos(a), y, cz + r * Math.sin(a)), P(cx + r * Math.cos(a), y + depth, cz + r * Math.sin(a))]
  })
  return `<polygon class="iso-face iso-side" points="${hull(rims).map(([x, z]) => `${x},${z}`).join(' ')}"/>`
}

// The Vault's main door, on the front of its safe at box(140, 100, 8, 80, 80, 64):
// a heavy drum in a recessed frame, with bolts, a combination dial and a raised
// wheel that turns as the Vault works. Other figures place it with placeAt().
function vaultDoor() {
  const bolts = range(0, 11, 1).map((k) => {
    const a = (k * Math.PI) / 6
    return `<circle class="iso-detail" cx="${round1(40 + Math.cos(a) * 21)}" cy="${round1(34 + Math.sin(a) * 21)}" r="1"/>`
  }).join('')
  const spokes = range(0, 2, 1).map((k) => {
    const a = (k * Math.PI) / 3
    const [dx, dy] = [round1(Math.cos(a) * 16), round1(Math.sin(a) * 16)]
    return `<line class="iso-detail iso-vault-spoke" x1="${40 - dx}" y1="${34 - dy}" x2="${40 + dx}" y2="${34 + dy}"/>`
      + `<circle class="iso-face iso-top" cx="${40 - dx}" cy="${34 - dy}" r="1.8"/><circle class="iso-face iso-top" cx="${40 + dx}" cy="${34 + dy}" r="1.8"/>`
  }).join('')
  const ticks = range(0, 11, 1).map((k) => {
    const a = (k * Math.PI) / 6
    return `<line class="iso-detail" x1="${round1(66 + Math.cos(a) * 3.2)}" y1="${round1(14 + Math.sin(a) * 3.2)}" x2="${round1(66 + Math.cos(a) * 4.4)}" y2="${round1(14 + Math.sin(a) * 4.4)}"/>`
  }).join('')
  return onPlane(FRONT(140, 180, 72), '<text class="iso-label" x="5" y="8" font-size="6">VAULT</text>'
      + '<circle class="iso-face iso-side" cx="40" cy="34" r="27"/><circle class="iso-detail" cx="40" cy="34" r="25"/>')
    + drum(180, 180, 38, 23, 5)
    + onPlane(FRONT(140, 185, 72), '<circle class="iso-face iso-top" cx="40" cy="34" r="23"/>'
      + '<circle class="iso-pane iso-lit iso-vault-ring" cx="40" cy="34" r="19"/>'
      + '<circle class="iso-face iso-top" cx="40" cy="34" r="15"/>'
      + '<circle class="iso-detail" cx="40" cy="34" r="11"/><circle class="iso-detail" cx="40" cy="34" r="7"/>'
      + bolts)
    + drum(206, 180, 58, 5, 3)
    + onPlane(FRONT(140, 183, 72), `<circle class="iso-face iso-top" cx="66" cy="14" r="5"/>${ticks}`
      + '<line class="iso-detail" x1="66" y1="14" x2="66" y2="10.5"/>')
    + drum(180, 185, 38, 4, 3)
    + onPlane(FRONT(140, 188, 72), `<g class="iso-vault-wheel">${spokes}<circle class="iso-face iso-top" cx="40" cy="34" r="4"/></g>`)
}

// Vault, recordings only: four Agents on site upload their recordings to the
// Vault, which sends each one out of a hatch as a crate; a gantry crane drops
// it into the bucket of the storage provider its account uses (bring your own
// storage). Alongside the fourth upload Hub fetches a recording straight
// from its bucket. A 12s round of four 3s beats; per-Agent parts run on the
// round with a 3s delay, the fetch with a 9s one (written -3s, so it is
// already running when the figure appears).
function vault(): FigureDrawing {
  // Agents sit so their wires leave on the grid (every 30 units).
  const agents = [48, 108, 168, 228]
  // Buckets in a row under the crane, which picks crates up at x = 246.
  const buckets = [['S3', 266], ['AZURE', 312], ['CEPH', 358]] as const
  const pickup = 246
  const files = ['CAM1_0412.MP4', 'CAM2_0413.MP4', 'CAM3_0414.MP4', 'CAM4_0415.MP4']
  // The bucket each Agent's account stores into (Agent 4 shares Azure).
  const targets = [0, 1, 2, 1]
  // Hub fetches from the middle bucket; its wire leaves the bucket's front on the grid.
  const source = 1
  const sourceX = buckets[source][1] + 18
  const fetch = -3
  const delay = (seconds: number) => `style="animation-delay: ${seconds}s"`

  const grid = range(30, 390, 30).map((x) => `<line class="iso-grid" x1="${x}" y1="10" x2="${x}" y2="290"/>`).join('')
    + range(30, 270, 30).map((y) => `<line class="iso-grid" x1="10" y1="${y}" x2="410" y2="${y}"/>`).join('')

  // Upload wires share one trunk to the Vault: draw each Agent's stub, the
  // trunk past every stub and its run to the Vault once (overlapping strokes
  // would draw it darker), with a pulse per Agent.
  const wires = agents.map((cy) => `<path class="iso-wire" d="M 58 ${cy + 12} H 90"/>`).join('')
    + `<path class="iso-wire" d="M 90 ${agents[0] + 12} V ${agents[agents.length - 1] + 12}"/>`
    + '<path class="iso-wire" d="M 90 240 H 180 V 180"/>'
    + agents.map((cy, i) => `<path class="iso-pulse iso-lit iso-vault-upload" d="M 58 ${cy + 12} H 90 V 240 H 180 V 180" pathLength="1000" ${delay(i * 3)}/>`).join('')
    + `<path class="iso-wire" d="M ${sourceX} 127 V 150 H 390 V 240 H 355"/>`
    + `<path class="iso-pulse iso-lit iso-vault-request" d="M 355 240 H 390 V 150 H ${sourceX} V 127" pathLength="1000" ${delay(fetch)}/>`
    + `<path class="iso-pulse iso-lit iso-vault-stream" d="M ${sourceX} 127 V 150 H 390 V 240 H 355" pathLength="1000" ${delay(fetch)}/>`

  // Side: the display, vents and the hatch the conveyor runs out of.
  const side = onPlane(SIDE(220, 180, 72), '<rect class="iso-pane" x="8" y="8" width="64" height="18" rx="1.5"/>'
    + files.map((name, i) => `<g class="iso-vault-reveal iso-vault-file" ${delay(i * 3)}>`
      + '<text class="iso-label" x="11" y="13.5" font-size="3.6">STORED</text>'
      + `<text class="iso-screen-text" x="11" y="21.5" font-size="5">${name}</text></g>`).join('')
    + range(10, 50, 4).map((u) => `<line class="iso-detail" x1="${u}" y1="38" x2="${u}" y2="56"/>`).join('')
    + '<rect class="iso-face iso-front" x="58" y="40" width="20" height="21"/>'
    + '<rect class="iso-face iso-side" x="60" y="42" width="16" height="19"/>'
    + '<g class="iso-vault-hatch"><rect class="iso-face iso-top" x="60" y="42" width="16" height="19"/>'
    + range(46, 60, 3).map((v) => `<line class="iso-detail" x1="60" y1="${v}" x2="76" y2="${v}"/>`).join('') + '</g>')

  // Crates leave through the hatch (x 221 → 239) for the crane; --tx / --ty
  // carry each one's trip along x to its bucket.
  const crate = (x: number, cls: string, style: string) => `<g class="${cls}" style="${style}">`
    + box(x, 105, 13, 14, 14, 12)
    + onPlane(FRONT(x, 119, 25), '<text class="iso-screen-text" x="2.5" y="7.5" font-size="4.2">MP4</text>')
    + '</g>'
  const uploadCrate = (i: number, x0: number) => {
    const [tx, ty] = P(x0 + 18 - pickup, 0, 0)
    return crate(221, `iso-vault-crate${i === 0 ? ' iso-vault-crate--rest' : ''}`, `animation-delay: ${i * 3}s; --tx: ${tx}px; --ty: ${ty}px`)
  }

  // An open bucket: rim and opening (lit by each crate that lands in it, and
  // for the source bucket by Hub's fetch), then its crates, then the walls that hide them.
  const bucket = ([name, x0]: readonly [string, number], b: number) => {
    const uploads = range(0, agents.length - 1, 1).filter((i) => targets[i] === b)
    const opening = '<rect class="iso-pane" x="3" y="3" width="30" height="24" rx="1"/>'
    const lit = (cls: string, seconds: number) =>
      `<rect class="iso-pane iso-lit ${cls}" x="3" y="3" width="30" height="24" rx="1" ${delay(seconds)}/>`
    return onPlane(TOP(x0, 97, 48), '<rect class="iso-face iso-top" width="36" height="30"/>' + opening
      + uploads.map((i) => lit('iso-vault-fill', i * 3)).join('')
      + (b === source ? lit('iso-vault-fetch-fill', fetch) : ''))
    + uploads.map((i) => uploadCrate(i, x0)).join('')
    + `<rect class="iso-face iso-front" transform="${FRONT(x0, 127, 48)}" width="36" height="40"/>`
    + `<rect class="iso-face iso-side" transform="${SIDE(x0 + 36, 127, 48)}" width="30" height="40"/>`
    + onPlane(FRONT(x0, 127, 48), '<line class="iso-detail" x1="0" y1="4" x2="36" y2="4"/>'
      + `<text class="iso-label" x="4" y="12" font-size="5.5">${name}</text>`
      + range(6, 30, 6).map((u) => `<line class="iso-detail" x1="${u}" y1="18" x2="${u}" y2="36"/>`).join(''))
    + onPlane(SIDE(x0 + 36, 127, 48), '<line class="iso-detail" x1="0" y1="4" x2="30" y2="4"/>'
      + range(5, 25, 5).map((u) => `<line class="iso-detail" x1="${u}" y1="10" x2="${u}" y2="36"/>`).join(''))
  }

  // Each Agent has a different kind of camera on top.
  const cameras = ['bullet', 'dome', 'ptz', 'turret'] as const

  const [cableX, cableTop] = P(pickup, 112, 80)
  const [, cableBottom] = P(pickup, 112, 28)

  const markup = [
    // Ground plate with a grid and the zones.
    box(0, 0, 0, 420, 300, 8),
    onPlane(TOP(0, 0, 8), '<rect class="iso-detail" x="8" y="8" width="404" height="284" rx="10"/>'
      + grid
      + '<text class="iso-label iso-label--zone" x="20" y="286" font-size="7">SITE · AGENTS</text>'
      + '<text class="iso-label iso-label--zone" x="100" y="262" font-size="7">BRING YOUR OWN STORAGE</text>'
      + '<text class="iso-label iso-label--zone" x="300" y="172" font-size="7">YOUR BUCKETS</text>'
      + '<text class="iso-label iso-label--zone" x="292" y="286" font-size="7">HUB · PLAYBACK</text>'
      + wires),

    // Back legs of the crane's two portals.
    box(258, 90, 8, 4, 4, 84),
    box(400, 90, 8, 4, 4, 84),

    // The Vault: a safe with its main door, the display and the hatch.
    box(140, 100, 8, 80, 80, 64),
    vaultDoor(),
    side,

    // Conveyor out of the hatch, the buckets, then the rest of the crane.
    box(220, 104, 8, 36, 16, 5),
    onPlane(TOP(220, 104, 13), range(4, 34, 5).map((u) => `<line class="iso-detail" x1="${u}" y1="1" x2="${u}" y2="15"/>`).join('')),
    buckets.map(bucket).join(''),
    box(258, 132, 8, 4, 4, 84),
    box(400, 132, 8, 4, 4, 84),
    // The rail hangs under the two arches; the trolley runs beneath it.
    box(226, 108, 86, 180, 8, 6),
    onPlane(FRONT(226, 116, 92), range(8, 174, 12).map((u) => `<line class="iso-detail" x1="${u}" y1="1" x2="${u + 6}" y2="5"/>`).join('')),
    '<g class="iso-vault-trolley">'
      + box(240, 107, 80, 12, 10, 6)
      + `<line class="iso-wire iso-vault-cable" x1="${cableX}" y1="${cableTop}" x2="${cableX}" y2="${cableBottom}"/>`
      + `<g class="iso-vault-hook">${box(243.5, 109.5, 25, 5, 5, 3)}</g>`
      + '</g>',
    box(258, 90, 92, 4, 46, 4),
    box(400, 90, 92, 4, 46, 4),

    // Hub, at half size: it asks the bucket for the recording (the beacon
    // blinks) and its floors light bottom to top when the recording arrives.
    placeAt(hubBuilding(
      (f) => `class="iso-pane iso-lit iso-vault-hub-window" ${delay(fetch + f * 0.15)}`,
      `class="iso-beacon iso-lit iso-vault-beacon" ${delay(fetch)}`,
      false,
    ), [160, 80, 0], [300, 215, 0], 0.5),

    // Site: four Agents, each with its own kind of camera, uploading their
    // recordings.
    agents.map((cy, i) => box(24, cy, 8, 34, 24, 16)
      + onPlane(FRONT(24, cy + 24, 24), `<rect class="iso-led iso-lit iso-vault-agent-led" x="3" y="4.5" width="4" height="2.4" ${delay(i * 3)}/>`
        + `<text class="iso-label" x="9.5" y="7.6" font-size="4.6">AGENT ${i + 1}</text>`)
      + onPlane(SIDE(58, cy + 24, 24), range(4, 20, 3).map((u) => `<line class="iso-detail" x1="${u}" y1="4" x2="${u}" y2="11"/>`).join(''))
      + cameraHead(cameras[i], 41, cy + 12, 24)).join(''),
  ].join('')

  return {
    viewBox: frame([[0, 0, 0], [420, 0, 0], [0, 300, 0], [420, 300, 0], [258, 90, 96], [404, 136, 96], [331.5, 236.5, 68], [31, 50, 43]], 10),
    markup,
    glow: 2,
    bloom: 14,
  }
}

// Factory: the cameras on a site are found one at a time (a scan runs out to
// the camera); for each, Factory builds that camera's own Agent, a press
// stamps the global settings onto it and it rides the conveyor to the node it
// is deployed on. There it runs as a pod and records its camera: the stream
// runs from the camera to that node. A 12s round of four 3s beats, one camera
// per beat (3s delay each); the Factory's windows, hatch, beacon and press run
// on the beat.
function factory(): FigureDrawing {
  const cams = [60, 120, 180, 240]
  const kinds: CameraKind[] = ['bullet', 'dome', 'ptz', 'turret']
  // Cluster nodes (left x of each rack) and where each camera's Agent runs.
  const nodes = [290, 334, 378]
  const targets = [0, 1, 2, 0]
  const slots = [0, 0, 0, 1]
  const delay = (seconds: number) => `style="animation-delay: ${seconds}s"`
  const flow = (d: string, cls: string, i: number) =>
    `<path class="iso-pulse iso-lit ${cls}" d="${d}" pathLength="1000" ${delay(i * 3)}/>`

  const grid = range(30, 390, 30).map((x) => `<line class="iso-grid" x1="${x}" y1="10" x2="${x}" y2="290"/>`).join('')
    + range(30, 270, 30).map((y) => `<line class="iso-grid" x1="10" y1="${y}" x2="410" y2="${y}"/>`).join('')

  // Camera wires share one trunk (at x 60, clear of the Factory hall): down to
  // the Factory's front, which finds the cameras, and up and along the back to
  // the nodes, where each camera's own Agent records it once deployed.
  const nodeX = (k: number) => nodes[k] + 15
  const wires = cams.map((cy) => `<path class="iso-wire" d="M 32 ${cy} H 60"/>`).join('')
    + '<path class="iso-wire" d="M 60 30 V 240 H 150 V 200"/>'
    + `<path class="iso-wire" d="M 60 30 H ${nodeX(nodes.length - 1)}"/>`
    + nodes.map((_, k) => `<path class="iso-wire" d="M ${nodeX(k)} 30 V 100"/>`).join('')
    + cams.map((cy, i) => flow(`M 150 200 V 240 H 60 V ${cy} H 32`, 'iso-factory-scan', i)
      + flow(`M 32 ${cy} H 60 V 30 H ${nodeX(targets[i])} V 100`, 'iso-factory-record', i)).join('')

  // Sawtooth roof: four teeth rising toward the front, each with a glazed face.
  const polygon = (cls: string, points: Vec3[]) =>
    `<polygon class="${cls}" points="${points.map((point) => P(...point).join(',')).join(' ')}"/>`
  // `onSlope` is drawn on the tooth's slope, before its windows, which stand in front.
  const tooth = (k: number, onSlope = '') => {
    const [y0, y1] = [110 + k * 22.5, 132.5 + k * 22.5]
    return polygon('iso-face iso-top', [[120, y0, 48], [220, y0, 48], [220, y1, 60], [120, y1, 60]])
      + onSlope
      + onPlane(FRONT(120, y1, 60), '<rect class="iso-face iso-front" width="100" height="12"/>'
        + range(0, 6, 1).map((j) => `<rect class="iso-pane iso-lit iso-factory-glass" x="${4 + j * 13.5}" y="2.5" width="10" height="7" ${delay(k * 0.08)}/>`).join(''))
      + polygon('iso-face iso-side', [[220, y0, 48], [220, y1, 48], [220, y1, 60]])
  }
  const [beaconX, beaconY] = P(213, 115, 80)

  // An Agent leaves the hatch (x 221), stops under the press (+23 units along
  // x), then rides to its node; --tx / --ty carry that last leg.
  const agent = (i: number) => {
    const [tx, ty] = P(nodes[targets[i]] + 8 - 244, 0, 0)
    return `<g class="iso-factory-agent" style="animation-delay: ${i * 3}s; --tx: ${tx}px; --ty: ${ty}px">`
      + box(221, 141, 13, 14, 14, 12)
      + onPlane(FRONT(221, 155, 25), `<rect class="iso-led iso-lit iso-factory-agent-led" x="2" y="2.5" width="3" height="1.8" ${delay(i * 3)}/>`
        + `<text class="iso-label" x="2" y="8.5" font-size="2.8">AGENT ${i + 1}</text>`)
      + '</g>'
  }

  const rack = (x: number, k: number) => box(x, 100, 8, 30, 30, 56)
    + onPlane(FRONT(x, 130, 64), `<text class="iso-label" x="3" y="7" font-size="4.4">NODE ${k + 1}</text>`
      + range(0, 3, 1).map((j) => `<rect class="iso-pane" x="3" y="${12 + j * 10}" width="24" height="6" rx="1"/>`).join('')
      + cams.map((_, i) => (targets[i] === k
        ? `<rect class="iso-pane iso-lit iso-factory-pod" x="3" y="${12 + slots[i] * 10}" width="24" height="6" rx="1" ${delay(i * 3)}/>`
          + `<text class="iso-label" x="5" y="${16.4 + slots[i] * 10}" font-size="3.2">AGENT ${i + 1}</text>`
        : '')).join(''))
    + onPlane(SIDE(x + 30, 130, 64), range(5, 26, 4).map((u) => `<line class="iso-detail" x1="${u}" y1="8" x2="${u}" y2="50"/>`).join(''))

  const markup = [
    // Ground plate with a grid and the zones.
    box(0, 0, 0, 420, 300, 8),
    onPlane(TOP(0, 0, 8), '<rect class="iso-detail" x="8" y="8" width="404" height="284" rx="10"/>'
      + grid
      + '<text class="iso-label iso-label--zone" x="20" y="286" font-size="7">SITE · CAMERAS</text>'
      + '<text class="iso-label iso-label--zone" x="112" y="232" font-size="7">FACTORY</text>'
      + '<text class="iso-label iso-label--zone" x="324" y="172" font-size="7">CLUSTER · AGENTS</text>'
      + wires),

    // Site: cameras of every kind on posts; each gets its own Agent.
    cams.map((cy, i) => box(28, cy - 2, 8, 4, 4, 22)
      + onPlane(FRONT(28, cy + 2, 27), `<rect class="iso-led iso-lit iso-factory-found" x="0.8" y="0.5" width="2.4" height="2.4" ${delay(i * 3)}/>`)
      // The bullet camera's own mount sits 5 units back and 3 to the left.
      + (kinds[i] === 'bullet' ? cameraHead('bullet', 35, cy + 3, 30) : cameraHead(kinds[i], 30, cy, 30))).join(''),

    // The Factory: a hall with a sawtooth roof and a scanning antenna on it.
    box(120, 110, 8, 100, 90, 40),
    onPlane(FRONT(120, 200, 48), range(0, 3, 1).map((j) => `<rect class="iso-pane iso-lit iso-factory-glass" x="${6 + j * 14}" y="16" width="10" height="14" ${delay(0.3)}/>`).join('')
      + '<rect class="iso-face iso-side" x="62" y="14" width="30" height="26"/>'
      + range(18, 38, 4).map((v) => `<line class="iso-detail" x1="62" y1="${v}" x2="92" y2="${v}"/>`).join('')),
    onPlane(SIDE(220, 200, 48), range(6, 40, 4).map((u) => `<line class="iso-detail" x1="${u}" y1="10" x2="${u}" y2="30"/>`).join('')
      + '<rect class="iso-face iso-front" x="42" y="20" width="20" height="21"/>'
      + '<rect class="iso-face iso-side" x="44" y="22" width="16" height="19"/>'
      + '<g class="iso-factory-hatch"><rect class="iso-face iso-top" x="44" y="22" width="16" height="19"/>'
      + range(26, 40, 3).map((v) => `<line class="iso-detail" x1="44" y1="${v}" x2="60" y2="${v}"/>`).join('') + '</g>'),
    tooth(0, box(212, 114, 50, 2, 2, 28)
      + `<circle class="iso-beacon iso-lit iso-factory-beacon" cx="${beaconX}" cy="${beaconY}" r="2.2"/>`),
    range(1, 3, 1).map((k) => tooth(k)).join(''),

    // Cluster nodes behind the conveyor; each Agent slides into one as a pod.
    nodes.map(rack).join(''),

    // Conveyor out of the hatch, the settings press over it and the Agents.
    box(220, 140, 8, 180, 16, 5),
    onPlane(TOP(220, 140, 13), range(4, 178, 6).map((u) => `<line class="iso-detail" x1="${u}" y1="1" x2="${u}" y2="15"/>`).join('')),
    box(250, 132, 8, 3, 3, 40),
    cams.map((_, i) => agent(i)).join(''),
    box(250, 161, 8, 3, 3, 40),
    box(248, 130, 48, 8, 36, 5),
    onPlane(SIDE(256, 166, 53), '<text class="iso-label" x="4" y="3.9" font-size="3.4">SETTINGS</text>'),
    '<g class="iso-factory-press">' + box(247, 141, 30, 10, 14, 8)
      + onPlane(FRONT(247, 155, 38), '<circle class="iso-pane iso-lit iso-factory-gear" cx="5" cy="4" r="2.4"/>'
        + '<circle class="iso-face iso-top" cx="5" cy="4" r="0.9"/>')
      + box(250, 146, 38, 4, 4, 10) + '</g>',
  ].join('')

  return {
    viewBox: frame([[0, 0, 0], [420, 0, 0], [0, 300, 0], [420, 300, 0], [213, 115, 82], [408, 100, 64], [20, 50, 49], [60, 20, 8]], 10),
    markup,
    glow: 2,
    bloom: 14,
  }
}

// The whole platform on one plate, a zone per product: Factory at the back
// deploys an Agent for every camera on the left; the Agents upload their
// recordings to Vault on the right and send their events to Hub in front, and
// Hub plays recordings back from Vault. A 12s round of four 3s beats, one per
// step (deploy, upload, events, playback). Each zone can be a link (see
// IsoRenderOptions), so a page can use the figure as a map of the docs.
const ECOSYSTEM_ZONES: { zone: IsoZone; name: string; tagline: string; x: number; y: number }[] = [
  { zone: 'factory', name: 'FACTORY', tagline: 'DEPLOYS AGENTS', x: 20, y: 20 },
  { zone: 'vault', name: 'VAULT', tagline: 'STORES RECORDINGS', x: 230, y: 20 },
  { zone: 'agent', name: 'AGENT', tagline: 'RECORDS EACH CAMERA', x: 20, y: 230 },
  { zone: 'hub', name: 'HUB', tagline: 'MONITORS AND ALERTS', x: 230, y: 230 },
]

function ecosystem(links: IsoRenderOptions['links'] = {}): FigureDrawing {
  // Agents at 1.3x: 44 wide and 31 deep, their backs at y 285.
  const agents = [30, 86, 142]
  const kinds: CameraKind[] = ['bullet', 'dome', 'ptz']
  const delay = (seconds: number) => `style="animation-delay: ${seconds}s"`
  const pulse = (d: string, beat: number) =>
    `<path class="iso-pulse iso-lit" d="${d}" pathLength="1000" ${delay(beat * 3)}/>`
  const mid = (x: number) => x + 22

  const grid = range(30, 390, 30).map((at) =>
    `<line class="iso-grid" x1="${at}" y1="10" x2="${at}" y2="410"/>`
    + `<line class="iso-grid" x1="10" y1="${at}" x2="410" y2="${at}"/>`,
  ).join('')

  // Wires: Factory's door down to the Agents; the Agents' bus up the middle
  // to Vault's door, with a branch into Hub; Vault straight down into Hub.
  // Shared runs are drawn once (overlapping strokes would draw darker).
  const wires = '<path class="iso-wire" d="M 127 130 V 260"/>'
    + `<path class="iso-wire" d="M ${mid(agents[0])} 260 H ${mid(agents[2])}"/>`
    + agents.map((x) => `<path class="iso-wire" d="M ${mid(x)} 260 V 285 M ${mid(x)} 316 V 350"/>`).join('')
    + `<path class="iso-wire" d="M ${mid(agents[0])} 350 H 210 V 150 H 290 V 140"/>`
    + '<path class="iso-wire" d="M 210 316 H 276"/>'
    + '<path class="iso-wire" d="M 335 140 V 276"/>'

  // Pulses take the colour of the product they leave from.
  const pulses = '<g data-iso-zone="factory">'
    + agents.map((x) => pulse(`M 127 130 V 260 H ${mid(x)} V 285`, 0)).join('')
    + '</g><g data-iso-zone="agent">'
    + agents.map((x) => pulse(`M ${mid(x)} 316 V 350 H 210 V 150 H 290 V 140`, 1)
      + pulse(`M ${mid(x)} 316 V 350 H 210 V 316 H 276`, 2)).join('')
    + `</g><g data-iso-zone="vault">${pulse('M 335 140 V 276', 3)}</g>`

  // Factory: a hall with a sawtooth roof (four teeth rising toward the front),
  // a roller door the Agents leave through and a beacon on the back tooth.
  const polygon = (cls: string, points: Vec3[]) =>
    `<polygon class="${cls}" points="${points.map((point) => P(...point).join(',')).join(' ')}"/>`
  const tooth = (k: number) => {
    const [y0, y1] = [40 + k * 22.5, 62.5 + k * 22.5]
    return polygon('iso-face iso-top', [[50, y0, 48], [150, y0, 48], [150, y1, 60], [50, y1, 60]])
      + onPlane(FRONT(50, y1, 60), '<rect class="iso-face iso-front" width="100" height="12"/>'
        + range(0, 6, 1).map((j) => `<rect class="iso-pane iso-lit iso-eco-flash" x="${4 + j * 13.5}" y="2.5" width="10" height="7" ${delay(-1.5 + k * 0.08)}/>`).join(''))
      + polygon('iso-face iso-side', [[150, y0, 48], [150, y1, 48], [150, y1, 60]])
  }
  const [factoryBeaconX, factoryBeaconY] = P(143, 45, 80)
  const factory = box(50, 40, 8, 100, 90, 40)
    + onPlane(FRONT(50, 130, 48), range(0, 3, 1).map((j) => `<rect class="iso-pane iso-lit iso-eco-flash" x="${6 + j * 14}" y="16" width="10" height="14" ${delay(-1.2)}/>`).join('')
      + '<rect class="iso-face iso-side" x="62" y="14" width="30" height="26"/>'
      + range(18, 38, 4).map((v) => `<line class="iso-detail" x1="62" y1="${v}" x2="92" y2="${v}"/>`).join(''))
    + onPlane(SIDE(150, 130, 48), range(6, 86, 4).map((u) => `<line class="iso-detail" x1="${u}" y1="10" x2="${u}" y2="30"/>`).join(''))
    + tooth(0)
    + box(142, 44, 50, 2, 2, 28)
    + `<circle class="iso-beacon iso-lit iso-eco-blink" cx="${factoryBeaconX}" cy="${factoryBeaconY}" r="2.2" ${delay(-1.5)}/>`
    + range(1, 3, 1).map(tooth).join('')

  // Vault: the safe with its door, moved from the Vault figure's (140, 100)
  // to (270, 60); the side shows what it stores.
  const vault = placeAt(box(140, 100, 8, 80, 80, 64) + vaultDoor()
    + onPlane(SIDE(220, 180, 72), '<rect class="iso-pane" x="8" y="8" width="64" height="18" rx="1.5"/>'
      + '<text class="iso-label" x="11" y="13.5" font-size="3.6">STORED</text>'
      + '<text class="iso-screen-text" x="11" y="21.5" font-size="5">RECORDINGS</text>'
      + range(10, 70, 4).map((u) => `<line class="iso-detail" x1="${u}" y1="38" x2="${u}" y2="56"/>`).join('')),
  [140, 100, 0], [270, 60, 0], 1)

  // Agents: one per camera, each with its own kind of camera on top, drawn
  // as in the Vault figure and placed at 1.3x with their base on the plate.
  const agentBoxes = agents.map((x, i) => placeAt(box(0, 0, 8, 34, 24, 16)
    + onPlane(FRONT(0, 24, 24), `<rect class="iso-led iso-lit iso-eco-agent-led" x="3" y="4.5" width="4" height="2.4"/>`
      + `<text class="iso-label" x="9.5" y="7.6" font-size="4.6">AGENT ${i + 1}</text>`)
    + onPlane(SIDE(34, 24, 24), range(4, 20, 3).map((u) => `<line class="iso-detail" x1="${u}" y1="4" x2="${u}" y2="11"/>`).join(''))
    + cameraHead(kinds[i], 17, 12, 24), [0, 0, 0], [x, 285, -2.4], 1.3)).join('')

  // Hub at three quarters, its podium on the plate at (276, 276).
  const [haloX, haloY] = P(316, 316, 70)
  const hub = `<ellipse class="iso-halo iso-eco-halo" cx="${haloX}" cy="${haloY}" rx="56" ry="38"/>`
    + placeAt(hubBuilding(
      (f) => `class="iso-pane iso-lit iso-eco-flash" ${delay(6 + f * 0.35)}`,
      `class="iso-beacon iso-lit iso-eco-blink" ${delay(9)}`,
    ), [160, 80, 0], [276, 276, 2], 0.75)

  const drawings: Record<IsoZone, string> = { factory, vault, agent: agentBoxes, hub }

  // A zone: its tile and name on the plate, then its buildings; a link when
  // the page passed one for it.
  const zone = ({ zone: key, name, tagline, x, y }: (typeof ECOSYSTEM_ZONES)[number]) => {
    const inner = onPlane(TOP(x, y, 8), '<rect class="iso-zone-tile" width="170" height="170" rx="8"/>'
      + `<text class="iso-label iso-zone-name" x="8" y="149" font-size="12">${name}</text>`
      + `<text class="iso-label iso-label--zone" x="8" y="161" font-size="6.5">${tagline}</text>`)
      + drawings[key]
    const href = links[key]
    const label = name.charAt(0) + name.slice(1).toLowerCase()
    return href
      ? `<a class="iso-zone" data-iso-zone="${key}" href="${href}" aria-label="${label}">${inner}</a>`
      : `<g class="iso-zone" data-iso-zone="${key}">${inner}</g>`
  }

  const markup = [
    box(0, 0, 0, 420, 420, 8),
    onPlane(TOP(0, 0, 8), '<rect class="iso-detail" x="8" y="8" width="404" height="404" rx="10"/>' + grid + wires + pulses),
    // Back to front: Factory, then Vault and the Agents, then Hub.
    ECOSYSTEM_ZONES.map(zone).join(''),
  ].join('')

  return {
    viewBox: frame([[0, 0, 0], [420, 0, 0], [0, 420, 0], [420, 420, 0], [143, 45, 82], [316, 316, 106], [270, 60, 72]], 10),
    markup,
    glow: 2,
    bloom: 14,
  }
}

// Tutorial banners: wide 10:3 scenes for the docs' tutorial headers and
// cards, laid out left to right like a diorama on an open grid floor. at()
// gives the ground point drawn at screen position (u, v), so parts are placed
// by where they appear. Every banner runs on a 6s round: pulses, flashes and
// blinks take their moment as an animation delay (component.css, tutorial).
const COS30 = Math.cos(Math.PI / 6)

function at(u: number, v: number): [number, number] {
  const d = u / COS30
  return [round1((d + 2 * v) / 2), round1((2 * v - d) / 2)]
}

const tutDelay = (seconds: number) => `style="animation-delay: ${round1(seconds)}s"`
const tutPulse = (d: string, seconds: number, cls = '') =>
  `<path class="iso-pulse iso-lit${cls ? ` ${cls}` : ''}" d="${d}" pathLength="1000" ${tutDelay(seconds)}/>`
const tutWire = (d: string, dashed = false) => `<path class="iso-wire${dashed ? ' iso-wire--dashed' : ''}" d="${d}"/>`
// A floor wire from a to b in `steps` small stair steps (along x, then y),
// so it runs level across the banner instead of dipping to its bottom edge.
function route([ax, ay]: [number, number], [bx, by]: [number, number], steps = 3) {
  const [dx, dy] = [(bx - ax) / steps, (by - ay) / steps]
  return `M ${ax} ${ay}` + range(1, steps, 1).map((k) => ` H ${round1(ax + dx * k)} V ${round1(ay + dy * k)}`).join('')
}

// The banner frames the screen point (u, v) at its centre, `width` units wide.
function tutBanner(floor: string, parts: string[], [u, v]: [number, number], width = 460): FigureDrawing {
  const grid = range(-660, 660, 30).map((a) =>
    `<line class="iso-grid" x1="${a}" y1="-660" x2="${a}" y2="660"/><line class="iso-grid" x1="-660" y1="${a}" x2="660" y2="${a}"/>`,
  ).join('')
  return {
    viewBox: `${round1(u - width / 2)} ${round1(v - width * 0.15)} ${width} ${round1(width * 0.3)}`,
    markup: onPlane(TOP(0, 0, 0), grid + floor) + parts.join(''),
    glow: 1.6,
    bloom: 10,
    classes: 'iso-figure--tutorial',
  }
}

// Parts the tutorial scenes share. All stand on the floor (z = 0).
function cameraPost(kind: CameraKind, [x, y]: [number, number], led = 0, h = 30) {
  return box(x - 2, y - 2, 0, 4, 4, h)
    + onPlane(FRONT(x - 2, y + 2, h - 4), `<rect class="iso-led iso-lit iso-tut-blink" x="0.8" y="0" width="2.4" height="2.4" ${tutDelay(led)}/>`)
    + (kind === 'bullet' ? cameraHead('bullet', x + 5, y + 3, h) : cameraHead(kind, x, y, h))
}

function agentBox([x, y]: [number, number], label: string, led: number, w = 34, d = 24, h = 16) {
  return box(x, y, 0, w, d, h)
    + onPlane(FRONT(x, y + d, h), `<rect class="iso-led iso-lit iso-tut-blink" x="3" y="4.5" width="4" height="2.4" ${tutDelay(led)}/>`
      + `<text class="iso-label" x="9.5" y="7.6" font-size="4.6">${label}</text>`)
    + onPlane(SIDE(x + w, y + d, h), range(4, d - 4, 3).map((u) => `<line class="iso-detail" x1="${u}" y1="4" x2="${u}" y2="${h - 5}"/>`).join(''))
}

// A standing screen facing the viewer, its content in local units (0..w, 0..h).
const screenPanel = (x: number, y: number, z: number, w: number, h: number, content: string) =>
  box(x, y, z, w, 3, h) + onPlane(FRONT(x, y + 3, z + h), content)

function laptop([x, y]: [number, number], w: number, content: string) {
  return box(x, y, 0, w, round1(w * 0.62), 2) + screenPanel(x, y, 2, w, round1(w * 0.58), content)
}

function monitor([x, y]: [number, number], w: number, h: number, content: string) {
  return box(x + w / 2 - 7, y - 3, 0, 14, 10, 1.5) + box(x + w / 2 - 1.5, y + 0.5, 1.5, 3, 2, 8) + screenPanel(x, y, 9.5, w, h, content)
}

function phone([x, y]: [number, number], content: string) {
  return box(x - 3, y - 4, 0, 18, 12, 3) + screenPanel(x, y, 3, 12, 22, content)
}

// A lit screen: its pane, then whatever sits on it.
const screen = (w: number, h: number, flash: number, extra = '') =>
  `<rect class="iso-pane iso-lit iso-tut-flash" x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="1" ${tutDelay(flash)}/>${extra}`
const playIcon = (cx: number, cy: number, r: number) =>
  `<path class="iso-det" d="M ${round1(cx - r * 0.6)} ${round1(cy - r)} L ${round1(cx + r)} ${cy} L ${round1(cx - r * 0.6)} ${round1(cy + r)} Z"/>`

function rack([x, y]: [number, number], w: number, h: number, label: string, slots: string[]) {
  return box(x, y, 0, w, w, h)
    + onPlane(FRONT(x, y + w, h), `<text class="iso-label" x="3" y="6.5" font-size="4">${label}</text>`
      + slots.map((attrs, j) => `<rect class="iso-pane${attrs ? ' iso-lit iso-tut-flash' : ''}" x="3" y="${11 + j * 9}" width="${w - 6}" height="6" rx="1" ${attrs}/>`).join(''))
    + onPlane(SIDE(x + w, y + w, h), range(5, w - 4, 4).map((u) => `<line class="iso-detail" x1="${u}" y1="8" x2="${u}" y2="${h - 6}"/>`).join(''))
}

// A firewall: a brick wall running along y (down-left on screen), labelled.
function firewall([x, y]: [number, number], length: number, h: number, label: string) {
  const bricks = range(0, h - 4, 4).map((v, row) => `<line class="iso-detail" x1="0" y1="${v}" x2="5" y2="${v}"/>`
    + range(row % 2 ? 4 : 8, length - 2, 8).map((u) => `<line class="iso-detail" x1="${u}" y1="${v}" x2="${u}" y2="${v + 4}"/>`).join('')).join('')
  return box(x, y, 0, 5, length, h)
    + onPlane(SIDE(x + 5, y + length, h), `<g>${bricks}</g><text class="iso-label" x="${length / 2 - 6}" y="${h + 6}" font-size="5">${label}</text>`)
}

// Install Agent: a camera's RTSP stream reaches its Agent, running as a
// container on a small machine, and the Agent's web UI opens on port 80.
function tutorialAgentInstall(): FigureDrawing {
  const cam = at(-200, 42)
  const [mx, my] = at(-35, 30)
  const lap = at(150, 32)
  const toMachine = route(cam, [mx + 12, my + 40])
  const toLaptop = route([mx + 52, my + 28], [lap[0] + 10, lap[1] + 28.5])
  const ui = screen(46, 26.7, 1.8,
    '<text class="iso-screen-text" x="5" y="9" font-size="4.6">AGENT</text>'
    + '<text class="iso-screen-text" x="5" y="15" font-size="3.4">localhost:80</text>'
    + '<rect class="iso-det" x="5" y="18" width="16" height="5"/><rect class="iso-det" x="24" y="18" width="16" height="5"/>')
  return tutBanner(tutWire(toMachine) + tutWire(toLaptop) + tutPulse(toMachine, 0) + tutPulse(toLaptop, 1.8), [
    cameraPost('dome', cam, -1.5),
    box(mx, my, 0, 52, 40, 18),
    onPlane(FRONT(mx, my + 40, 18), '<text class="iso-label" x="4" y="7" font-size="4.4">DOCKER</text>'
      + '<line class="iso-detail" x1="4" y1="11" x2="48" y2="11"/>'),
    onPlane(SIDE(mx + 52, my + 40, 18), range(4, 36, 3).map((u) => `<line class="iso-detail" x1="${u}" y1="4" x2="${u}" y2="13"/>`).join('')),
    placeAt(agentBox([mx + 9, my + 8], 'AGENT', 0, 34, 24, 14), [0, 0, 0], [0, 0, 18], 1),
    laptop(lap, 46, ui),
  ], [-15, 42], 440)
}

// Connect any IP camera: cameras of every kind each send a main and a sub
// RTSP stream over the local network, through a switch, to a verified Agent.
function tutorialAgentCamera(): FigureDrawing {
  const kinds: CameraKind[] = ['bullet', 'dome', 'ptz', 'turret']
  const cams = [at(-235, 30), at(-195, 60), at(-150, 28), at(-110, 58)]
  const [sx, sy] = at(-5, 34)
  const [ax, ay] = at(140, 30)
  const ports = cams.map((_, i) => [sx + 7 + i * 9, sy + 22] as [number, number])
  const toAgent = route([sx + 46, sy + 11], [ax + 12, ay + 28])
  const floor = cams.map((c, i) => tutWire(route(c, ports[i]))).join('') + tutWire(toAgent)
    + cams.map((c, i) => tutPulse(route(c, ports[i]), i * 1.5) + tutPulse(route(c, ports[i]), i * 1.5 + 0.35, 'iso-tut-sub')
      + tutPulse(toAgent, i * 1.5 + 1.2)).join('')
  return tutBanner(floor, [
    ...cams.map((c, i) => cameraPost(kinds[i], c, i * 1.5 - 1.5)),
    box(sx, sy, 0, 46, 22, 8),
    onPlane(FRONT(sx, sy + 22, 8), '<text class="iso-label" x="2.5" y="6.5" font-size="3.4">SWITCH</text>'
      + cams.map((_, i) => `<rect class="iso-led iso-lit iso-tut-blink" x="${16 + i * 7}" y="3" width="4" height="2.2" ${tutDelay(i * 1.5)}/>`).join('')),
    box(ax, ay, 0, 40, 28, 22),
    onPlane(FRONT(ax, ay + 28, 22), '<rect class="iso-led iso-lit iso-tut-blink" x="3" y="4" width="4" height="2.4" style="animation-delay: 1.2s"/>'
      + '<text class="iso-label" x="9.5" y="7" font-size="4.6">AGENT</text>'
      + '<rect class="iso-pane iso-lit iso-tut-flash" x="3" y="10" width="34" height="9" rx="1" style="animation-delay: 1.2s"/>'
      + '<path class="iso-det" d="M 7 14.6 L 9.2 16.8 L 13 12.2"/>'
      + '<text class="iso-screen-text" x="15.5" y="16.6" font-size="4.2">VERIFIED</text>'),
    onPlane(SIDE(ax + 40, ay + 28, 22), range(4, 24, 3).map((u) => `<line class="iso-detail" x1="${u}" y1="4" x2="${u}" y2="18"/>`).join('')),
  ], [-40, 33], 460)
}

// Set up your own workflow stage: Hub's pipeline as a row of stages, an
// event running through them, and your own stage plugged in before notify.
function tutorialHubWorkflowStage(): FigureDrawing {
  const stages = [['EVENT', -235], ['WORKFLOWS', -150], ['ANALYSE', -70], ['YOUR STAGE', 15], ['NOTIFY', 100]] as const
  const spots = stages.map(([, u]) => at(u, 36))
  const [px, py] = at(190, 30)
  const segments = spots.slice(0, -1).map(([x, y], k) => route([x + 34, y + 13], [spots[k + 1][0] + 9, spots[k + 1][1] + 26]))
    .concat(route([spots[4][0] + 34, spots[4][1] + 13], [px + 6, py + 8]))
  const floor = segments.map((d) => tutWire(d)).join('') + segments.map((d, k) => tutPulse(d, k * 0.9)).join('')
  return tutBanner(floor, [
    ...stages.map(([name], k) => {
      const [x, y] = spots[k]
      const own = name === 'YOUR STAGE'
      const h = own ? 30 : 22
      return box(x, y, 0, 34, 26, h)
        + onPlane(FRONT(x, y + 26, h), `<text class="iso-label" x="3" y="6.5" font-size="${own ? 3.6 : 3.8}">${name}</text>`
          + `<rect class="iso-pane iso-lit iso-tut-flash" x="3" y="10" width="28" height="${own ? 15 : 8}" rx="1" ${tutDelay(k === 0 ? -1.5 : (k - 1) * 0.9)}/>`
          + (own ? '<circle class="iso-det" cx="17" cy="17.5" r="3.5"/><circle class="iso-det" cx="17" cy="17.5" r="1.2"/>' : ''))
        + onPlane(SIDE(x + 34, y + 26, h), range(4, 22, 3).map((u) => `<line class="iso-detail" x1="${u}" y1="4" x2="${u}" y2="${h - 5}"/>`).join(''))
    }),
    phone([px, py], screen(12, 22, 3.6, '<text class="iso-screen-text" x="6" y="9" font-size="3" text-anchor="middle">ALERT</text>')),
  ], [-12, 40], 500)
}

// Deploy a MoQ relay on Kubernetes: one stream from an Agent into relay pods
// on a three-node cluster, which fan it out to every viewer.
function tutorialHubMoqRelay(): FigureDrawing {
  const cam = at(-250, 40)
  const agent = at(-205, 30)
  const [cx, cy] = at(-60, 22)
  const viewers = [at(105, -2), at(140, 44), at(215, 22)]
  const toCluster = route([agent[0] + 34, agent[1] + 12], [cx + 20, cy + 64])
  const fanOut = [
    route([cx + 104, cy + 18], [viewers[0][0] + 12, viewers[0][1] + 3]),
    route([cx + 104, cy + 32], [viewers[1][0] + 10, viewers[1][1] + 26]),
    route([cx + 104, cy + 46], [viewers[2][0] + 6, viewers[2][1] + 8]),
  ]
  const floor = tutWire(route(cam, [agent[0] + 6, agent[1] + 24])) + tutWire(toCluster) + fanOut.map((d) => tutWire(d)).join('')
    + tutPulse(route(cam, [agent[0] + 6, agent[1] + 24]), -0.8, 'iso-tut-sub') + tutPulse(toCluster, 0) + fanOut.map((d, i) => tutPulse(d, 1.6 + i * 0.12)).join('')
  const pod = (j: number) => `style="animation-delay: ${round1(0 + j * 0.1)}s"`
  return tutBanner(floor, [
    cameraPost('turret', cam, -0.8),
    agentBox(agent, 'AGENT', -0.2),
    box(cx, cy, 0, 104, 64, 4),
    onPlane(FRONT(cx, cy + 64, 4), '<text class="iso-label" x="4" y="3.4" font-size="3">KUBERNETES</text>'),
    ...[8, 40, 72].map((dx, j) => placeAt(rack([cx + dx, cy + 10], 26, 46, `NODE ${j + 1}`, [pod(j), '', '']), [0, 0, 0], [0, 0, 4], 1)),
    monitor(viewers[0], 40, 24, screen(40, 24, 3.1, playIcon(20, 12, 4))),
    laptop(viewers[1], 40, screen(40, 23.2, 3.2, playIcon(20, 11.6, 4))),
    phone(viewers[2], screen(12, 22, 3.3, playIcon(6, 11, 2.6))),
  ], [-15, 40], 520)
}

// Choose a transport: one camera, three lanes to the same viewer. WebRTC is
// the fastest, MoQ close behind, HLS slower and in segments.
function tutorialHubTransports(): FigureDrawing {
  const cam = at(-250, 42)
  const agent = at(-205, 32)
  const gates = [['WEBRTC', at(-40, 0), 'iso-tut-fast'], ['MOQ', at(-40, 38), ''], ['HLS', at(-40, 76), 'iso-tut-slow']] as const
  const [mx, my] = at(140, 30)
  const lanes = gates.map(([, [gx, gy], cls], i) => {
    const a = route([agent[0] + 34, agent[1] + 6 + i * 6], [gx + 8, gy + 20])
    const b = route([gx + 30, gy + 10], [mx + 14 + i * 12, my + 3])
    return { a, b, cls }
  })
  const floor = tutWire(route(cam, [agent[0] + 6, agent[1] + 24])) + lanes.map(({ a, b }) => tutWire(a) + tutWire(b)).join('')
    + lanes.map(({ a, b, cls }) => tutPulse(a, 0, cls) + tutPulse(b, cls === 'iso-tut-fast' ? 0.75 : cls ? 2.25 : 1.5, cls)).join('')
  const tiles = gates.map(([name], i) => `<rect class="iso-pane iso-lit" x="${3 + i * 17}" y="4" width="15" height="20" rx="1"/>`
    + `<text class="iso-screen-text" x="${10.5 + i * 17}" y="15.5" font-size="3.2" text-anchor="middle">${name}</text>`).join('')
  return tutBanner(floor, [
    cameraPost('ptz', cam, -1.5),
    agentBox(agent, 'AGENT', -1.2),
    ...gates.map(([name, [gx, gy]]) => box(gx, gy, 0, 30, 20, 14)
      + onPlane(FRONT(gx, gy + 20, 14), `<text class="iso-label" x="3" y="8.5" font-size="4.4">${name}</text>`)),
    monitor([mx, my], 56, 28, `<rect class="iso-face iso-side" x="0" y="0" width="56" height="28"/>${tiles}`),
  ], [-25, 46], 500)
}

// Set up HLS live view: the stream is cut into numbered segments listed in a
// playlist, which the browser's player fetches one after another.
function tutorialHubHls(): FigureDrawing {
  const agent = at(-235, 32)
  const [gx, gy] = at(-140, 30)
  const chips = [at(-55, 40), at(-20, 40), at(15, 40)]
  const [lx, ly] = at(-25, 12)
  const [bx, by] = at(140, 30)
  const toCutter = route([agent[0] + 34, agent[1] + 12], [gx + 8, gy + 30])
  const toBrowser = route([chips[2][0] + 22, chips[2][1] + 8], [bx + 20, by + 3])
  const floor = tutWire(toCutter) + tutWire(route([gx + 36, gy + 15], [chips[0][0] + 4, chips[0][1] + 16])) + tutWire(toBrowser)
    + tutPulse(toCutter, 0) + tutPulse(toBrowser, 3.1)
  return tutBanner(floor, [
    agentBox(agent, 'AGENT', -1.5),
    box(gx, gy, 0, 36, 30, 20),
    onPlane(FRONT(gx, gy + 30, 20), '<text class="iso-label" x="3" y="7" font-size="3.8">SEGMENTER</text>'
      + '<rect class="iso-pane iso-lit iso-tut-flash" x="3" y="10.5" width="30" height="6" rx="1" style="animation-delay: 0s"/>'),
    screenPanel(lx, ly, 0, 34, 30, '<rect class="iso-pane" x="2" y="2" width="30" height="26" rx="1"/>'
      + '<text class="iso-screen-text" x="5" y="8" font-size="3.6">INDEX.M3U8</text>'
      + range(0, 2, 1).map((i) => `<line class="iso-det" x1="5" y1="${13 + i * 5}" x2="${24 - i * 4}" y2="${13 + i * 5}"/>`).join('')),
    ...chips.map(([x, y], i) => box(x, y, 0, 22, 16, 6)
      + onPlane(TOP(x, y, 6), `<rect class="iso-pane iso-lit iso-tut-flash" x="2" y="2" width="18" height="12" rx="1" ${tutDelay(1.2 + i * 0.6)}/>`)
      + onPlane(FRONT(x, y + 16, 6), `<text class="iso-label" x="2" y="4.6" font-size="3.4">00${i + 1}.TS</text>`)),
    monitor([bx, by], 50, 30, screen(50, 30, 4.6, playIcon(25, 13, 5) + '<line class="iso-det" x1="6" y1="25" x2="44" y2="25"/>')),
  ], [-40, 36], 470)
}

// Set up WebRTC with TURN: the Agent and the viewer each sit behind a
// firewall. Hub only signals; the media is relayed through coturn.
function tutorialHubWebrtcTurn(): FigureDrawing {
  const cam = at(-262, 44)
  const agent = at(-222, 34)
  const wallA = at(-138, -6)
  const [tx, ty] = at(-15, 34)
  const wallB = at(100, -4)
  const lap = at(185, 34)
  const hub = at(-20, -30)
  const mediaIn = route([agent[0] + 34, agent[1] + 12], [tx + 12, ty + 30])
  const mediaOut = route([tx + 40, ty + 15], [lap[0] + 10, lap[1] + 25])
  const sigA = route([agent[0] + 34, agent[1] + 4], [hub[0] + 40, hub[1] + 55])
  const sigB = route([hub[0] + 55, hub[1] + 40], [lap[0] + 4, lap[1] + 20])
  const floor = tutWire(route(cam, [agent[0] + 6, agent[1] + 24])) + tutWire(sigA, true) + tutWire(sigB, true) + tutWire(mediaIn) + tutWire(mediaOut)
    + tutPulse(sigA, 0, 'iso-tut-sub') + tutPulse(sigB, 0.6, 'iso-tut-sub') + tutPulse(mediaIn, 2.1) + tutPulse(mediaOut, 3.6)
  return tutBanner(floor, [
    placeAt(hubBuilding((f) => `class="iso-pane iso-lit iso-tut-flash" ${tutDelay(0.3 + f * 0.2)}`, 'class="iso-beacon iso-lit iso-tut-blink" style="animation-delay: 0s"', false),
      [160, 80, 0], [hub[0], hub[1], 0], 0.32),
    cameraPost('bullet', cam, 0.6),
    agentBox(agent, 'AGENT', 2.0),
    firewall(wallA, 62, 26, 'NAT'),
    box(tx, ty, 0, 40, 30, 28),
    onPlane(FRONT(tx, ty + 30, 28), '<text class="iso-label" x="3" y="7" font-size="4.2">COTURN</text>'
      + '<circle class="iso-pane iso-lit iso-tut-flash" cx="20" cy="17" r="6.5" style="animation-delay: 2.1s"/>'
      + '<circle class="iso-face iso-top" cx="20" cy="17" r="3"/>'),
    onPlane(SIDE(tx + 40, ty + 30, 28), range(4, 26, 3).map((u) => `<line class="iso-detail" x1="${u}" y1="5" x2="${u}" y2="23"/>`).join('')),
    firewall(wallB, 70, 26, 'NAT'),
    laptop(lap, 42, screen(42, 24.4, 3.6, playIcon(21, 12, 4))),
  ], [-30, 26], 530)
}

// Manage Hub sites from Kubernetes: a site manifest from the gitops repository
// reaches the operator on a Kubernetes cluster, which creates the site in Hub
// through the hub-api, and the new site's pin lights on the map.
function tutorialHubOperator(): FigureDrawing {
  const [fx, fy] = at(-222, 18)
  const [cx, cy] = at(-110, 30)
  const hub = at(15, -16)
  const [mx, my] = at(150, 30)
  const toOperator = route([fx + 34, fy + 3], [cx + 12, cy + 44])
  const toHub = route([cx + 64, cy + 20], [hub[0] + 12, hub[1] + 35])
  const toMap = route([hub[0] + 35, hub[1] + 18], [mx + 6, my + 22])
  const floor = tutWire(toOperator) + tutWire(toHub) + tutWire(toMap)
    + tutPulse(toOperator, 0) + tutPulse(toHub, 1.5) + tutPulse(toMap, 3)
  // The manifest: its name and lines on the pane, a strip that lights as it is sent.
  const manifest = '<rect class="iso-pane" x="2" y="2" width="30" height="26" rx="1"/>'
    + '<text class="iso-screen-text" x="5" y="8" font-size="3.6">SITE.YAML</text>'
    + range(0, 1, 1).map((i) => `<line class="iso-det" x1="5" y1="${12.5 + i * 4}" x2="${26 - i * 6}" y2="${12.5 + i * 4}"/>`).join('')
    + `<rect class="iso-pane iso-lit iso-tut-flash" x="5" y="20" width="24" height="5" rx="1" ${tutDelay(-1.5)}/>`
  // A map pin: a post with a head whose top lights; `flash` marks the new site.
  const pin = (x: number, y: number, flash?: number) => box(x - 0.8, y - 0.8, 3, 1.6, 1.6, 9)
    + box(x - 3, y - 3, 12, 6, 6, 5)
    + onPlane(TOP(x - 3, y - 3, 17), `<rect ${flash === undefined ? 'class="iso-pane"' : `class="iso-pane iso-lit iso-tut-flash" ${tutDelay(flash)}`} x="0.6" y="0.6" width="4.8" height="4.8" rx="1"/>`)
  return tutBanner(floor, [
    screenPanel(fx - 7, fy - 9, 0, 34, 30, '<rect class="iso-pane" x="2" y="2" width="30" height="26" rx="1"/>'),
    screenPanel(fx, fy, 0, 34, 30, manifest),
    box(cx, cy, 0, 64, 44, 4),
    onPlane(FRONT(cx, cy + 44, 4), '<text class="iso-label" x="4" y="3.4" font-size="3">KUBERNETES</text>'),
    placeAt(rack([cx + 20, cy + 8], 26, 38, 'OPERATOR', [tutDelay(0), '', '']), [0, 0, 0], [0, 0, 4], 1),
    placeAt(hubBuilding((f) => `class="iso-pane iso-lit iso-tut-flash" ${tutDelay(1.5 + f * 0.2)}`, 'class="iso-beacon iso-lit iso-tut-blink" style="animation-delay: 1.5s"', false),
      [160, 80, 0], [hub[0], hub[1], 0], 0.32),
    box(mx, my, 0, 72, 48, 3),
    onPlane(TOP(mx, my, 3), '<path class="iso-detail" d="M 0 16 H 72 M 0 34 H 72 M 24 0 V 48 M 52 0 V 48"/>'
      + `<circle class="iso-pane iso-lit iso-tut-flash" cx="38" cy="26" r="7" ${tutDelay(3)}/>`),
    onPlane(FRONT(mx, my + 48, 3), '<text class="iso-label" x="4" y="2.6" font-size="2.6">SITES</text>'),
    pin(mx + 12, my + 8),
    pin(mx + 62, my + 10),
    pin(mx + 38, my + 26, 3),
  ], [-20, 32], 520)
}

// A scanner arch over a short belt: a release crate rides through it while a
// scan curtain lights the crate and the sign on the beam flashes.
// Alarm red for a failing check. Inline styles win over the accent classes, so
// it stays red whatever accent a page sets.
const ALARM = { top: '#ef4444', front: '#b91c1c', side: '#7f1d1d' }
const alarmStyle = (prop: 'fill' | 'stroke', seconds?: number) =>
  `style="${prop}: ${ALARM.top}${seconds === undefined ? '' : `; animation-delay: ${round1(seconds)}s`}"`
// A box painted alarm red: the same three faces, recoloured.
const alarmBox = (x: number, y: number, z: number, w: number, d: number, h: number) =>
  box(x, y, z, w, d, h).replace(/class="iso-face iso-(top|front|side)"/g, (match, face: keyof typeof ALARM) => `${match} style="fill: ${ALARM[face]}"`)

function scannerArch([x, y]: [number, number], label: string, flash: number, alarm = false) {
  const rollers = range(4, 22, 4).map((v) => `<line class="iso-detail" x1="2" y1="${v}" x2="32" y2="${v}"/>`).join('')
  const beacon = alarm
    ? `<g class="iso-lit iso-tut-blink" ${tutDelay(flash)}>${alarmBox(x + 14.5, y + 11, 35, 4, 4, 5)}</g>`
    : ''
  return box(x, y, 0, 34, 26, 3)
    + onPlane(TOP(x, y, 3), rollers)
    + box(x + 2, y + 11, 0, 4, 4, 28)
    + box(x + 10, y + 7, 3, 14, 12, 10)
    + onPlane(FRONT(x + 10, y + 19, 13), range(3, 12, 3).map((u) => `<line class="iso-detail" x1="${u}" y1="2" x2="${u}" y2="8"/>`).join(''))
    // The scan curtain; it turns red on the scanner that raises the alarm. The
    // red one blinks (opacity) rather than flashes, as a fill animation would win over its colour.
    + onPlane(FRONT(x + 6, y + 13, 28), alarm
      ? `<g opacity="0.45"><rect class="iso-lit iso-tut-blink" x="0" y="0" width="22" height="25" ${alarmStyle('fill', flash)}/></g>`
      : `<rect class="iso-pane iso-lit iso-tut-flash" x="0" y="0" width="22" height="25" opacity="0.35" ${tutDelay(flash)}/>`)
    + box(x + 28, y + 11, 0, 4, 4, 28)
    + box(x + 2, y + 11, 28, 30, 4, 7)
    + onPlane(FRONT(x + 2, y + 15, 35), `<rect class="iso-led iso-lit iso-tut-blink" x="2.5" y="2.3" width="3" height="2.4" ${alarm ? alarmStyle('fill', flash) : tutDelay(flash)}/>`
      + `<text class="iso-label" x="7.5" y="5" font-size="${label.length > 6 ? 3.1 : 3.8}">${label}</text>`)
    + beacon
}

// The release gate: a taller arch with a crate passing under it. Its sign
// always reads "0 CVEs" (on a plain face, not a pane, so lit or reduced-motion styles never wash it out) and its
// light blinks as the crate arrives. Anything with a finding never gets through.
function releaseGate([x, y]: [number, number], flash: number) {
  return box(x, y, 0, 40, 26, 3)
    + onPlane(TOP(x, y, 3), range(4, 22, 4).map((v) => `<line class="iso-detail" x1="2" y1="${v}" x2="38" y2="${v}"/>`).join(''))
    + box(x + 2, y + 11, 0, 5, 5, 34)
    + box(x + 13, y + 7, 3, 14, 12, 10)
    + onPlane(FRONT(x + 13, y + 19, 13), range(3, 12, 3).map((u) => `<line class="iso-detail" x1="${u}" y1="2" x2="${u}" y2="8"/>`).join(''))
    + box(x + 33, y + 11, 0, 5, 5, 34)
    + box(x + 2, y + 11, 34, 36, 5, 17)
    + onPlane(FRONT(x + 2, y + 16, 51), `<rect class="iso-led iso-lit iso-tut-blink" x="3" y="2.4" width="3" height="2.4" ${tutDelay(flash)}/>`
      + '<text class="iso-label" x="8" y="4.9" font-size="3.2">RELEASE GATE</text>'
      + '<rect class="iso-face iso-side" x="3" y="6.6" width="30" height="8.4" rx="1"/>'
      + '<path class="iso-det" d="M 5.8 10.8 L 7.6 12.6 L 10.8 9"/>'
      + '<text class="iso-screen-text" x="13" y="13.2" font-size="5.6" font-weight="700">0 CVEs</text>')
}

// Zero known CVEs: a release crate leaves the build, rides through three
// scanners and the release gate, is signed, and is admitted to production.
// TRIVY raises a red alarm, as the gate does for any image with a finding.
function blogReleaseGate(): FigureDrawing {
  const [bx, by] = at(-262, 34)
  const scanners = [['GOVULNCHECK', at(-180, 36)], ['TRIVY', at(-100, 36)], ['SBOM', at(-20, 36)]] as const
  const [gx, gy] = at(62, 34)
  const [sx, sy] = at(150, 34)
  const [px, py] = at(222, 30)
  const stops: [number, number][][] = [
    [[bx + 34, by + 12], [scanners[0][1][0], scanners[0][1][1] + 13]],
    ...scanners.slice(0, -1).map(([, [x, y]], k) => [[x + 34, y + 13], [scanners[k + 1][1][0], scanners[k + 1][1][1] + 13]] as [number, number][]),
    [[scanners[2][1][0] + 34, scanners[2][1][1] + 13], [gx, gy + 13]],
    [[gx + 40, gy + 13], [sx, sy + 9]],
    [[sx + 24, sy + 9], [px, py + 13]],
  ]
  const segments = stops.map(([a, b]) => route(a, b, 2))
  const floor = segments.map((d) => tutWire(d)).join('') + segments.map((d, k) => tutPulse(d, k * 0.9)).join('')
  return tutBanner(floor, [
    box(bx, by, 0, 34, 24, 16),
    onPlane(FRONT(bx, by + 24, 16), `<rect class="iso-led iso-lit iso-tut-blink" x="3" y="4.5" width="4" height="2.4" ${tutDelay(-1.5)}/>`
      + '<text class="iso-label" x="9.5" y="7.6" font-size="4.6">BUILD</text>'
      + '<line class="iso-detail" x1="3" y1="11" x2="31" y2="11"/>'),
    onPlane(SIDE(bx + 34, by + 24, 16), range(4, 20, 3).map((u) => `<line class="iso-detail" x1="${u}" y1="4" x2="${u}" y2="12"/>`).join('')),
    ...scanners.map(([label, spot], k) => scannerArch(spot, label, k * 0.9, label === 'TRIVY')),
    releaseGate([gx, gy], 2.7),
    box(sx, sy, 0, 24, 18, 14),
    onPlane(FRONT(sx, sy + 18, 14), '<text class="iso-label" x="3" y="5.4" font-size="3.6">SIGNED</text>'
      + `<circle class="iso-pane iso-lit iso-tut-flash" cx="12" cy="9.6" r="2.8" ${tutDelay(3.6)}/>`
      + '<path class="iso-wire" d="M 10.6 9.6 L 11.6 10.6 L 13.4 8.6"/>'),
    onPlane(SIDE(sx + 24, sy + 18, 14), range(4, 16, 3).map((u) => `<line class="iso-detail" x1="${u}" y1="3" x2="${u}" y2="11"/>`).join('')),
    rack([px, py], 26, 40, 'PROD', [`${tutDelay(4.5)}`, `${tutDelay(4.6)}`, '']),
  ], [-20, 30], 540)
}

// A lowered barrier in front of a guard booth, with a keycard reader whose
// light blinks: the Hub "you don't have access to this page" placeholder.
function noAccess(): FigureDrawing {
  const grid = range(0, 105, 15).map((at) =>
    `<line class="iso-grid" x1="${at}" y1="-5" x2="${at}" y2="60"/>`,
  ).join('') + range(0, 60, 15).map((at) =>
    `<line class="iso-grid" x1="0" y1="${at}" x2="105" y2="${at}"/>`,
  ).join('')

  const stripes = range(0, 66, 12).map((u) =>
    `<rect class="iso-no-access-stripe" x="${u + 3}" y="0" width="6" height="3"/>`,
  ).join('')

  const [haloX, haloY] = P(82, 44, 22)

  const markup = [
    onPlane(TOP(0, 0, 0), grid + '<line class="iso-no-access-stop" x1="22" y1="38" x2="100" y2="38"/>'),

    // Guard booth: body, windows on both faces and a door, then the roof.
    box(8, 0, 0, 24, 16, 30),
    onPlane(FRONT(8, 16, 30),
      '<rect class="iso-pane" x="4" y="6" width="16" height="10"/>'
      + '<line class="iso-no-access-mullion" x1="12" y1="6" x2="12" y2="16"/>'),
    onPlane(SIDE(32, 16, 30),
      '<rect class="iso-pane" x="3" y="6" width="10" height="10"/>'
      + '<rect class="iso-detail" x="4" y="19" width="8" height="11"/>'),
    box(6, -2, 30, 28, 20, 3),

    // Barrier: the rest at the far end, the housing, then the lowered arm.
    box(93, 28.5, 0, 3, 3, 15),
    box(10, 26, 0, 10, 8, 20),
    onPlane(FRONT(10, 34, 20), '<rect class="iso-detail" x="2" y="4" width="6" height="4"/>'),
    box(20, 29, 15, 76, 2, 3),
    onPlane(FRONT(20, 31, 18), stripes),

    `<ellipse class="iso-halo" cx="${haloX}" cy="${haloY}" rx="18" ry="14"/>`,

    // Keycard reader on a post, on the approach side of the barrier.
    box(81, 44, 0, 2.5, 2.5, 16),
    box(79, 42, 16, 6.5, 5, 8),
    onPlane(FRONT(79, 47, 24),
      '<rect class="iso-no-access-led iso-lit" x="1.5" y="1.5" width="3.5" height="1.5"/>'
      + '<rect class="iso-detail" x="1.5" y="4" width="3.5" height="2.5"/>'),
  ].join('')

  return {
    viewBox: frame([[6, -2, 33], [34, 18, 33], [0, -5, 0], [105, -5, 0], [105, 60, 0], [0, 60, 0], [96, 31, 18], [85.5, 47, 24]]),
    markup,
    glow: 1.6,
    bloom: 10,
  }
}

// A camera on a pole in the plaza of a big city, a question mark above it and
// search rings around its foot: the Devices page of a member who has no
// devices assigned ("which camera is mine?").
function lostCamera(): FigureDrawing {
  const grid = range(0, 120, 15).map(at =>
    `<line class="iso-grid" x1="${at}" y1="0" x2="${at}" y2="100"/>`
  ).join('') + range(0, 100, 15).map(at =>
    `<line class="iso-grid" x1="0" y1="${at}" x2="120" y2="${at}"/>`
  ).join('')

  // Windows on a face, a few of them lit; the count keeps the pattern stable.
  let windowIndex = 0
  const windows = (w: number, h: number) => {
    let out = ''
    for (let u = 3; u + 2.5 <= w - 2; u += 6) {
      for (let v = 5; v + 3.5 <= h - 3; v += 9) {
        windowIndex++
        out += (windowIndex * 7) % 13 === 0
          ? `<rect class="iso-lost-camera-window" x="${u}" y="${v}" width="2.5" height="3.5"/>`
          : `<rect class="iso-detail" x="${u}" y="${v}" width="2.5" height="3.5"/>`
      }
    }
    return out
  }
  const tower = (x: number, y: number, w: number, d: number, h: number) =>
    box(x, y, 0, w, d, h) + onPlane(FRONT(x, y + d, h), windows(w, h)) + onPlane(SIDE(x + w, y + d, h), windows(d, h))

  const [haloX, haloY] = P(66, 76, 4)
  const [markX, markY] = P(66, 73, 50)

  const markup = [
    onPlane(TOP(0, 0, 0), grid
      + '<path class="iso-wire iso-wire--dashed" d="M 0 24 H 120 M 24 24 V 100 M 92 24 V 100"/>'
      + '<circle class="iso-lost-camera-ping" cx="66" cy="76" r="13"/>'
      + '<circle class="iso-lost-camera-ping iso-lost-camera-ping--far" cx="66" cy="76" r="21"/>'),

    // The city behind and beside the plaza, back to front.
    tower(0, 0, 20, 18, 54),
    tower(26, 0, 18, 18, 78),
    tower(0, 30, 18, 20, 34),
    tower(50, 0, 22, 16, 44),
    tower(0, 58, 16, 16, 20),
    tower(78, 0, 18, 18, 64),
    tower(102, 0, 18, 16, 36),

    `<ellipse class="iso-halo" cx="${haloX}" cy="${haloY}" rx="24" ry="16"/>`,

    // The camera on its pole in the plaza: lens, recording light and the
    // question mark above it.
    box(64.5, 74.5, 0, 3, 3, 34),
    box(61, 62, 34, 10, 22, 9),
    onPlane(FRONT(61, 84, 43),
      '<circle class="iso-face iso-top" cx="5" cy="4.5" r="3.4"/>'
      + '<circle class="iso-detail" cx="5" cy="4.5" r="1.8"/>'),
    onPlane(SIDE(71, 84, 43), `<circle class="iso-lost-camera-led iso-lit" cx="4" cy="3" r="1.1"/>`),
    `<text class="iso-lost-camera-mark iso-lit" x="${markX}" y="${markY}" font-size="12" text-anchor="middle">?</text>`,

    // The towers in front of the plaza, on the right.
    tower(102, 30, 18, 20, 46),
    tower(104, 60, 16, 16, 26),
  ].join('')

  return {
    viewBox: frame([[0, 0, 54], [26, 0, 78], [44, 0, 78], [96, 0, 64], [120, 0, 36], [120, 30, 46], [120, 100, 0], [0, 100, 0], [0, 74, 0], [66, 73, 64]]),
    markup,
    glow: 1.6,
    bloom: 10,
  }
}

// Three plan tiers as steps, the highest at the back with a plan card hovering
// over it: any "subscribe to a plan" state (the Hub Devices page of a workspace
// without an active subscription). Each tier carries one more dot; the top
// tier's dots, outline and card are lit, and the card bobs over the top tier.
function subscribe(): FigureDrawing {
  const grid = range(0, 75, 15).map(at =>
    `<line class="iso-grid" x1="${at}" y1="0" x2="${at}" y2="45"/>`
  ).join('') + range(0, 45, 15).map(at =>
    `<line class="iso-grid" x1="0" y1="${at}" x2="75" y2="${at}"/>`
  ).join('')

  // Back to front: the top tier (level 2) first.
  const tier = (x: number, h: number, level: number) => {
    const dots = range(0, level, 1).map(k =>
      `<circle class="iso-subscribe-dot${level === 2 ? ' iso-subscribe-dot--on' : ''}" cx="${8 - level * 2.5 + k * 5}" cy="5" r="1.4"/>`
    ).join('')
    return box(x, 14, 0, 16, 16, h) + onPlane(FRONT(x, 30, h), dots)
  }

  const [haloX, haloY] = P(16, 22, 42)

  const markup = [
    onPlane(TOP(0, 0, 0), grid),

    tier(8, 28, 2),
    onPlane(TOP(8, 14, 28), '<rect class="iso-subscribe-pad" x="2" y="2" width="12" height="12"/>'),
    tier(30, 18, 1),
    tier(52, 10, 0),

    `<ellipse class="iso-halo" cx="${haloX}" cy="${haloY}" rx="22" ry="16"/>`,

    // The plan card over the top tier.
    '<g class="iso-subscribe-card">'
    + onPlane(FRONT(9, 22, 48),
      '<rect class="iso-subscribe-card-face iso-lit" width="14" height="9" rx="1"/>'
      + '<rect class="iso-subscribe-chip" x="2" y="2" width="3.4" height="2.6"/>'
      + '<line class="iso-subscribe-stripe" x1="2" y1="6.6" x2="11" y2="6.6"/>')
    + '</g>',
  ].join('')

  return {
    viewBox: frame([[0, 0, 0], [75, 0, 0], [75, 45, 0], [0, 45, 0], [8, 14, 28], [24, 14, 28], [9, 22, 48], [23, 22, 48], [68, 30, 10]]),
    markup,
    glow: 1.6,
    bloom: 10,
  }
}

// The setup of a clean install (the Hub platform setup wizard): one person on
// a lit path walking up to the open gate of a park that is ready for its first
// visitor (platform-setup); once the platform is set up they have walked
// through it and stand inside under some confetti (platform-setup-done). Only
// the gate's sign, the person's badge and some confetti are lit.
function platformSetup(entered: boolean): FigureDrawing {
  const grid = range(25, 95, 14).map(at =>
    `<line class="iso-grid" x1="${at}" y1="20" x2="${at}" y2="90"/>`
  ).join('') + range(20, 90, 14).map(at =>
    `<line class="iso-grid" x1="25" y1="${at}" x2="95" y2="${at}"/>`
  ).join('')

  // Bars on an open gate leaf.
  const bars = range(0, 4, 1).map(k => `<line class="iso-detail" x1="${2 + k * 2.6}" y1="2" x2="${2 + k * 2.6}" y2="22"/>`).join('')
    + '<line class="iso-detail" x1="1" y1="3" x2="12" y2="3"/>'

  const [signX, signY] = P(60, 47, 44)
  // The first visitor: on the path in front of the gate, or through it.
  const [px, py] = entered ? [55, 38] : [60.2, 70]
  const [badgeX, badgeY] = P(px, py + 3.8, 14.5)
  const visitor = box(px - 2.5, py - 1, 0, 2, 2, 8)
    + box(px + 0.5, py - 1, 0, 2, 2, 8)
    + cylinder(px, py, 8, 3.8, 10)
    + sphere(px, py, 22.4, 3.1, 'iso-face iso-top')
    + `<circle class="iso-led iso-lit" cx="${badgeX}" cy="${badgeY}" r="1.1"/>`

  // Confetti over the gate once the visitor is in: flat strips and dots in
  // screen space, a few lit, the rest paper and pale accent.
  const PIECES: [number, number, number, number][] = [
    [-44, -6, 30, 0], [-30, -16, -20, 1], [-18, -2, 55, 2], [-38, 14, -40, 1], [-8, -20, 10, 0],
    [6, -12, -35, 2], [22, -22, 25, 1], [38, -10, -15, 0], [52, -18, 40, 2], [56, 4, -30, 1],
    [44, 18, 15, 0], [-50, 26, 20, 2], [30, 4, 70, 3], [-24, 22, 0, 3], [12, -26, 0, 3], [62, 24, 0, 3],
  ]
  const confetti = PIECES.map(([x, y, angle, kind]) => kind === 3
    ? `<circle class="iso-led iso-lit" cx="${x}" cy="${y}" r="1"/>`
    : `<rect class="${['iso-led iso-lit', 'iso-pane', 'iso-face iso-top'][kind]}" x="-1.6" y="-0.7" width="3.2" height="1.4" transform="translate(${x} ${y}) rotate(${angle})"/>`,
  ).join('')

  const markup = [
    onPlane(TOP(0, 0, 0), grid
      + '<rect class="iso-pane" x="51" y="20" width="18" height="70"/>'),

    // The gate leaves stand open, swung back into the park.
    box(48, 29, 0, 1, 13, 24),
    onPlane(SIDE(49, 42, 24), bars),
    box(71, 29, 0, 1, 13, 24),
    onPlane(SIDE(72, 42, 24), bars),

    entered ? visitor : '',

    `<ellipse class="iso-halo" cx="${signX}" cy="${signY}" rx="24" ry="10"/>`,

    // The arch: two pillars with round caps and the crossbeam with its sign.
    box(40, 40, 0, 8, 8, 52),
    box(72, 40, 0, 8, 8, 52),
    box(38, 41, 40, 44, 6, 8),
    onPlane(FRONT(38, 47, 48), '<rect class="iso-window iso-lit" x="10" y="2" width="24" height="4" rx="1"/>'),
    sphere(44, 44, 55, 2.8, 'iso-face iso-top'),
    sphere(76, 44, 55, 2.8, 'iso-face iso-top'),

    entered ? confetti : visitor,
  ].join('')

  return {
    viewBox: frame([[25, 20, 0], [95, 20, 0], [95, 90, 0], [25, 90, 0], [40, 40, 58], [80, 48, 58], [60.2, 70, 25.5], [55, 38, 25.5]]),
    markup,
    glow: 1.6,
    bloom: 10,
  }
}

// Agent, zoomed in on one camera and the machine its Agent runs on. Both keep
// changing, a bullet, dome, PTZ and turret camera and a Raspberry Pi, mini PC,
// laptop and server, while the stream keeps flowing between them: any camera
// works with an Agent on any machine. The camera changes every 3s and the
// machine 1.5s later, so they keep pairing up differently; a ring of light
// sweeps up each turntable as its device changes. A 12s round.
function agentLink(): FigureDrawing {
  // Both turntables stand on grid crossings, with the stream along y 60.
  const [camX, camY] = [60, 60]
  const [hostX, hostY] = [140, 60]
  const cameras: [CameraKind, string][] = [['bullet', 'BULLET'], ['dome', 'DOME'], ['ptz', 'PTZ'], ['turret', 'TURRET']]
  const delay = (seconds: number) => `style="animation-delay: ${seconds}s"`
  const variant = (seconds: number, markup: string, first: boolean) =>
    `<g class="iso-agentlink-variant${first ? ' iso-agentlink-variant--first' : ''}" ${delay(seconds)}>${markup}</g>`

  const grid = range(20, 180, 20).map((x) => `<line class="iso-grid" x1="${x}" y1="8" x2="${x}" y2="132"/>`).join('')
    + range(20, 120, 20).map((y) => `<line class="iso-grid" x1="8" y1="${y}" x2="192" y2="${y}"/>`).join('')

  // The machines an Agent runs on, each with its recording light, drawn around
  // (150, 70) on the turntable's top (z 9) and moved onto the host turntable.
  const led = (x: number, y: number) => `<circle class="iso-led iso-lit iso-agentlink-rec" cx="${x}" cy="${y}" r="1.1"/>`
  const machines: [string, string][] = [
    ['RASPBERRY PI', range(0, 3, 1).map((k) => box(135 + (k % 2) * 28, 62 + Math.floor(k / 2) * 16, 9, 2, 2, 2)).join('')
      + box(133, 60, 11, 34, 22, 2)
      + box(137, 61, 13, 18, 1.6, 1.6)
      + box(141, 66, 13, 9, 9, 1.6)
      + box(152, 67, 13, 6, 7, 1.2)
      + box(161, 61, 13, 6, 6, 4) + box(161, 68, 13, 6, 6, 4) + box(161, 75, 13, 6, 6, 5)
      + onPlane(FRONT(133, 82, 13), led(3, 1))],
    ['MINI PC · DOCKER', box(136, 56, 9, 28, 28, 10)
      + onPlane(TOP(136, 56, 19), '<circle class="iso-detail" cx="14" cy="14" r="7"/><circle class="iso-detail" cx="14" cy="14" r="3"/>')
      + onPlane(FRONT(136, 84, 19), led(4, 4) + '<rect class="iso-detail" x="10" y="3" width="4" height="2.4"/><rect class="iso-detail" x="16" y="3" width="4" height="2.4"/>')],
    ['LAPTOP · DOCKER', box(132, 58, 9, 36, 26, 2)
      + onPlane(TOP(132, 58, 11), range(0, 3, 1).map((r) => `<line class="iso-detail" x1="4" y1="${6 + r * 4}" x2="32" y2="${6 + r * 4}"/>`).join('')
        + '<rect class="iso-detail" x="12" y="19" width="12" height="5" rx="1"/>')
      + box(132, 56, 11, 36, 2, 22)
      + onPlane(FRONT(132, 58, 33), '<rect class="iso-pane" x="2" y="2" width="32" height="17" rx="1"/>'
        + '<rect class="iso-det" x="13" y="5" width="7" height="11"/>' + led(5, 5))],
    ['SERVER · KUBERNETES', box(134, 56, 9, 32, 28, 30)
      + onPlane(FRONT(134, 84, 39), range(1, 2, 1).map((u) => `<line class="iso-detail" x1="0" y1="${u * 10}" x2="32" y2="${u * 10}"/>`).join('')
        + range(0, 2, 1).map((u) => led(4, 5 + u * 10)
          + range(0, 3, 1).map((k) => `<rect class="iso-detail" x="${10 + k * 5.5}" y="${3 + u * 10}" width="4" height="4"/>`).join('')).join(''))
      + onPlane(SIDE(166, 84, 39), range(4, 25, 4).map((u) => `<line class="iso-detail" x1="${u}" y1="4" x2="${u}" y2="26"/>`).join(''))],
  ]

  const ring = (cls: string, x: number, y: number, r: number, seconds: number) =>
    `<g class="iso-agentlink-ring ${cls}" ${delay(seconds)}>`
    + onPlane(TOP(0, 0, 9), `<circle class="iso-agentlink-ring-line iso-lit" cx="${x}" cy="${y}" r="${r}"/>`) + '</g>'

  const markup = [
    // Plate with a grid, the two zone labels, each device's name and the stream.
    box(0, 0, 0, 200, 140, 6),
    onPlane(TOP(0, 0, 6), '<rect class="iso-detail" x="6" y="6" width="188" height="128" rx="8"/>'
      + grid
      // Labels sit on the grid rows, centred under their device; RTSP is
      // centred between the two.
      + `<text class="iso-label iso-label--zone" x="${camX}" y="120" font-size="6" text-anchor="middle">ANY CAMERA</text>`
      + `<text class="iso-label iso-label--zone" x="${hostX}" y="120" font-size="6" text-anchor="middle">ANY MACHINE</text>`
      + cameras.map(([, name], k) => variant(k * 3, `<text class="iso-label" x="${camX}" y="100" font-size="5" text-anchor="middle">${name}</text>`, k === 0)).join('')
      + machines.map(([name], k) => variant(k * 3 + 1.5, `<text class="iso-label" x="${hostX}" y="100" font-size="5" text-anchor="middle">${name}</text>`, k === 0)).join('')
      + `<text class="iso-label" x="${(camX + hostX) / 2}" y="${camY - 2}" font-size="4.6" text-anchor="middle">RTSP</text>`
      + `<path class="iso-wire" d="M ${camX + 16} ${camY} H ${hostX - 25}"/>`
      + `<path class="iso-pulse iso-lit iso-agentlink-stream" d="M ${camX + 16} ${camY} H ${hostX - 25}" pathLength="1000"/>`),

    // Camera on its turntable.
    cylinder(camX, camY, 6, 16, 3),
    box(camX - 2, camY - 2, 9, 4, 4, 20),
    cameras.map(([kind], k) => variant(k * 3,
      kind === 'bullet' ? cameraHead('bullet', camX + 5, camY + 3, 29) : cameraHead(kind, camX, camY, 29), k === 0)).join(''),
    ring('iso-agentlink-ring--camera', camX, camY, 17, 0),

    // The machine running the Agent, on its turntable.
    cylinder(hostX, hostY, 6, 25, 3),
    machines.map(([, drawing], k) => variant(k * 3 + 1.5, placeAt(drawing, [150, 70, 0], [hostX, hostY, 0], 1), k === 0)).join(''),
    ring('iso-agentlink-ring--host', hostX, hostY, 26, 1.5),
  ].join('')

  return {
    viewBox: frame([[0, 0, 0], [200, 0, 0], [0, 140, 0], [200, 140, 0], [camX, camY - 16, 56], [hostX, hostY - 14, 42]], 10),
    markup,
    glow: 1.6,
    bloom: 10,
  }
}

// An empty watchlist board on its stand with a bell hovering over it, and a camera wired to it: the Hub Watchlist without alerts. The rows are empty outlines,
// the wire is dashed (nothing comes in yet), the bell swings now and then with
// two rings around it and the camera's recording light blinks.
function watchlist(): FigureDrawing {
  const grid = range(0, 90, 15).map(at =>
    `<line class="iso-grid" x1="${at}" y1="0" x2="${at}" y2="60"/>`
  ).join('') + range(0, 60, 15).map(at =>
    `<line class="iso-grid" x1="0" y1="${at}" x2="90" y2="${at}"/>`
  ).join('')

  // Empty rows on the board: a check box and a dashed line where an alert goes.
  const rows = range(0, 2, 1).map(k =>
    `<rect class="iso-detail" x="4" y="${13 + k * 9}" width="5" height="5" rx="0.6"/>`
    + `<line class="iso-detail iso-watchlist-row" x1="12" y1="${15.5 + k * 9}" x2="38" y2="${15.5 + k * 9}"/>`
  ).join('')

  // The bell hovers over the middle of the board: neutral faces like the rest,
  // only its band, clapper and rings lit. It bobs, and swings from its knob.
  const [bellX, bellY] = P(56, 26, 90)
  const bell = '<g class="iso-watchlist-float">'
    + `<g transform="translate(${bellX} ${bellY}) scale(1.35)">`
    + '<path class="iso-watchlist-ring iso-lit" d="M -9 8 A 9 9 0 0 0 -9 15 M -12.5 7 A 13 13 0 0 0 -12.5 17"/>'
    + '<path class="iso-watchlist-ring iso-lit" d="M 9 8 A 9 9 0 0 1 9 15 M 12.5 7 A 13 13 0 0 1 12.5 17"/>'
    + '<g class="iso-watchlist-bell">'
    // The clapper hangs inside: drawn first, so only its ball shows below the
    // lip. It swings a beat behind the bell, which makes it strike.
    + '<g class="iso-watchlist-clapper">'
    + '<line class="iso-watchlist-clapper-rod" x1="0" y1="3" x2="0" y2="14.5"/>'
    + '<circle class="iso-watchlist-clapper-ball iso-lit" cx="0" cy="15.5" r="1.45"/>'
    + '</g>'
    // Crown loop, then the body: narrow crown, waist and a flared lip.
    + '<path class="iso-watchlist-loop" d="M -1.3 2.6 V 1.4 A 1.3 1.3 0 0 1 1.3 1.4 V 2.6"/>'
    + '<path class="iso-watchlist-body" d="M -7 13.4 C -6.2 12.8 -5.1 12 -4.6 10.6 C -4 9 -3.6 6.5 -3.4 4.2 C -3.4 2.7 -1.9 2.2 0 2.2 C 1.9 2.2 3.4 2.7 3.4 4.2 C 3.6 6.5 4 9 4.6 10.6 C 5.1 12 6.2 12.8 7 13.4 A 7 1.8 0 0 1 -7 13.4 Z"/>'
    // Shade on the right flank and a highlight down the left one.
    + '<path class="iso-watchlist-shade" d="M 1.4 2.3 C 2.7 2.5 3.4 3.1 3.4 4.2 C 3.6 6.5 4 9 4.6 10.6 C 5.1 12 6.2 12.8 7 13.4 A 7 1.8 0 0 1 3.6 15 C 3.1 11.5 2.6 6.5 1.4 2.3 Z"/>'
    + '<path class="iso-watchlist-gleam" d="M -2.3 4.6 C -2.4 7 -2.7 9.2 -3.3 10.9"/>'
    // Shoulder line, the lit sound bow and the rim just above the lip.
    + '<path class="iso-detail" d="M -3.45 5.3 Q 0 6.2 3.45 5.3"/>'
    + '<path class="iso-watchlist-band iso-lit" d="M -4.9 11.2 Q 0 12.7 4.9 11.2"/>'
    + '<path class="iso-detail" d="M -6.6 13 A 6.6 1.5 0 0 0 6.6 13"/>'
    + '<path class="iso-face iso-watchlist-outline" d="M -7 13.4 C -6.2 12.8 -5.1 12 -4.6 10.6 C -4 9 -3.6 6.5 -3.4 4.2 C -3.4 2.7 -1.9 2.2 0 2.2 C 1.9 2.2 3.4 2.7 3.4 4.2 C 3.6 6.5 4 9 4.6 10.6 C 5.1 12 6.2 12.8 7 13.4 A 7 1.8 0 0 1 -7 13.4 Z"/>'
    + '</g></g></g>'

  const markup = [
    onPlane(TOP(0, 0, 0), grid
      + '<path class="iso-wire iso-wire--dashed" d="M 13 46 H 46 V 30"/>'),

    // The camera on its pole, left in front.
    box(11.5, 44.5, 0, 3, 3, 26),
    box(8, 32, 26, 10, 18, 8),
    onPlane(FRONT(8, 50, 34),
      '<circle class="iso-face iso-top" cx="5" cy="4" r="3.2"/>'
      + '<circle class="iso-detail" cx="5" cy="4" r="1.7"/>'),
    onPlane(SIDE(18, 50, 34), '<circle class="iso-watchlist-led iso-lit" cx="4" cy="3" r="1.1"/>'),

    // The board on its stand: a header strip and three empty rows.
    box(32, 22, 0, 48, 8, 3),
    box(34, 24, 3, 44, 4, 46),
    onPlane(FRONT(34, 28, 49),
      '<rect class="iso-watchlist-header" x="4" y="4" width="14" height="3.5" rx="0.6"/>'
      + '<line class="iso-detail" x1="21" y1="5.75" x2="40" y2="5.75"/>'
      + rows),

    `<ellipse class="iso-halo" cx="${bellX}" cy="${bellY + 13}" rx="20" ry="17"/>`,
    bell,
  ].join('')

  return {
    viewBox: frame([[0, 0, 0], [90, 0, 0], [90, 60, 0], [0, 60, 0], [34, 24, 49], [78, 24, 49], [8, 32, 34], [56, 26, 94], [56, 26, 66]], 14),
    markup,
    glow: 1.6,
    bloom: 10,
  }
}

// A trigger block feeds a decision block that splits the flow in two: one branch
// is done and ends in a message block, the other is dashed and ends in an empty
// slot with a lit "+" card hovering over it, for the Hub Workflows page without
// workflows ("create your own"). A pulse runs down the trunk, the fork lights,
// the pulse runs both branches, the message flashes and the slot's halo flares.
function workflows(): FigureDrawing {
  const grid = range(0, 105, 15).map(at =>
    `<line class="iso-grid" x1="${at}" y1="0" x2="${at}" y2="70"/>`
  ).join('') + range(0, 70, 17.5).map(at =>
    `<line class="iso-grid" x1="0" y1="${at}" x2="105" y2="${at}"/>`
  ).join('')

  const block = (x: number, y: number, icon: string) =>
    box(x, y, 0, 16, 16, 12) + onPlane(TOP(x, y, 12), icon)

  const trunk = 'M 18 35 H 36'
  const up = 'M 52 31 H 63 Q 67 31 67 27 V 16 Q 67 12 71 12 H 82'
  const down = 'M 52 39 H 63 Q 67 39 67 43 V 54 Q 67 58 71 58 H 82'
  const [haloX, haloY] = P(90, 58, 8)

  const markup = [
    onPlane(TOP(0, 0, 0), grid
      + `<path class="iso-wire" d="${trunk}"/>`
      + `<path class="iso-wire" d="${up}"/>`
      + `<path class="iso-wire iso-workflows-wire" d="${down}"/>`
      + `<path class="iso-pulse iso-lit iso-workflows-pulse iso-workflows-pulse--trunk" d="${trunk}" pathLength="1000"/>`
      + `<path class="iso-pulse iso-lit iso-workflows-pulse iso-workflows-pulse--branch" d="${up}" pathLength="1000"/>`
      + `<path class="iso-pulse iso-lit iso-workflows-pulse iso-workflows-pulse--branch" d="${down}" pathLength="1000"/>`
      + '<rect class="iso-workflows-slot" x="82" y="50" width="16" height="16" rx="1"/>'),

    // The trigger: a lit bolt.
    block(2, 27, '<path class="iso-workflows-bolt iso-lit" d="M 9.6 2.6 L 5 8.6 H 8.2 L 6.4 13.4 L 11 7.4 H 7.8 Z"/>'),
    // The decision: a fork that splits the flow in two.
    block(36, 27, '<path class="iso-workflows-fork" d="M 2.5 8 H 7 M 7 3.5 V 12.5 M 7 3.5 H 13 M 7 12.5 H 13"/>'
      + '<circle class="iso-workflows-node iso-lit" cx="7" cy="8" r="1.6"/>'),
    // One branch is done: it sends a message.
    block(82, 4, '<g class="iso-workflows-mail"><rect x="3" y="4.5" width="10" height="7" rx="0.6"/>'
      + '<path d="M 3 4.5 L 8 8.4 L 13 4.5"/></g>'),

    `<ellipse class="iso-halo" cx="${haloX}" cy="${haloY}" rx="18" ry="14"/>`,

    // The other branch is still empty: a "+" card hovers over its slot.
    '<g class="iso-workflows-card">'
    + onPlane(FRONT(83, 58, 15),
      '<rect class="iso-workflows-card-face iso-lit" width="14" height="10" rx="1"/>'
      + '<path class="iso-workflows-plus" d="M 7 2.4 V 7.6 M 4.4 5 H 9.6"/>')
    + '</g>',
  ].join('')

  return {
    viewBox: frame([[0, 0, 0], [105, 0, 0], [105, 70, 0], [0, 70, 0], [2, 27, 12], [82, 4, 12], [83, 58, 25], [97, 58, 25]]),
    markup,
    glow: 1.6,
    bloom: 10,
  }
}

// An empty evidence box with a lit recording clip hovering over it: the Hub
// Cases page without cases ("go to the media section and select a media item").
// The clip drops into the box behind its near wall and fades, the box's label
// lights as the case is made, and the clip appears again above.
function cases(): FigureDrawing {
  const grid = range(0, 90, 15).map(at =>
    `<line class="iso-grid" x1="${at}" y1="12" x2="${at}" y2="72"/>`
  ).join('') + range(12, 72, 15).map(at =>
    `<line class="iso-grid" x1="0" y1="${at}" x2="90" y2="${at}"/>`
  ).join('')

  // The box: x 24..68, y 26..56, 16 high, open at the top.
  const [haloX, haloY] = P(46, 41, 0)

  const markup = [
    onPlane(TOP(0, 0, 0), grid),

    // Inside: the floor and the two far walls.
    onPlane(TOP(24, 26, 0), '<rect class="iso-face iso-cases-floor" width="44" height="30"/>'),
    `<rect class="iso-face iso-cases-inner" transform="${FRONT(24, 26, 16)}" width="44" height="16"/>`,
    `<rect class="iso-face iso-cases-inner iso-cases-inner--side" transform="${SIDE(24, 56, 16)}" width="30" height="16"/>`,

    `<ellipse class="iso-halo" cx="${haloX}" cy="${haloY}" rx="20" ry="12"/>`,

    // The clip: a lit frame with a play mark and a scrub bar. Drawn before the
    // near walls, so they hide it as it drops in.
    '<g class="iso-cases-clip">'
    + onPlane(FRONT(34, 50, 46),
      '<rect class="iso-cases-frame iso-lit" width="24" height="16" rx="1"/>'
      + '<path class="iso-cases-play iso-lit" d="M 10 4.2 L 15.6 7.6 L 10 11 Z"/>'
      + '<line class="iso-cases-scrub" x1="3.5" y1="13.4" x2="20.5" y2="13.4"/>'
      + '<line class="iso-cases-scrub iso-cases-scrub--done iso-lit" x1="3.5" y1="13.4" x2="10.5" y2="13.4"/>')
    + '</g>',

    // The near walls, the rim and the label.
    `<rect class="iso-face iso-front" transform="${FRONT(24, 56, 16)}" width="44" height="16"/>`,
    `<rect class="iso-face iso-side" transform="${SIDE(68, 56, 16)}" width="30" height="16"/>`,
    onPlane(TOP(24, 26, 16), '<rect class="iso-cases-rim" width="44" height="30"/>'),
    onPlane(FRONT(24, 56, 16), '<rect class="iso-cases-label" x="15" y="4" width="14" height="7" rx="0.8"/>'
      + '<line class="iso-detail" x1="17.5" y1="6.6" x2="26.5" y2="6.6"/>'
      + '<line class="iso-detail" x1="17.5" y1="8.6" x2="23" y2="8.6"/>'),
  ].join('')

  return {
    viewBox: frame([[0, 12, 0], [90, 12, 0], [90, 72, 0], [0, 72, 0], [34, 50, 52], [58, 50, 52], [68, 26, 16]]),
    markup,
    glow: 1.6,
    bloom: 10,
  }
}

// A wall of six empty screens on its plinth, wired to a small tablet in front:
// the Hub Videowalls page without videowalls (live view for external users and
// devices). A live feed lights one screen at a time (a frame and a play mark);
// each time a pulse runs down the dashed link and the tablet lights with it.
function videowall(): FigureDrawing {
  const grid = range(0, 105, 15).map(at =>
    `<line class="iso-grid" x1="${at}" y1="0" x2="${at}" y2="60"/>`
  ).join('') + range(0, 60, 15).map(at =>
    `<line class="iso-grid" x1="0" y1="${at}" x2="105" y2="${at}"/>`
  ).join('')

  // Three screens a row, two rows; the feed lights them in this order.
  const order = [0, 4, 2]
  const tiles = range(0, 5, 1).map(k => {
    const x = round1(3 + (k % 3) * 16.6)
    const y = 3 + Math.floor(k / 3) * 16
    const lit = order.indexOf(k)
    return `<rect class="iso-videowall-screen" x="${x}" y="${y}" width="14.6" height="14" rx="0.8"/>`
      + (lit < 0 ? '' : `<g class="iso-videowall-live iso-videowall-live--${lit}">`
        + `<rect class="iso-videowall-frame iso-lit" x="${x}" y="${y}" width="14.6" height="14" rx="0.8"/>`
        + `<path class="iso-videowall-play iso-lit" d="M ${round1(x + 5.8)} ${y + 4.4} L ${round1(x + 10)} ${y + 7} L ${round1(x + 5.8)} ${y + 9.6} Z"/>`
        + '</g>')
  }).join('')

  const link = 'M 64 28 V 42 Q 64 47 69 47 H 86'
  const [haloX, haloY] = P(91, 48, 9)

  const markup = [
    onPlane(TOP(0, 0, 0), grid
      + `<path class="iso-wire iso-videowall-wire" d="${link}"/>`
      + `<path class="iso-pulse iso-lit iso-videowall-pulse" d="${link}" pathLength="1000"/>`),

    // The wall: a plinth and a thin panel with the screens on its front.
    box(14, 20, 0, 58, 8, 3),
    box(16, 22, 3, 54, 4, 36),
    onPlane(FRONT(16, 26, 39), tiles),

    `<ellipse class="iso-halo" cx="${haloX}" cy="${haloY}" rx="14" ry="10"/>`,

    // The tablet on a small foot, showing what the wall shares.
    box(87, 45, 0, 8, 5, 2),
    box(83, 47, 2, 16, 2.5, 13),
    onPlane(FRONT(83, 49.5, 15), '<rect class="iso-videowall-screen" x="1.4" y="1.4" width="13.2" height="10.2" rx="0.7"/>'
      + '<g class="iso-videowall-mirror"><rect class="iso-videowall-frame iso-lit" x="1.4" y="1.4" width="13.2" height="10.2" rx="0.7"/>'
      + '<path class="iso-videowall-play iso-lit" d="M 6.6 4 L 10.2 6.5 L 6.6 9 Z"/></g>'),
  ].join('')

  return {
    viewBox: frame([[0, 0, 0], [105, 0, 0], [105, 60, 0], [0, 60, 0], [16, 22, 39], [70, 22, 39], [99, 47, 15]]),
    markup,
    glow: 1.6,
    bloom: 10,
  }
}

const FIGURES: Record<IsoFigure, (options: IsoRenderOptions) => FigureDrawing> = {
  agent,
  away,
  activate,
  'control-tower': controlTower,
  hub,
  vault,
  factory,
  ecosystem: (options) => ecosystem(options.links),
  'tutorial-agent-install': tutorialAgentInstall,
  'tutorial-agent-camera': tutorialAgentCamera,
  'tutorial-hub-workflow-stage': tutorialHubWorkflowStage,
  'tutorial-hub-moq-relay': tutorialHubMoqRelay,
  'tutorial-hub-transports': tutorialHubTransports,
  'tutorial-hub-hls': tutorialHubHls,
  'tutorial-hub-webrtc-turn': tutorialHubWebrtcTurn,
  'tutorial-hub-operator': tutorialHubOperator,
  'blog-release-gate': blogReleaseGate,
  'no-access': noAccess,
  'lost-camera': lostCamera,
  subscribe,
  'platform-setup': () => platformSetup(false),
  'platform-setup-done': () => platformSetup(true),
  'agent-link': agentLink,
  watchlist,
  workflows,
  cases,
  videowall,
}

/**
 * The complete <svg> for a figure, or '' for an unknown name. `id` must be
 * unique on the page: it names this instance's glow filters, which the
 * stylesheet only switches on when the illustration glows. `options.links`
 * turns the ecosystem figure's zones into links.
 */
export function renderIsoSvg(figure: IsoFigure, id: string, options: IsoRenderOptions = {}) {
  const build = FIGURES[figure]
  if (!build) {
    return ''
  }

  const { viewBox, markup, glow, bloom, loop, classes } = build(options)
  const [x, y, width, height] = viewBox.split(' ').map(Number)
  // Filters work in scene units over a generous region: a perfectly straight
  // wire has a zero-height bounding box and would vanish under the default one.
  const region = `filterUnits="userSpaceOnUse" x="${x - width}" y="${y - height}" width="${width * 3}" height="${height * 3}"`

  return `<svg class="iso-figure iso-figure--${figure}${classes ? ` ${classes}` : ''}" viewBox="${viewBox}" focusable="false"${loop ? ` data-iso-loop="${loop}"` : ''}`
    + ` style="--iso-glow: url(#${id}); --iso-bloom: url(#${id}-bloom)">`
    + `<defs><filter id="${id}" ${region}>`
    + `<feGaussianBlur stdDeviation="${glow}" result="blur"/>`
    + '<feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>'
    + '</filter>'
    + `<filter id="${id}-bloom" ${region}><feGaussianBlur stdDeviation="${bloom}"/></filter></defs>`
    + markup
    + '</svg>'
}
