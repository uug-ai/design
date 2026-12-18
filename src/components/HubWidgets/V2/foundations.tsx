// Demos for the V2 Foundations stories. Every figure on these pages is
// computed in the browser from the live token values, so it cannot drift from
// the stylesheet.
import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { contrast, DESTINATIONS, formatHubDate, HUB_TODAY, HUB_TODAY_FIXED, PLAIN_WORDS, SENTENCE_CASE } from './format'
import { HubButton, HubStatus, HubWordmark } from './widgets'

function useTheme() {
  const ref = useRef<HTMLDivElement>(null)
  const [dark, setDark] = useState(false)
  const [tokens, setTokens] = useState<Record<string, string>>({})
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => {
      const style = getComputedStyle(el)
      const names = ['bg', 'surface', 'surface-2', 'surface-3', 'border', 'border-strong', 'text', 'text-2', 'text-3', 'accent', 'accent-soft', 'on-accent',
        'success', 'success-soft', 'warning', 'warning-soft', 'danger', 'danger-soft', 'info', 'info-soft', 'motion', 'motion-soft', 'neutral-soft']
      setTokens(Object.fromEntries(names.map((n) => [n, style.getPropertyValue(`--v2-${n}`).trim()])))
      setDark(!!el.closest('[data-hub-theme="dark"]'))
    }
    read()
    const observer = new MutationObserver(read)
    const root = el.closest('[data-hub-theme]')
    if (root) observer.observe(root, { attributes: true, attributeFilter: ['data-hub-theme'] })
    return () => observer.disconnect()
  }, [])
  return { ref, dark, tokens }
}

function Ratio({ fg, bg, need = 4.5 }: { fg: string; bg: string; need?: number }) {
  const r = contrast(fg, bg)
  if (Number.isNaN(r)) return <td>…</td>
  return <td className={r >= need ? 'is-pass' : 'is-fail'}>{r.toFixed(2)} {r >= need ? 'pass' : 'fail'}</td>
}

/** The text pairs from finding B2/G1: today, the smallest fix to today's values, and V2. Computed live. */
export function V2ColourContrast() {
  const { ref, dark, tokens: t } = useTheme()
  const today = dark ? HUB_TODAY.dark : HUB_TODAY.light
  const rows: [string, string, string, string, string, string, string][] = dark ? [
    // label, today fg, today bg, fixed fg, fixed bg, v2 fg, v2 bg
    ['Labels and captions on a card', today.textLight, today.card, HUB_TODAY_FIXED.darkTextLight, today.card, t['text-3'], t.surface],
    ['Accent text: active navigation item, links', today.hub, today.card, HUB_TODAY_FIXED.darkHub, today.card, t.accent, t.surface],
    ['Accent text on the active item background', today.hub, today.card, HUB_TODAY_FIXED.darkHub, today.card, t.accent, t['accent-soft']],
    ['Error text on a card', today.alert, today.card, HUB_TODAY_FIXED.darkAlert, today.card, t.danger, t.surface],
    ['Body text on a card', today.text, today.card, today.text, today.card, t.text, t.surface],
  ] : [
    ['Labels, table headers, captions on white', today.textLight, today.card, HUB_TODAY_FIXED.textLight, today.card, t['text-3'], t.surface],
    ['Section labels on the page background', today.textLight, today.bg, HUB_TODAY_FIXED.textLight, today.bg, t['text-3'], t.bg],
    ['Success label (today: white on green)', '#ffffff', HUB_TODAY.light.success, HUB_TODAY_FIXED.statusText.success, '#e3f5eb', t.success, t['success-soft']],
    ['Warning label (today: white on yellow)', '#ffffff', HUB_TODAY.light.warning, HUB_TODAY_FIXED.statusText.warning, '#fff3d1', t.warning, t['warning-soft']],
    ['Info text on white', HUB_TODAY.light.info, today.card, HUB_TODAY_FIXED.statusText.info, today.card, t.info, t.surface],
    ['Accent text on white', today.hub, today.card, today.hub, today.card, t.accent, t.surface],
    ['Label on the primary button', '#ffffff', today.hub, '#ffffff', today.hub, t['on-accent'], t.accent],
    ['Body text on white', today.text, today.card, today.text, today.card, t.text, t.surface],
  ]
  return <div ref={ref} className="v2-panel" style={{ padding: 0, overflowX: 'auto' }}>
    <table className="v2-spec">
      <thead><tr><th>Pair ({dark ? 'dark' : 'light'} theme)</th><th>Today</th><th>Today, values fixed</th><th>V2</th><th>V2 sample</th></tr></thead>
      <tbody>{rows.map(([label, a, b, c, d, e, f]) => <tr key={label}>
        <td>{label}</td><Ratio fg={a} bg={b} /><Ratio fg={c} bg={d} /><Ratio fg={e} bg={f} />
        <td><span className="v2-chip-sample" style={{ color: e, background: f, border: '1px solid var(--v2-border)' }}>Aa</span></td>
      </tr>)}</tbody>
    </table>
  </div>
}

export function V2Swatches() {
  const { ref, tokens } = useTheme()
  const groups: [string, string[]][] = [
    ['Surfaces', ['bg', 'surface', 'surface-2', 'surface-3', 'border', 'border-strong']],
    ['Text and accent', ['text', 'text-2', 'text-3', 'accent', 'accent-soft']],
    ['Status', ['success', 'success-soft', 'warning', 'warning-soft', 'danger', 'danger-soft', 'info', 'info-soft', 'motion', 'motion-soft']],
  ]
  return <div ref={ref} className="v2-stack" style={{ gap: 20 }}>
    {groups.map(([group, names]) => <div key={group} className="v2-stack" style={{ gap: 8 }}>
      <span className="v2-eyebrow">{group}</span>
      <div className="v2-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))' }}>
        {names.map((n) => <div key={n} className="v2-swatch">
          <div className="v2-swatch-chip" style={{ background: `var(--v2-${n})`, color: n.includes('soft') || n.startsWith('surface') || n === 'bg' || n.startsWith('border') ? 'var(--v2-text)' : 'var(--v2-surface)' }}>Aa</div>
          <div className="v2-swatch-meta"><b>--v2-{n}</b><span>{tokens[n]}</span></div>
        </div>)}
      </div>
    </div>)}
  </div>
}

const SCALE: [string, string, string, string][] = [
  ['v2-display', '48 / 52', 'Outfit 600', 'Sign-in promise, empty-state hero'],
  ['v2-h1', '32 / 40', 'Outfit 600', 'Page title, the one h1'],
  ['v2-h2', '24 / 32', 'Outfit 600', 'Section titles'],
  ['v2-h3', '18 / 26', 'Inter 600', 'Card and dialog titles'],
  ['v2-body-l', '16 / 24', 'Inter 400', 'Lead text, inputs on touch'],
  ['v2-body', '14 / 20', 'Inter 400', 'Body, table cells'],
  ['v2-label', '13 / 18', 'Inter 500', 'Labels, chips, toolbar'],
  ['v2-caption', '12 / 16', 'Inter 500', 'Captions, table headers. The floor.'],
]

export function V2TypeScale() {
  return <div className="v2-panel" style={{ padding: 0 }}>
    <table className="v2-spec"><thead><tr><th>Sample</th><th>Size / line</th><th>Face</th><th>Use</th></tr></thead>
      <tbody>{SCALE.map(([cls, size, face, use]) => <tr key={cls}><td><span className={cls}>{cls === 'v2-display' ? 'Every camera' : 'Loading dock'}</span></td><td className="v2-num">{size}</td><td>{face}</td><td>{use}</td></tr>)}</tbody>
    </table>
  </div>
}

export function V2Figures() {
  return <div className="v2-row" style={{ gap: 32 }}>
    {[['Proportional', 'normal'], ['Tabular, for counts and times', 'tabular-nums']].map(([label, v]) => <div key={label} className="v2-stack" style={{ gap: 6 }}>
      <span className="v2-caption">{label}</span>
      {['11:11:11', '22:08:40', '1,284'].map((n) => <span key={n} style={{ font: '600 24px/32px var(--v2-ui)', fontVariantNumeric: v }}>{n}</span>)}
    </div>)}
  </div>
}

export function V2Shape() {
  return <div className="v2-stack" style={{ gap: 20 }}>
    <div className="v2-grid">
      {[['s', '6px · controls, chips'], ['m', '10px · cards, tiles, menus'], ['l', '16px · dialogs, frames']].map(([k, label]) =>
        <div key={k} className="v2-radius-sample" style={{ borderRadius: `var(--v2-radius-${k})` }}>--v2-radius-{k}<br />{label}</div>)}
    </div>
    <div className="v2-grid">
      {[['0', 'At rest: a 1px border, no shadow', 'none'], ['1', 'Pressed segment, small lift', 'var(--v2-shadow-1)'], ['2', 'Menus, hover on clickable cards', 'var(--v2-shadow-2)'], ['3', 'Dialogs, command palette', 'var(--v2-shadow-3)']].map(([k, label, shadow]) =>
        <div key={k} className="v2-radius-sample" style={{ borderRadius: 'var(--v2-radius-m)', boxShadow: shadow, border: k === '0' ? undefined : '1px solid transparent' }}>{k === '0' ? 'Border' : `--v2-shadow-${k}`}<br /><span className="v2-caption">{label}</span></div>)}
    </div>
  </div>
}

export function V2Motion() {
  const [on, setOn] = useState(false)
  return <div className="v2-stack">
    <div><HubButton variant="secondary" onClick={() => setOn(!on)}>Play</HubButton></div>
    {[['fast', '120ms', 'hover, press, colour'], ['base', '200ms', 'menus, panels, sidebar'], ['slow', '320ms', 'dialogs, page-level']].map(([k, ms, use]) =>
      <div key={k} className="v2-stack" style={{ gap: 6 }}>
        <span className="v2-label">--v2-{k} · {ms} · {use}</span>
        <div className={`v2-motion-track${on ? ' is-on' : ''}`}><span className="v2-motion-dot" style={{ transitionDuration: `var(--v2-${k})` }} /></div>
      </div>)}
    <p className="v2-doc-note">One curve, <span className="v2-code">--v2-ease</span>, and named properties only, never <span className="v2-code">transition: all</span>. One rule turns motion off for people who ask their system to reduce it.</p>
  </div>
}

export function V2Layers() {
  const layers: [string, string, number][] = [['base', 'Page content', 0], ['sticky', 'Top bar, table header', 1], ['dropdown', 'Menus, selects', 2], ['overlay', 'Scrim, command palette', 3], ['dialog', 'Dialogs', 4], ['toast', 'Toasts', 5]]
  return <div className="v2-layers" aria-label="Layer order, back to front">
    {layers.map(([name, use, i]) => <div key={name} className="v2-layer" style={{ left: `${i * 9}%`, top: i * 32, zIndex: `var(--v2-z-${name})` }}>
      <span>{use}</span><code>--v2-z-{name}</code></div>)}
  </div>
}

export function V2Focus() {
  return <div className="v2-stack">
    <p className="v2-doc-note">Press Tab. Every control shows the same ring: a 2px gap in the surface colour and a 2px accent ring, on <span className="v2-code">:focus-visible</span> only, so mouse clicks do not show it.</p>
    <div className="v2-row">
      <HubButton variant="primary">Primary</HubButton><HubButton>Secondary</HubButton><HubButton variant="ghost">Ghost</HubButton>
      <HubButton variant="danger">Remove</HubButton><a href="#focus" className="v2-link" onClick={(e) => e.preventDefault()}>A link</a>
      <label className="v2-field" style={{ minWidth: 220 }}><span>A field</span><input placeholder="Type here" /></label>
    </div>
    <div className="v2-row" aria-hidden="true">
      <span className="v2-caption">Shown as it looks when focused:</span>
      <span className="v2-btn v2-btn--secondary" style={{ boxShadow: 'var(--v2-focus)' }}>Secondary</span>
      <span className="v2-btn v2-btn--primary" style={{ boxShadow: 'var(--v2-focus)' }}>Primary</span>
    </div>
  </div>
}

export function V2Brand() {
  return <div className="v2-stack" style={{ gap: 20 }}>
    <div className="v2-row" style={{ gap: 24 }}>
      <HubWordmark />
      <span style={{ padding: '14px 18px', borderRadius: 'var(--v2-radius-m)', background: 'var(--v2-brand-ink)' }}><HubWordmark onDark /></span>
    </div>
    <div className="v2-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))' }}>
      {[['--v2-brand-1', 'Gradient start'], ['--v2-brand-2', 'Gradient end'], ['--v2-accent', 'Accent, the interface colour'], ['--v2-brand-ink', 'Brand panels']].map(([v, label]) =>
        <div key={v} className="v2-swatch"><div className="v2-swatch-chip" style={{ background: `var(${v})` }} /><div className="v2-swatch-meta"><b>{v}</b><span>{label}</span></div></div>)}
    </div>
    <div className="v2-row"><span className="v2-h1">Outfit for titles</span><span className="v2-kpi-figure">1,284</span><span className="v2-body">and Inter for everything you read and click.</span></div>
  </div>
}

export function V2WordTable({ rows, head }: { rows: [string, string][]; head: [string, string] }) {
  return <div className="v2-panel" style={{ padding: 0 }}><table className="v2-spec v2-word-table">
    <thead><tr><th>{head[0]}</th><th>{head[1]}</th></tr></thead>
    <tbody>{rows.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
  </table></div>
}

export function V2Words() {
  return <div className="v2-stack" style={{ gap: 20 }}>
    <V2WordTable head={['Today', 'V2: plain words']} rows={PLAIN_WORDS} />
    <V2WordTable head={['Today', 'V2: sentence case']} rows={SENTENCE_CASE} />
    <div className="v2-panel" style={{ padding: 0 }}><table className="v2-spec">
      <thead><tr><th>Sidebar today</th><th>Page today</th><th>V2: one name, everywhere</th></tr></thead>
      <tbody>{DESTINATIONS.map(([a, b, c]) => <tr key={a}><td>{a}</td><td>{b}</td><td><b>{c}</b></td></tr>)}</tbody>
    </table></div>
    <div className="v2-row"><HubStatus tone="online" /><HubStatus tone="idle" /><HubStatus tone="offline" /><HubStatus tone="motion" /></div>
  </div>
}

export function V2Dates({ locale = 'en-GB' }: { locale?: string }) {
  const now = new Date('2026-12-17T22:40:00+01:00')
  const samples: [string, string, string][] = [
    ['2026-12-17T22:38:18+01:00', 'Latest events', '17-12-2026 - 22:38:18'],
    ['2026-12-16T12:59:38+01:00', 'Cases', 'December 16th 2026, 12:59:38'],
    ['2026-12-14T09:12:00+01:00', 'Recording cards', '14/12/2026'],
    ['2026-11-30T16:20:00+01:00', 'Filters', 'Nov 30, 2026'],
    ['2025-08-02T08:05:00+02:00', 'Audit log', '02-08-2025 - 08:05:00'],
  ]
  return <div className="v2-panel" style={{ padding: 0 }}><table className="v2-spec">
    <thead><tr><th>Page</th><th>Today</th><th>V2 ({locale})</th><th>V2 on hover</th></tr></thead>
    <tbody>{samples.map(([iso, page, old]) => { const f = formatHubDate(new Date(iso), { now, locale, timeZone: 'Europe/Brussels' }); return <tr key={iso}>
      <td>{page}</td><td style={{ color: 'var(--v2-text-3)' }}>{old}</td><td><b className="v2-num">{f.short}</b></td><td className="v2-caption">{f.full}</td></tr> })}</tbody>
  </table></div>
}

export function V2Placeholder({ children }: { children: ReactNode }) {
  return <div className="v2-panel" style={{ color: 'var(--v2-text-2)' }}>{children}</div>
}
