// Hub design review, December 2026: proposal components. None of these is in
// production or distributed to an app; they exist so the proposals can be
// seen, compared with today's widgets and discussed in Storybook. This file
// sits in a subfolder on purpose: the agent catalog lists only what exists.
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import {
  ArrowDown, ArrowUp, Bell, CheckCircle, Circle, Expand, HalfMoon, Journal, MapPin, MediaVideoList, MoreHoriz,
  NavArrowDown, Pause, Play, ReportColumns, Search, Settings, SidebarCollapse, Sparks, VideoCamera, ViewGrid,
  ArrowRight, WarningTriangle, WifiOff, Xmark,
} from 'iconoir-react'
import './next.css'

/** Scope for every proposal: sets the proposed tokens and follows the Hub theme toolbar. */
export function Next({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`hub-next ${className}`}>{children}</div>
}

export type NextButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
export type NextSize = 'sm' | 'md' | 'lg'

export function NextButton({ variant = 'secondary', size = 'md', icon, loading, block, children, ...rest }: {
  variant?: NextButtonVariant
  size?: NextSize
  icon?: ReactNode
  loading?: boolean
  block?: boolean
  children?: ReactNode
} & ButtonHTMLAttributes<HTMLButtonElement>) {
  const classes = ['n-btn', `n-btn--${variant}`, size !== 'md' && `n-btn--${size}`, !children && 'n-btn--icon', block && 'n-btn--block']
  return <button type="button" {...rest} className={classes.filter(Boolean).join(' ')} disabled={rest.disabled || loading} aria-busy={loading || undefined}>
    {loading ? <span className="n-spin" aria-hidden="true" /> : icon}
    {children}
  </button>
}

export type NextStatusTone = 'online' | 'idle' | 'offline' | 'alert' | 'info'
const STATUS_ICON: Record<NextStatusTone, ReactNode> = {
  online: <CheckCircle />, idle: <Pause />, offline: <WifiOff />, alert: <WarningTriangle />, info: <Circle />,
}

/** Status that never relies on colour alone: every tone has its own icon and a text label. */
export function NextStatus({ tone, children }: { tone: NextStatusTone; children: ReactNode }) {
  return <span className={`n-status n-status--${tone}`}>{STATUS_ICON[tone]}{children}</span>
}

function sparkPaths(values: number[], width = 96, height = 28) {
  const min = Math.min(...values)
  const range = Math.max(...values) - min || 1
  const points = values.map((v, i) => [(i / (values.length - 1)) * width, height - 2 - ((v - min) / range) * (height - 4)])
  const line = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  return { line, area: `${line} L${width} ${height} L0 ${height} Z` }
}

export function NextSparkline({ values, bad }: { values: number[]; bad?: boolean }) {
  const { line, area } = sparkPaths(values)
  return <svg className={`n-spark${bad ? ' is-bad' : ''}`} viewBox="0 0 96 28" aria-hidden="true">
    <path className="area" d={area} /><path className="line" d={line} />
  </svg>
}

export interface NextKpiProps {
  label: string
  value: string
  unit?: string
  icon?: ReactNode
  /** Change against the comparison period, already formatted, for example "-1" or "+12%". */
  delta?: string
  /** Whether the change is good or bad news; a drop in offline cameras is good. */
  deltaTone?: 'good' | 'bad' | 'neutral'
  deltaLabel?: string
  trend?: number[]
  loading?: boolean
  onClick?: () => void
}

/** KPI tile: the label first, one figure, and the change with its direction, period and trend. */
export function NextKpi({ label, value, unit, icon, delta, deltaTone = 'neutral', deltaLabel, trend, loading, onClick }: NextKpiProps) {
  const body = <>
    <span className="n-kpi-head">{label}{icon}</span>
    {loading
      ? <span className="n-skel" style={{ height: 40, width: '60%' }} />
      : <span className="n-kpi-figure">{value}{unit && <small>{unit}</small>}</span>}
    <span className="n-kpi-foot">
      {loading ? <span className="n-skel" style={{ height: 14, width: '45%' }} /> : delta && <span className={`n-delta is-${deltaTone}`}>
        {delta.startsWith('-') ? <ArrowDown /> : <ArrowUp />}{delta.replace(/^[+-]/, '')}{deltaLabel && <span>{deltaLabel}</span>}
      </span>}
      {!loading && trend && <NextSparkline values={trend} bad={deltaTone === 'bad'} />}
    </span>
  </>
  return onClick
    ? <button type="button" className="n-kpi" onClick={onClick}>{body}</button>
    : <div className="n-kpi">{body}</div>
}

export function NextPageHeader({ eyebrow, title, description, actions }: {
  eyebrow?: string
  title: string
  description?: string
  actions?: ReactNode
}) {
  return <header className="n-page-head">
    <div>
      {eyebrow && <span className="n-eyebrow">{eyebrow}</span>}
      <h1 className="n-h1">{title}</h1>
      {description && <p className="n-body-l">{description}</p>}
    </div>
    {actions && <div className="n-row">{actions}</div>}
  </header>
}

export function NextCard({ title, action, children, flush }: { title?: string; action?: ReactNode; children: ReactNode; flush?: boolean }) {
  return <section className="n-card">
    {title && <header className="n-card-head"><h2 className="n-card-title">{title}</h2>{action}</header>}
    {flush ? children : <div className="n-card-body">{children}</div>}
  </section>
}

export type NextCameraState = 'live' | 'loading' | 'idle' | 'offline'

/** Camera tile: the picture is the tile. Name, site and state sit on it; actions appear on hover or focus. */
export function NextCameraTile({ name, site, state = 'live', scene = 1, time }: {
  name: string
  site?: string
  state?: NextCameraState
  scene?: 1 | 2 | 3 | 4
  time?: string
}) {
  const off = state === 'idle' || state === 'offline'
  return <article className={`n-cam${off ? ' is-off' : ''}${state === 'loading' ? ' is-loading' : ''}`} aria-busy={state === 'loading' || undefined}>
    {state === 'live' && <div className={`n-cam-scene s${scene}`} />}
    <div className="n-cam-top">
      {state === 'live' ? <span className="n-live">LIVE</span> : state === 'loading' ? <span /> : <NextStatus tone={state}>{state === 'idle' ? 'No picture' : 'Offline'}</NextStatus>}
      {state === 'live' && <div className="n-cam-actions">
        <button type="button" className="n-cam-btn" aria-label={`Play back ${name}`}><Play /></button>
        <button type="button" className="n-cam-btn" aria-label={`Open ${name} full screen`}><Expand /></button>
      </div>}
    </div>
    {off && <div className="n-cam-center">
      <WifiOff />
      {state === 'idle' ? 'The Agent is online but sends no picture.' : 'Last seen 2 hours ago.'}
      <NextButton size="sm">{state === 'idle' ? 'Check camera' : 'Troubleshoot'}</NextButton>
    </div>}
    <div className="n-cam-bottom">
      <div><div className="n-cam-name">{name}</div>{site && <div className="n-cam-site">{site}</div>}</div>
      {state === 'live' && time && <span className="n-cam-time">{time}</span>}
    </div>
  </article>
}

export function NextEmpty({ icon, title, children, actions }: { icon: ReactNode; title: string; children: ReactNode; actions?: ReactNode }) {
  return <div className="n-empty">
    <span className="n-empty-icon">{icon}</span>
    <h3 className="n-h3">{title}</h3>
    <p>{children}</p>
    {actions && <div className="n-row">{actions}</div>}
  </div>
}

export interface NextNavItem { label: string; icon: ReactNode; count?: number; alert?: boolean }
const NEXT_NAV: { group: string; items: NextNavItem[] }[] = [
  { group: 'Monitor', items: [
    { label: 'Dashboard', icon: <ViewGrid /> },
    { label: 'Live view', icon: <VideoCamera /> },
    { label: 'Recordings', icon: <MediaVideoList /> },
    { label: 'Alerts', icon: <Bell />, count: 3, alert: true },
  ] },
  { group: 'Investigate', items: [
    { label: 'Cases', icon: <Journal />, count: 4 },
    { label: 'Analytics', icon: <ReportColumns /> },
  ] },
  { group: 'Manage', items: [
    { label: 'Sites and Agents', icon: <MapPin /> },
    { label: 'Settings', icon: <Settings /> },
  ] },
]

/** Application frame: a grouped sidebar that collapses to a rail, and a top bar with global search. */
export function NextShell({ active = 'Dashboard', rail, children }: { active?: string; rail?: boolean; children: ReactNode }) {
  return <div className={`n-shell${rail ? ' is-rail' : ''}`}>
    <nav className="n-side" aria-label="Main">
      <div className="n-brand"><span className="n-brand-mark" /><span className="n-brand-name">HUB</span></div>
      <button type="button" className="n-workspace" aria-label="Switch workspace, Bijlokehof, Default project">
        <span className="n-avatar">B</span>
        <span className="n-workspace-text"><b>Bijlokehof</b><span>Default project</span></span>
        <NavArrowDown />
      </button>
      {NEXT_NAV.map(({ group, items }) => <div key={group}>
        <div className="n-nav-group">{group}</div>
        {items.map((item) => <button key={item.label} type="button" className="n-nav-item" title={rail ? item.label : undefined}
          aria-label={rail ? item.label : undefined} aria-current={item.label === active ? 'page' : undefined}>
          {item.icon}<span>{item.label}</span>
          {item.count !== undefined && <span className={`n-count${item.alert ? ' is-alert' : ''}`}>{item.count}</span>}
        </button>)}
      </div>)}
      <div className="n-side-foot">
        <div className="n-user">
          <span className="n-avatar is-round">SJ</span>
          <span className="n-workspace-text n-user-text"><b>Sam Janssens</b><span>Owner</span></span>
        </div>
      </div>
    </nav>
    <div className="n-main">
      <div className="n-top">
        <NextButton variant="ghost" icon={<SidebarCollapse />} aria-label={rail ? 'Expand navigation' : 'Collapse navigation'} />
        <label className="n-search">
          <Search /><input placeholder="Search cameras, sites, cases…" aria-label="Search Hub" /><span className="n-kbd">⌘K</span>
        </label>
        <div className="n-top-right">
          <span className="n-env">Staging</span>
          <NextButton variant="ghost" icon={<HalfMoon />} aria-label="Switch to dark theme" />
          <NextButton variant="ghost" icon={<Bell />} aria-label="Notifications, 3 unread" />
        </div>
      </div>
      <main className="n-content">{children}</main>
    </div>
  </div>
}

export function NextAsk() {
  return <div style={{ display: 'grid', gap: 10 }}>
    <label className="n-ask">
      <Sparks /><input placeholder="Ask about your recordings" aria-label="Ask about your recordings" />
      <NextButton variant="primary">Ask</NextButton>
    </label>
    <div className="n-suggest">
      {['People at the loading dock last night', 'White vans today', 'Who opened the back door after 22:00?'].map((s) => <button key={s} type="button">{s}</button>)}
    </div>
  </div>
}

export function NextCommandPalette() {
  const rows: [ReactNode, string, string][] = [
    [<VideoCamera key="i" />, 'Loading dock', 'Camera · Bijlokehof'],
    [<MapPin key="i" />, 'Bijlokehof', 'Site · 6 cameras'],
    [<Journal key="i" />, 'Break-in at the loading dock', 'Case · open'],
    [<Settings key="i" />, 'Go to Settings › Members', 'Page'],
  ]
  return <div className="n-palette" role="dialog" aria-label="Search Hub">
    <div className="n-palette-input"><Search /><input defaultValue="load" aria-label="Search" /><NextButton variant="ghost" size="sm" icon={<Xmark />} aria-label="Close" /></div>
    <div className="n-palette-list" role="listbox">
      {rows.map(([icon, label, hint], i) => <button key={label} type="button" role="option" aria-selected={i === 0} className={`n-palette-item${i === 0 ? ' is-active' : ''}`}>
        {icon}{label}<small>{hint}</small>
      </button>)}
    </div>
    <div className="n-palette-foot"><span><span className="n-kbd">↑↓</span> to move</span><span><span className="n-kbd">↵</span> to open</span><span><span className="n-kbd">esc</span> to close</span></div>
  </div>
}

export function NextRowMenu({ label }: { label: string }) {
  return <NextButton variant="ghost" size="sm" icon={<MoreHoriz />} aria-label={label} />
}

/** Today's element beside the proposed one, with the reasons for each change. */
export function NextCompare({ now, next, notes }: { now: ReactNode; next: ReactNode; notes: string[] }) {
  return <div className="n-doc">
    <div className="n-compare">
      <div className="n-compare-col"><span className="n-tag is-now">Today</span><div className="n-panel" style={{ background: 'var(--n-bg)' }}>{now}</div></div>
      <div className="n-compare-col"><span className="n-tag is-next">Proposed</span><div className="n-panel" style={{ background: 'var(--n-bg)' }}>{next}</div></div>
    </div>
    <ul className="n-doc-note" style={{ margin: 0, paddingLeft: 18 }}>{notes.map((n) => <li key={n}>{n}</li>)}</ul>
  </div>
}

// Invented content for the screen stories.
const DOWN = [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 5]
const UP = [7.2, 8.1, 7.9, 9.4, 9.0, 10.2, 9.8, 10.1, 10.9, 10.4, 10.6, 10.8]
const FLAT = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3]
const CASES = [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4]

export function NextDemoKpis() {
  return <div className="n-kpis">
    <NextKpi label="Agents online" icon={<VideoCamera />} value="5" unit="of 6" delta="-1" deltaTone="bad" deltaLabel="since yesterday" trend={DOWN} onClick={() => undefined} />
    <NextKpi label="Sites online" value="3" unit="of 3" trend={FLAT} onClick={() => undefined} />
    <NextKpi label="Open cases" icon={<Journal />} value="4" delta="+1" deltaLabel="this week" trend={CASES} onClick={() => undefined} />
    <NextKpi label="Uploaded per day" value="10.84" unit="GB" delta="+4%" deltaLabel="vs last week" trend={UP} />
  </div>
}

export function NextDemoAttention() {
  return <NextCard title="Needs attention" action={<NextButton variant="ghost" size="sm">View all</NextButton>} flush>
    <div className="n-attn">
      <div className="n-attn-item"><span className="n-attn-icon is-danger"><WifiOff /></span><span className="n-attn-text"><b>Warehouse is offline</b><span>Waterfront · last seen 2 hours ago</span></span><NextButton size="sm">Troubleshoot</NextButton></div>
      <div className="n-attn-item"><span className="n-attn-icon is-warning"><WarningTriangle /></span><span className="n-attn-text"><b>Back door sends no picture</b><span>Waterfront · Agent online since 23 hours</span></span><NextButton size="sm">Check camera</NextButton></div>
      <div className="n-attn-item"><span className="n-attn-icon is-info"><Journal /></span><span className="n-attn-text"><b>Break-in at the loading dock</b><span>Case assigned to you · due tomorrow</span></span><NextButton size="sm">Open case</NextButton></div>
    </div>
  </NextCard>
}

export function NextDemoSitesMap() {
  return <NextCard title="Sites" action={<NextButton variant="ghost" size="sm" icon={<ArrowRight />} aria-label="Open Sites" />} flush>
    <div className="n-map">
      <span className="n-pin" style={{ left: '28%', top: '34%' }}>6</span>
      <span className="n-pin is-bad" style={{ left: '60%', top: '52%' }}>3</span>
      <span className="n-pin" style={{ left: '78%', top: '26%' }}>2</span>
    </div>
  </NextCard>
}

