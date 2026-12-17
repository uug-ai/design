import type { Meta, StoryObj } from '@storybook/react-vite'
import { useEffect, useRef, useState } from 'react'
import { Next } from '../next'

const meta = {
  title: 'Proposals/Foundations',
  parameters: {
    docs: {
      description: {
        component: 'Proposals from the Hub design review of December 2026. Not in production. The review measured 67 font sizes, 56 corner radii, 176 shadows and about 370 hard-coded colours in hub-frontend; these pages propose the small set of tokens that would replace them. Use the Hub theme toolbar to see the dark values.',
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

function luminance(rgb: number[]) {
  const [r, g, b] = rgb.map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
function parse(color: string) {
  // A build may shorten #ffffff to #fff, so both forms are read.
  const raw = color.trim().replace('#', '')
  const hex = raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
}
function contrast(a: string, b: string) {
  const [x, y] = [luminance(parse(a)), luminance(parse(b))]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

/** Reads the proposal tokens as the browser resolved them, so the figures follow the theme toolbar. */
function useTokens(names: string[]) {
  const ref = useRef<HTMLDivElement>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  useEffect(() => {
    const read = () => {
      if (!ref.current) return
      const style = getComputedStyle(ref.current)
      setValues(Object.fromEntries(names.map((n) => [n, style.getPropertyValue(n).trim()])))
    }
    read()
    const observer = new MutationObserver(read)
    const themed = ref.current?.closest('[data-hub-theme]')
    if (themed) observer.observe(themed, { attributes: true })
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return { ref, values }
}

const PAIRS: { name: string; fg: string; bg: string; use: string; min: number }[] = [
  { name: 'Text', fg: '--n-text', bg: '--n-surface', use: 'Titles, values, body', min: 4.5 },
  { name: 'Text 2', fg: '--n-text-2', bg: '--n-surface', use: 'Descriptions, table cells', min: 4.5 },
  { name: 'Text 3', fg: '--n-text-3', bg: '--n-surface', use: 'Captions, column headers, placeholders', min: 4.5 },
  { name: 'Text 3 on page', fg: '--n-text-3', bg: '--n-bg', use: 'Captions on the page background', min: 4.5 },
  { name: 'Accent', fg: '--n-accent', bg: '--n-surface', use: 'Links, active item', min: 4.5 },
  { name: 'On accent', fg: '--n-on-accent', bg: '--n-accent', use: 'Primary button label', min: 4.5 },
  { name: 'Accent on soft', fg: '--n-accent', bg: '--n-accent-soft', use: 'Active navigation item', min: 4.5 },
  { name: 'Success', fg: '--n-success', bg: '--n-success-soft', use: 'Online, approved', min: 4.5 },
  { name: 'Warning', fg: '--n-warning', bg: '--n-warning-soft', use: 'Idle, needs attention', min: 4.5 },
  { name: 'Danger', fg: '--n-danger', bg: '--n-danger-soft', use: 'Offline, destructive', min: 4.5 },
  { name: 'Info', fg: '--n-info', bg: '--n-info-soft', use: 'Neutral notices', min: 4.5 },
  { name: 'Strong border', fg: '--n-border-strong', bg: '--n-surface', use: 'Input and button outlines', min: 1.4 },
]

// Measured in the review on hub-frontend's light theme (scss/_app.variables.scss).
const TODAY: [string, string, string, string][] = [
  ['--text-light on white', 'hsl(0, 5%, 63%)', '2.68', 'Field labels, table headers, captions'],
  ['White on --success', 'hsl(131, 31%, 52%)', '2.80', 'Success button label'],
  ['White on --warning', 'hsl(47, 86%, 47%)', '1.99', 'Warning badge label'],
  ['--info on white', 'hsl(205, 74%, 53%)', '3.21', 'Info text'],
  ['--hub on dark card', '#84569f', '2.47', 'Active navigation item and links in dark theme'],
  ['--alert on dark card', 'hsl(2, 58%, 48%)', '2.52', 'Error text in dark theme'],
]

export const Colour: Story = {
  render: function ColourStory() {
    const { ref, values } = useTokens([...new Set(PAIRS.flatMap((p) => [p.fg, p.bg]))])
    return <Next><div className="n-doc" ref={ref}>
      <section className="n-doc-section">
        <span className="n-eyebrow">Proposal</span>
        <h2 className="n-h2">Colour by role, checked for contrast</h2>
        <p className="n-doc-note">Every pair below is a foreground and the background it is used on. The ratio is computed in this page from the live token values, so it stays true when a token changes. Text needs 4.5:1 (WCAG AA); control outlines are held to a lower bar here and backed by a fill or label.</p>
        <div className="n-grid">
          {PAIRS.map((p) => {
            const fg = values[p.fg], bg = values[p.bg]
            const ratio = fg && bg ? contrast(fg, bg) : 0
            return <div key={p.name} className="n-swatch">
              <div className="n-swatch-chip" style={{ background: `var(${p.bg})`, color: `var(${p.fg})` }}>{p.name}</div>
              <div className="n-swatch-meta">
                <b>{p.fg.replace('--n-', '')} on {p.bg.replace('--n-', '')}</b>
                <span>{p.use}</span>
                <span className={ratio >= p.min ? 'n-pass' : 'n-fail'}>{ratio ? `${ratio.toFixed(2)}:1 ${ratio >= p.min ? 'passes' : 'fails'}` : '…'}</span>
              </div>
            </div>
          })}
        </div>
      </section>
      <section className="n-doc-section">
        <span className="n-eyebrow">Today</span>
        <h2 className="n-h2">Pairs in production that fall short</h2>
        <div className="n-panel" style={{ padding: 0 }}><table className="n-spec">
          <thead><tr><th>Pair</th><th>Value</th><th>Ratio</th><th>Where it shows</th></tr></thead>
          <tbody>{TODAY.map(([pair, value, ratio, where]) => <tr key={pair}>
            <td>{pair}</td><td><code>{value}</code></td><td className="n-fail">{ratio}:1</td><td>{where}</td>
          </tr>)}</tbody>
        </table></div>
      </section>
    </div></Next>
  },
}

const SCALE: [string, string, string, string][] = [
  ['n-display', 'Display', 'Outfit 600 · 48/52', 'One hero figure per page'],
  ['n-h1', 'Heading 1', 'Outfit 600 · 32/40', 'Page title'],
  ['n-h2', 'Heading 2', 'Outfit 600 · 24/32', 'Section title, dialog title'],
  ['n-h3', 'Heading 3', 'Inter 600 · 18/26', 'Card title, empty-state title'],
  ['n-body-l', 'Body large', 'Inter 400 · 16/24', 'Page description, form input'],
  ['n-body', 'Body', 'Inter 400 · 14/20', 'Default interface text'],
  ['n-label', 'Label', 'Inter 500 · 13/18', 'Field label, button, navigation'],
  ['n-caption', 'Caption', 'Inter 500 · 12/16', 'Metadata, column header. Nothing smaller.'],
]

export const Typography: Story = {
  render: () => <Next><div className="n-doc">
    <section className="n-doc-section">
      <span className="n-eyebrow">Proposal</span>
      <h2 className="n-h2">Eight sizes, two families</h2>
      <p className="n-doc-note">hub-frontend declares 67 different font sizes, from 8px to 40px, and about 170 declarations set text below 12px. The brand uses Outfit for headings; Hub uses Inter for everything, so its pages have no display voice. This scale gives headings to Outfit, keeps Inter for the interface, and stops at 12px. Counts, times and versions use tabular figures so columns do not shift as values change.</p>
      <div className="n-panel" style={{ padding: 0 }}><table className="n-spec">
        <thead><tr><th>Sample</th><th>Role</th><th>Spec</th><th>Use</th></tr></thead>
        <tbody>{SCALE.map(([cls, role, spec, use]) => <tr key={cls}>
          <td><span className={cls} style={{ color: 'var(--n-text)' }}>{cls === 'n-display' ? '5 of 6' : 'Loading dock'}</span></td>
          <td>{role}</td><td><code>{spec}</code></td><td>{use}</td>
        </tr>)}</tbody>
      </table></div>
    </section>
  </div></Next>,
}

export const ShapeDepthAndMotion: Story = {
  name: 'Shape, depth and motion',
  render: () => <Next><div className="n-doc">
    <section className="n-doc-section">
      <span className="n-eyebrow">Proposal</span>
      <h2 className="n-h2">Three radii</h2>
      <p className="n-doc-note">Today: 56 different radius values around a 4px base. Proposed: 6px for controls, 10px for cards, 16px for dialogs and large surfaces; full round only for pills and avatars.</p>
      <div className="n-row">
        {[['6', 'Control', 'var(--n-radius-s)'], ['10', 'Card', 'var(--n-radius-m)'], ['16', 'Dialog', 'var(--n-radius-l)']].map(([px, name, r]) => <div key={px} style={{ width: 140, height: 96, display: 'grid', placeItems: 'center', background: 'var(--n-surface)', border: '1px solid var(--n-border-strong)', borderRadius: r }}>
          <span className="n-label">{name} · {px}px</span>
        </div>)}
      </div>
    </section>
    <section className="n-doc-section">
      <h2 className="n-h2">Borders first, three shadows</h2>
      <p className="n-doc-note">Today: 176 different shadows; every card, row and filter bar floats. Proposed: surfaces at rest are separated by a 1px border; shadow is kept for things that really sit above the page.</p>
      <div className="n-row" style={{ gap: 24, padding: 12 }}>
        {[['Rest', 'none', 'Cards, rows, bars'], ['Raised', 'var(--n-shadow-1)', 'Inputs, selected segment'], ['Overlay', 'var(--n-shadow-2)', 'Menus, popovers, hover'], ['Dialog', 'var(--n-shadow-3)', 'Dialogs, command palette']].map(([name, shadow, use]) => <div key={name} style={{ width: 180, padding: 16, background: 'var(--n-surface)', border: '1px solid var(--n-border)', borderRadius: 'var(--n-radius-m)', boxShadow: shadow }}>
          <div className="n-label" style={{ color: 'var(--n-text)' }}>{name}</div><div className="n-caption">{use}</div>
        </div>)}
      </div>
    </section>
    <section className="n-doc-section">
      <h2 className="n-h2">Three durations, one curve</h2>
      <p className="n-doc-note">Today: more than 20 durations and 10 easing curves; 123 keyframe animations and 37 reduced-motion rules. Proposed: 120ms for hover and press, 200ms for things that appear, 320ms for things that move across the page, all on one ease-out curve, and one global reduced-motion rule.</p>
      <div className="n-panel" style={{ padding: 0 }}><table className="n-spec">
        <thead><tr><th>Token</th><th>Value</th><th>Use</th></tr></thead>
        <tbody>
          <tr><td><code>--n-fast</code></td><td>120ms</td><td>Hover, press, focus ring</td></tr>
          <tr><td><code>--n-base</code></td><td>200ms</td><td>Menus, tooltips, toasts, row reveal</td></tr>
          <tr><td><code>--n-slow</code></td><td>320ms</td><td>Dialogs, side panels, page-level layout</td></tr>
          <tr><td><code>--n-ease</code></td><td>cubic-bezier(0.2, 0.8, 0.2, 1)</td><td>Everything</td></tr>
        </tbody>
      </table></div>
    </section>
  </div></Next>,
}
