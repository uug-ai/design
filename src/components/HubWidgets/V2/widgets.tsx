// Hub V2: the widgets after the December 2026 design review. Names follow the
// v1 widget each one replaces (HubButton, HubKpi, HubStatus, HubTable…), so a
// story can show both and a later sync can swap one for the other. Not in
// production; this folder stays out of the agent catalog on purpose.
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ButtonHTMLAttributes, CSSProperties, KeyboardEvent, ReactNode } from 'react'
import {
  ArrowDown, ArrowUp, Bell, Check, CheckCircle, Circle, Expand, FilterList, HalfMoon, Journal, MapPin, MediaVideoList,
  Minus, MoreHoriz, NavArrowDown, Pause, Play, ReportColumns, Search, Settings, SidebarCollapse, SidebarExpand, Sparks,
  Trash, VideoCamera, ViewGrid, WarningTriangle, WifiOff, Xmark, Walking, Menu,
} from 'iconoir-react'
import { formatHubDate } from './format'
import './v2.css'

/** Scope for V2: sets the V2 tokens and follows the Hub theme toolbar. `touch` forces 44px controls. */
export function HubV2({ children, touch = false, className = '' }: { children: ReactNode; touch?: boolean; className?: string }) {
  return <div className={`hub-v2${touch ? ' is-touch' : ''} ${className}`}>{children}</div>
}

// ---------------------------------------------------------------- button (E1, H1, I1)

export type HubButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'
type ButtonBase = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'aria-label'> & {
  variant?: HubButtonVariant
  size?: 'sm' | 'md' | 'lg'
  icon?: ReactNode
  loading?: boolean
  block?: boolean
}
/** An icon-only button must say what it does: `aria-label` is required by the type when there is no text (I1). */
export type HubButtonProps = ButtonBase & ({ children: ReactNode; 'aria-label'?: string } | { children?: undefined; 'aria-label': string })

/** Four variants. One primary per view; Refresh and other page tools are ghost buttons (E1). */
export function HubButton({ variant = 'secondary', size = 'md', icon, loading, block, children, type = 'button', ...rest }: HubButtonProps) {
  const classes = ['v2-btn', `v2-btn--${variant}`, size !== 'md' && `v2-btn--${size}`, !children && 'v2-btn--icon', block && 'v2-btn--block']
  return <button {...rest} type={type} className={classes.filter(Boolean).join(' ')} disabled={rest.disabled || loading} aria-busy={loading || undefined}
    title={!children ? rest['aria-label'] : rest.title}>
    {loading ? <span className="v2-spin" aria-hidden="true" /> : icon && <span aria-hidden="true" style={{ display: 'contents' }}>{icon}</span>}
    {children}
  </button>
}

// ---------------------------------------------------------------- menu

export interface HubMenuItem { label: string; icon?: ReactNode; danger?: boolean; separator?: boolean; onSelect?: () => void }

/** Overflow menu. Used for row actions (C3), phone header actions (H2) and anything secondary. */
export function HubMenu({ label, items, icon = <MoreHoriz />, size = 'sm', defaultOpen = false, align = 'right', trigger }: {
  label: string
  items: HubMenuItem[]
  icon?: ReactNode
  size?: 'sm' | 'md'
  defaultOpen?: boolean
  align?: 'left' | 'right'
  trigger?: ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  const ref = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [place, setPlace] = useState<CSSProperties>({ visibility: 'hidden' })
  const id = useId()
  // The menu is fixed to the viewport beside its trigger, so a table's scroll area or a clipped list cannot cut it off.
  // It opens below the trigger, or above when there is no room.
  useLayoutEffect(() => {
    if (!open) return
    const position = () => {
      const trigger = ref.current?.querySelector('button')?.getBoundingClientRect()
      const menu = menuRef.current
      if (!trigger || !menu) return
      const below = trigger.bottom + 4
      const top = below + menu.offsetHeight > window.innerHeight - 8 && trigger.top - 4 - menu.offsetHeight > 8 ? trigger.top - 4 - menu.offsetHeight : below
      setPlace(align === 'left' ? { top, left: trigger.left } : { top, right: document.documentElement.clientWidth - trigger.right })
    }
    position()
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)
    return () => { window.removeEventListener('resize', position); window.removeEventListener('scroll', position, true) }
  }, [open, align])
  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => { if (!ref.current?.contains(event.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [open])
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') { setOpen(false); (ref.current?.querySelector('button') as HTMLButtonElement | null)?.focus() }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const options = [...(ref.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])]
      const at = options.indexOf(document.activeElement as HTMLButtonElement)
      options[(at + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length]?.focus()
    }
  }
  return <div className={`v2-menu-wrap${open ? ' is-open' : ''}`} ref={ref} onKeyDown={onKey}>
    {trigger
      ? <button type="button" className="v2-btn v2-btn--secondary" aria-haspopup="menu" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{trigger}</button>
      : <HubButton variant="ghost" size={size} icon={icon} aria-label={label} aria-haspopup="menu" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} />}
    {open && <div className="v2-menu" ref={menuRef} style={place} role="menu" id={id} aria-label={label}>
      {items.map((item, index) => item.separator
        ? <div key={index} className="v2-menu-sep" role="separator" />
        : <button key={item.label} type="button" role="menuitem" className={`v2-menu-item${item.danger ? ' is-danger' : ''}`}
          onClick={() => { item.onSelect?.(); setOpen(false) }}>{item.icon}{item.label}</button>)}
    </div>}
  </div>
}

// ---------------------------------------------------------------- status (E3)

export type HubStatusTone = 'online' | 'idle' | 'offline' | 'motion' | 'alert' | 'info' | 'neutral'
const STATUS_ICON: Record<HubStatusTone, ReactNode> = {
  online: <CheckCircle />, idle: <Pause />, offline: <WifiOff />, motion: <Walking />, alert: <WarningTriangle />, info: <Circle />, neutral: <Circle />,
}
const STATUS_LABEL: Partial<Record<HubStatusTone, string>> = { online: 'Online', idle: 'No picture', offline: 'Offline', motion: 'Motion' }

/** State as an icon and a word, never colour alone (E3). The default labels are the one vocabulary used on every page. */
export function HubStatus({ tone, children, onVideo = false }: { tone: HubStatusTone; children?: ReactNode; onVideo?: boolean }) {
  return <span className={`v2-status v2-status--${tone}${onVideo ? ' is-on-video' : ''}`}>
    <span aria-hidden="true" style={{ display: 'contents' }}>{STATUS_ICON[tone]}</span>{children ?? STATUS_LABEL[tone]}
  </span>
}

// ---------------------------------------------------------------- KPI (E2)

function sparkPaths(values: number[], width = 96, height = 28) {
  const min = Math.min(...values)
  const range = Math.max(...values) - min || 1
  const points = values.map((v, i) => [(i / (values.length - 1)) * width, height - 2 - ((v - min) / range) * (height - 4)])
  const line = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  return { line, area: `${line} L${width} ${height} L0 ${height} Z` }
}

export function HubSparkline({ values, bad }: { values: number[]; bad?: boolean }) {
  const { line, area } = sparkPaths(values)
  return <svg className={`v2-spark${bad ? ' is-bad' : ''}`} viewBox="0 0 96 28" aria-hidden="true"><path className="area" d={area} /><path className="line" d={line} /></svg>
}

/** KPI tile: label first, one figure at display weight, the change with its direction and period, and a trend (E2). */
export function HubKpi({ label, value, unit, icon, change, changeTone = 'neutral', period, trend, loading, onClick }: {
  label: string
  value: string
  unit?: string
  icon?: ReactNode
  /** Already formatted, for example "-1" or "+4%". */
  change?: string
  /** Whether the change is good news: one camera fewer online is bad, one case fewer open is good. */
  changeTone?: 'good' | 'bad' | 'neutral'
  /** What the change is measured against, for example "since yesterday". Required when there is a change. */
  period?: string
  trend?: number[]
  loading?: boolean
  onClick?: () => void
}) {
  const changeText = change && `${change.startsWith('-') ? 'Down' : 'Up'} ${change.replace(/^[+-]/, '')} ${period ?? ''}`.trim()
  const body = <>
    <span className="v2-kpi-head">{label}{icon && <span aria-hidden="true" style={{ display: 'contents' }}>{icon}</span>}</span>
    {loading
      ? <span className="v2-skel" style={{ height: 40, width: '60%' }} aria-hidden="true" />
      : <span className="v2-kpi-figure">{value}{unit && <small>{unit}</small>}</span>}
    <span className="v2-kpi-foot">
      {loading ? <span className="v2-skel" style={{ height: 16, width: '45%' }} aria-hidden="true" /> : change && <span className={`v2-delta is-${changeTone}`} aria-label={changeText}>
        {change.startsWith('-') ? <ArrowDown aria-hidden="true" /> : <ArrowUp aria-hidden="true" />}{change.replace(/^[+-]/, '')}{period && <span>{period}</span>}
      </span>}
      {!loading && trend && <HubSparkline values={trend} bad={changeTone === 'bad'} />}
    </span>
    {loading && <span className="v2-sr-only">Loading {label}</span>}
  </>
  return onClick
    ? <button type="button" className="v2-kpi" onClick={onClick} aria-busy={loading || undefined}>{body}</button>
    : <div className="v2-kpi" aria-busy={loading || undefined}>{body}</div>
}

// ---------------------------------------------------------------- page header, card (A3, C4, F6, I3)

/**
 * The page's one h1 (I3), with the breadcrumb above it (F6) and actions at the end (E1).
 * `documentTitle` sets the browser tab title, "Recordings · Hub" (A3); leave it out in stories that must not change the tab.
 */
export function HubPageHeader({ title, description, breadcrumb, actions, documentTitle }: {
  title: string
  description?: string
  breadcrumb?: { text: string; href?: string }[]
  actions?: ReactNode
  documentTitle?: string
}) {
  useEffect(() => {
    if (!documentTitle) return
    const before = document.title
    document.title = documentTitle
    return () => { document.title = before }
  }, [documentTitle])
  return <header className="v2-page-head">
    <div className="v2-page-head-text">
      {breadcrumb && <nav aria-label="Breadcrumb"><ol className="v2-crumbs">
        {breadcrumb.map((item) => <li key={item.text}>{item.href ? <a href={item.href} onClick={(e) => e.preventDefault()}>{item.text}</a> : item.text}</li>)}
      </ol></nav>}
      <h1 className="v2-h1">{title}</h1>
      {description && <p>{description}</p>}
    </div>
    {actions && <div className="v2-row">{actions}</div>}
  </header>
}

/** A titled surface at rest: border, no shadow (B4). Its title is an h2 under the page's h1 (I3). */
export function HubCard({ title, action, children, flush }: { title?: string; action?: ReactNode; children: ReactNode; flush?: boolean }) {
  return <section className="v2-card">
    {title && <header className="v2-card-head"><h2 className="v2-card-title">{title}</h2>{action}</header>}
    {flush ? children : <div className="v2-card-body">{children}</div>}
  </section>
}

// ---------------------------------------------------------------- empty states (E6, D4)

/** One empty state per page, with what goes here and one way to start (E6). */
export function HubEmptyState({ icon, art, title, children, actions, level = 2 }: { icon?: ReactNode; art?: ReactNode; title: string; children: ReactNode; actions?: ReactNode; level?: 1 | 2 }) {
  const Heading = level === 1 ? 'h1' : 'h2'
  return <div className="v2-empty">
    {art ? <div className="v2-empty-art" aria-hidden="true">{art}</div> : icon && <span className="v2-empty-icon" aria-hidden="true">{icon}</span>}
    <Heading className="v2-h3">{title}</Heading>
    <p>{children}</p>
    {actions && <div className="v2-row">{actions}</div>}
  </div>
}

/** An empty section inside a page that has data: one quiet line, no dashed box (E6). */
export function HubInlineEmpty({ children, icon = <Circle /> }: { children: ReactNode; icon?: ReactNode }) {
  return <p className="v2-inline-empty" role="status"><span aria-hidden="true" style={{ display: 'contents' }}>{icon}</span>{children}</p>
}

// ---------------------------------------------------------------- date (J3)

/** Every date in Hub, through one formatter: relative within a week, short otherwise, the full date and zone on hover (J3). */
export function HubDateTime({ value, now, locale, timeZone }: { value: Date; now?: Date; locale?: string; timeZone?: string }) {
  const { short, full, iso } = formatHubDate(value, { now, locale, timeZone })
  return <time dateTime={iso} title={full} className="v2-num">{short}</time>
}

// ---------------------------------------------------------------- table (C3, F4, I1)

export interface HubTableColumn<T> {
  key: string
  label: string
  align?: 'start' | 'end'
  main?: boolean
  render?: (row: T) => ReactNode
}

/**
 * One bordered table instead of a card per row (C3): aligned columns, 52px rows with a 40px compact density,
 * row actions on hover and focus, and destructive actions inside the row menu. Every action names its row (I1).
 */
export function HubTable<T extends { id: string; name: string }>({ label, columns, rows, rowActions, toolbar, compact: compactProp, onDensityChange, footer, storageKey = `hub-v2-density:${label}` }: {
  label: string
  columns: HubTableColumn<T>[]
  rows: T[]
  rowActions?: (row: T) => { primary?: { label: string; icon: ReactNode }; menu: HubMenuItem[] }
  toolbar?: ReactNode
  compact?: boolean
  onDensityChange?: (compact: boolean) => void
  footer?: ReactNode
  /** Where the density choice is remembered (C3). */
  storageKey?: string
}) {
  const [compactState, setCompact] = useState(() => typeof window !== 'undefined' && window.localStorage.getItem(storageKey) === 'compact')
  const compact = compactProp ?? compactState
  const setDensity = (value: boolean) => { setCompact(value); window.localStorage.setItem(storageKey, value ? 'compact' : 'comfortable'); onDensityChange?.(value) }
  const [confirm, setConfirm] = useState<{ row: T; item: HubMenuItem } | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const returnTo = useRef<string | null>(null)
  // Focus can only move back once the modal is gone, because the page behind it is inert.
  useEffect(() => {
    if (confirm || !returnTo.current) return
    ref.current?.querySelector<HTMLButtonElement>(`[aria-label="More actions for ${CSS.escape(returnTo.current)}"]`)?.focus()
    returnTo.current = null
  }, [confirm])
  const closeConfirm = () => { returnTo.current = confirm?.row.name ?? null; setConfirm(null) }
  /** A destructive row action asks first (C3). */
  const guard = (row: T, items: HubMenuItem[]) => items.map((item) => item.danger ? { ...item, onSelect: () => setConfirm({ row, item }) } : item)
  return <div className="v2-table-card" ref={ref}>
    <div className="v2-table-bar">
      {toolbar}
      <div className="v2-toolbar-end">
        <div className="v2-seg" role="group" aria-label="Row density">
          <button type="button" aria-pressed={!compact} onClick={() => setDensity(false)}>Comfortable</button>
          <button type="button" aria-pressed={compact} onClick={() => setDensity(true)}>Compact</button>
        </div>
      </div>
    </div>
    <div className="v2-table-wrap">
      <table className={`v2-table${compact ? ' is-compact' : ''}`}>
        <caption className="v2-sr-only">{label}</caption>
        <thead><tr>
          {columns.map((c) => <th key={c.key} scope="col" className={c.align === 'end' ? 'is-end' : undefined}>{c.label}</th>)}
          {rowActions && <th scope="col"><span className="v2-sr-only">Actions</span></th>}
        </tr></thead>
        <tbody>{rows.map((row) => {
          const actions = rowActions?.(row)
          return <tr key={row.id}>
            {columns.map((c) => <td key={c.key} className={[c.main && 'is-main', c.align === 'end' && 'is-end'].filter(Boolean).join(' ') || undefined}>
              {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? '')}
            </td>)}
            {actions && <td className="is-actions"><div className="v2-row-actions">
              {actions.primary && <HubButton variant="ghost" size="sm" icon={actions.primary.icon} aria-label={`${actions.primary.label} ${row.name}`} />}
              <HubMenu label={`More actions for ${row.name}`} items={guard(row, actions.menu)} />
            </div></td>}
          </tr>
        })}</tbody>
      </table>
    </div>
    {footer && <div className="v2-table-foot">{footer}</div>}
    {confirm && <HubConfirm action={confirm.item.label} name={confirm.row.name} inline={false} onCancel={closeConfirm} onConfirm={() => { confirm.item.onSelect?.(); closeConfirm() }} />}
  </div>
}

/** Asks before a destructive action, naming what it acts on (C3, E7). Cancel has focus, so Enter does not delete by accident. */
export function HubConfirm({ action, name, inline = true, onCancel, onConfirm }: { action: string; name: string; inline?: boolean; onCancel?: () => void; onConfirm?: () => void }) {
  return <HubDialog title={`${action} ${name}?`} inline={inline} onClose={onCancel}
    footer={<><HubButton variant="secondary" data-autofocus onClick={onCancel}>Cancel</HubButton><HubButton variant="danger" icon={<Trash />} onClick={onConfirm}>{action}</HubButton></>}>
    <p>This can't be undone.</p>
  </HubDialog>
}

/** A dash for "nothing here", read as "none" by screen readers (F4, J2). */
export function HubNone() {
  return <span className="v2-dash"><span aria-hidden="true">—</span><span className="v2-sr-only">None</span></span>
}

// ---------------------------------------------------------------- filter toolbar (E4)

export interface HubFilter { key: string; label: string; value?: string; options: string[]; pinned?: boolean }

/**
 * Filters as a toolbar: the pinned ones (date, site, camera) stay visible, the rest open from "More filters";
 * set filters show as chips that can be removed one by one (E4).
 */
export function HubFilterToolbar({ filters: initial, search, defaultExpanded = false, end }: { filters: HubFilter[]; search?: string; defaultExpanded?: boolean; end?: ReactNode }) {
  const [filters, setFilters] = useState(initial)
  const [expanded, setExpanded] = useState(defaultExpanded)
  const panelId = useId()
  const set = (key: string, value?: string) => setFilters((all) => all.map((f) => f.key === key ? { ...f, value } : f))
  const pinned = filters.filter((f) => f.pinned)
  const more = filters.filter((f) => !f.pinned)
  const activeMore = more.filter((f) => f.value)
  const active = filters.filter((f) => f.value && !f.pinned)
  return <div className="v2-stack" style={{ gap: 10 }}>
    <div className="v2-toolbar" role="toolbar" aria-label="Filters">
      {search && <label className="v2-search"><Search aria-hidden="true" /><input placeholder={search} aria-label={search} /></label>}
      {pinned.map((f) => <label key={f.key} className="v2-select">
        <small>{f.label}</small>
        <select aria-label={f.label} value={f.value ?? ''} onChange={(e) => set(f.key, e.target.value || undefined)}>
          <option value="">All</option>{f.options.map((o) => <option key={o}>{o}</option>)}
        </select>
        <NavArrowDown aria-hidden="true" />
      </label>)}
      <button type="button" className="v2-select" aria-expanded={expanded} aria-controls={panelId} onClick={() => setExpanded(!expanded)}>
        <FilterList aria-hidden="true" />More filters{activeMore.length > 0 && <span className="v2-count" aria-label={`${activeMore.length} set`}>{activeMore.length}</span>}
      </button>
      {active.length > 0 && <div className="v2-chips" role="group" aria-label="Active filters">
        {active.map((f) => <span key={f.key} className="v2-chip">{f.label}: <b>{f.value}</b>
          <button type="button" aria-label={`Remove filter ${f.label}: ${f.value}`} onClick={() => set(f.key)}><Xmark aria-hidden="true" /></button></span>)}
        <button type="button" className="v2-link" onClick={() => setFilters((all) => all.map((f) => f.pinned ? f : { ...f, value: undefined }))}>Clear all</button>
      </div>}
      {end && <div className="v2-toolbar-end">{end}</div>}
    </div>
    {expanded && <div className="v2-filters-panel" id={panelId}>
      {more.map((f) => <label key={f.key} className="v2-field"><span>{f.label}</span>
        <select value={f.value ?? ''} onChange={(e) => set(f.key, e.target.value || undefined)}>
          <option value="">Any</option>{f.options.map((o) => <option key={o}>{o}</option>)}
        </select></label>)}
    </div>}
  </div>
}

// ---------------------------------------------------------------- switch (E3, H1, I4)

/**
 * Turns one thing on or off, with immediate effect. A native checkbox with role="switch", so Space toggles it and a
 * screen reader says "on" or "off". Its name says what it switches ("Security desk"), not the action, because the
 * state is read out with it. When `onChange` returns a promise the switch shows that it is saving, and goes back
 * and says so if the promise rejects.
 */
export function HubSwitch({ label, hideLabel = false, description, checked, defaultChecked = false, onChange, disabled = false, pending: pendingProp = false, error: errorProp, showState = false, stateLabels = ['On', 'Off'], failedText }: {
  label: string
  /** Keep the name for screen readers only, for a switch in a table row whose name is in the row. */
  hideLabel?: boolean
  description?: ReactNode
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (checked: boolean) => void | Promise<unknown>
  disabled?: boolean
  pending?: boolean
  error?: string
  /** Shows the state as a word beside the switch, for where nothing else on the row says it. */
  showState?: boolean
  stateLabels?: [on: string, off: string]
  /** What to say when saving fails; by default "Security desk could not be turned off. Try again." */
  failedText?: (wanted: boolean) => string
}) {
  const [on, setOn] = useState(checked ?? defaultChecked)
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  useEffect(() => { if (checked !== undefined) setOn(checked) }, [checked])
  const pending = pendingProp || saving
  const descriptionId = useId()
  const errorId = useId()
  const error = errorProp ?? failed
  const toggle = (next: boolean) => {
    const previous = on
    setOn(next)
    setFailed(null)
    const result = onChange?.(next)
    if (!result || typeof (result as Promise<unknown>).then !== 'function') return
    setSaving(true)
    ;(result as Promise<unknown>).then(
      () => setSaving(false),
      () => {
        setSaving(false)
        setOn(previous)
        setFailed(failedText ? failedText(next) : `${label} could not be turned ${next ? 'on' : 'off'}. Try again.`)
      },
    )
  }
  const describedBy = [description && descriptionId, error && errorId].filter(Boolean).join(' ') || undefined
  return <div className={`v2-switch-field${disabled ? ' is-disabled' : ''}${pending ? ' is-pending' : ''}`}>
    <label className="v2-switch-row">
      <span className="v2-switch">
        <input type="checkbox" role="switch" checked={on} disabled={disabled} aria-describedby={describedBy}
          aria-busy={pending || undefined} aria-disabled={pending || undefined}
          // While saving the switch stays focusable but ignores clicks, so focus is not lost and the change is not sent twice.
          onClick={(event) => { if (pending) event.preventDefault() }}
          onChange={(event) => { if (!pending) toggle(event.target.checked) }} />
        <span className="v2-switch-track" aria-hidden="true"><span className="v2-switch-thumb">{pending && <span className="v2-spin" />}</span></span>
      </span>
      {showState && <span className="v2-switch-state" aria-hidden="true">{pending ? 'Saving' : on ? stateLabels[0] : stateLabels[1]}</span>}
      <span className={hideLabel ? 'v2-sr-only' : 'v2-switch-copy'}>
        <span className="v2-switch-label">{label}</span>
        {description && <small id={descriptionId}>{description}</small>}
      </span>
    </label>
    {error && <p className="v2-control-error" id={errorId} role="alert"><WarningTriangle aria-hidden="true" />{error}</p>}
  </div>
}

// ---------------------------------------------------------------- checkbox and checkbox list (H1, I2, I4)

/** One checkbox. The whole row is the click target; an icon and a second line are optional. */
export function HubCheckbox({ label, description, icon, checked, defaultChecked, indeterminate = false, onChange, disabled, name, value }: {
  label: ReactNode
  description?: ReactNode
  icon?: ReactNode
  checked?: boolean
  defaultChecked?: boolean
  /** Some but not all of what it stands for are ticked, as on a "Select all" row. */
  indeterminate?: boolean
  onChange?: (checked: boolean) => void
  disabled?: boolean
  name?: string
  value?: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  const descriptionId = useId()
  useEffect(() => { if (ref.current) ref.current.indeterminate = indeterminate }, [indeterminate])
  return <label className={`v2-check${disabled ? ' is-disabled' : ''}`}>
    <span className="v2-check-box">
      <input ref={ref} type="checkbox" checked={checked} defaultChecked={defaultChecked} disabled={disabled} name={name} value={value}
        aria-describedby={description ? descriptionId : undefined} onChange={(event) => onChange?.(event.target.checked)} />
      <span className="v2-check-mark" aria-hidden="true">{indeterminate ? <Minus /> : <Check />}</span>
    </span>
    {icon && <span className="v2-check-icon" aria-hidden="true">{icon}</span>}
    <span className="v2-check-copy">
      <span className="v2-check-label">{label}</span>
      {description && <small id={descriptionId}>{description}</small>}
    </span>
  </label>
}

export interface HubCheckOption { value: string; label: string; description?: ReactNode; icon?: ReactNode; disabled?: boolean; /** Options with the same group are listed together under that heading, in order of first appearance. */ group?: string }

/**
 * Picks several items from a list, such as the channels an alert sends to. A fieldset with a legend, optional
 * headings per group, an optional "Select all" row that shows the mixed state, one optional action after the list,
 * and a quiet line when there is nothing to pick.
 */
export function HubCheckboxGroup({ legend, hideLegend = false, description, options, value, defaultValue = [], onChange, selectAll, empty = 'Nothing to choose from yet.', action, error }: {
  legend: string
  hideLegend?: boolean
  description?: ReactNode
  options: HubCheckOption[]
  value?: string[]
  defaultValue?: string[]
  onChange?: (value: string[]) => void
  /** Adds a first row that ticks or clears every option that can be changed. Pass its label, or true for "Select all". */
  selectAll?: string | boolean
  empty?: ReactNode
  /** One action after the list, such as "+ New channel". Also shown when the list is empty. */
  action?: ReactNode
  error?: string
}) {
  const [own, setOwn] = useState(defaultValue)
  const selected = value ?? own
  const set = (next: string[]) => { if (value === undefined) setOwn(next); onChange?.(next) }
  const descriptionId = useId()
  const errorId = useId()
  const groups = useMemo(() => {
    const order: string[] = []
    const byGroup = new Map<string, HubCheckOption[]>()
    for (const option of options) {
      const key = option.group ?? ''
      if (!byGroup.has(key)) { byGroup.set(key, []); order.push(key) }
      byGroup.get(key)!.push(option)
    }
    return order.map((key) => ({ heading: key, options: byGroup.get(key)! }))
  }, [options])
  const changeable = options.filter((o) => !o.disabled).map((o) => o.value)
  const ticked = changeable.filter((v) => selected.includes(v))
  const all = changeable.length > 0 && ticked.length === changeable.length
  const toggle = (option: string, on: boolean) => set(on ? [...selected, option] : selected.filter((v) => v !== option))
  const toggleAll = () => set(all ? selected.filter((v) => !changeable.includes(v)) : [...new Set([...selected, ...changeable])])
  const describedBy = [description && descriptionId, error && errorId].filter(Boolean).join(' ') || undefined
  const row = (o: HubCheckOption) => <HubCheckbox key={o.value} label={o.label} description={o.description} icon={o.icon} disabled={o.disabled} value={o.value}
    checked={selected.includes(o.value)} onChange={(on) => toggle(o.value, on)} />
  return <fieldset className="v2-group" aria-describedby={describedBy}>
    <legend className={hideLegend ? 'v2-sr-only' : 'v2-group-legend'}>{legend}</legend>
    {description && <p className="v2-field-hint" id={descriptionId}>{description}</p>}
    {error && <p className="v2-control-error" id={errorId} role="alert"><WarningTriangle aria-hidden="true" />{error}</p>}
    {options.length === 0
      ? <HubInlineEmpty>{empty}</HubInlineEmpty>
      : <div className="v2-check-list">
        {selectAll && <div className="v2-check-all"><HubCheckbox label={selectAll === true ? 'Select all' : selectAll} checked={all} indeterminate={!all && ticked.length > 0}
          disabled={changeable.length === 0} onChange={toggleAll} /></div>}
        {groups.map((g) => g.heading
          ? <GroupBlock key={g.heading} heading={g.heading}>{g.options.map(row)}</GroupBlock>
          : <div key="" className="v2-check-group">{g.options.map(row)}</div>)}
      </div>}
    {action && <div className="v2-group-action">{action}</div>}
  </fieldset>
}

function GroupBlock({ heading, children }: { heading: string; children: ReactNode }) {
  const id = useId()
  return <div className="v2-check-group" role="group" aria-labelledby={id}><span className="v2-eyebrow v2-check-heading" id={id}>{heading}</span>{children}</div>
}

// ---------------------------------------------------------------- choice tiles (H1, I2, I4)

export interface HubChoiceOption { value: string; label: string; description?: ReactNode; icon?: ReactNode; disabled?: boolean; /** Why it cannot be picked, in words, such as "Coming later". Shown on the tile and read out with it. */ disabledReason?: string }

/**
 * Picks one option from a small set where an icon helps, such as the type of a new channel. Native radio buttons
 * under the tiles: Tab reaches the group, the arrow keys move between tiles and pick, disabled tiles are skipped.
 * The picked tile has a check mark as well as the accent, so it does not rely on colour.
 */
export function HubChoiceTiles({ label, hideLabel = false, options, value, defaultValue, onChange, name, minTileWidth = 160 }: {
  label: string
  hideLabel?: boolean
  options: HubChoiceOption[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  name?: string
  /** Narrowest a tile gets before the grid drops a column. Below 420px wide the tiles always stack. */
  minTileWidth?: number
}) {
  const [own, setOwn] = useState(defaultValue)
  const picked = value ?? own
  const autoName = useId()
  const pick = (next: string) => { if (value === undefined) setOwn(next); onChange?.(next) }
  return <div className="v2-tiles-wrap">
    <fieldset className="v2-tiles-set">
      <legend className={hideLabel ? 'v2-sr-only' : 'v2-group-legend'}>{label}</legend>
      <div className="v2-tiles" style={{ '--v2-tile-min': `${minTileWidth}px` } as CSSProperties}>
        {options.map((o) => <ChoiceTile key={o.value} option={o} name={name ?? autoName} checked={picked === o.value} onPick={pick} />)}
      </div>
    </fieldset>
  </div>
}

function ChoiceTile({ option: o, name, checked, onPick }: { option: HubChoiceOption; name: string; checked: boolean; onPick: (value: string) => void }) {
  const id = useId()
  const note = o.disabled ? o.disabledReason : undefined
  return <label className={`v2-tile${o.disabled ? ' is-disabled' : ''}`}>
    <input className="v2-tile-input" type="radio" name={name} value={o.value} checked={checked} disabled={o.disabled}
      aria-describedby={o.description || note ? id : undefined} onChange={() => onPick(o.value)} />
    <span className="v2-tile-face">
      {o.icon && <span className="v2-tile-icon" aria-hidden="true">{o.icon}</span>}
      <span className="v2-tile-label">{o.label}</span>
      {(o.description || note) && <span className="v2-tile-desc" id={id}>{note ?? o.description}</span>}
      {checked && <span className="v2-tile-check" aria-hidden="true"><CheckCircle /></span>}
    </span>
  </label>
}

// ---------------------------------------------------------------- dialog (E7)

/** A dialog with a plain title, a body and a footer whose last button finishes the task (E7). `inline` renders it in place for stories. */
export function HubDialog({ title, description, children, footer, onClose, inline = true }: {
  title: string
  description?: string
  children: ReactNode
  footer: ReactNode
  onClose?: () => void
  inline?: boolean
}) {
  const titleId = useId()
  const modalRef = useRef<HTMLDialogElement>(null)
  // A modal uses the native dialog element: the page behind is inert, focus stays inside, Escape cancels.
  useEffect(() => {
    const modal = modalRef.current
    if (inline || !modal || modal.open) return
    modal.showModal()
    // showModal focuses the first control (Close); a dialog can name a safer one with data-autofocus.
    modal.querySelector<HTMLElement>('[data-autofocus]')?.focus()
  }, [inline])
  const inner = <>
    <div className="v2-dialog-head">
      <div><h2 className="v2-h3" id={titleId}>{title}</h2>{description && <p>{description}</p>}</div>
      <HubButton variant="ghost" size="sm" icon={<Xmark />} aria-label={`Close ${title}`} onClick={onClose} />
    </div>
    <div className="v2-dialog-body">{children}</div>
    <div className="v2-dialog-foot">{footer}</div>
  </>
  if (!inline) return <dialog ref={modalRef} className="v2-dialog" aria-labelledby={titleId} onCancel={(e) => { e.preventDefault(); onClose?.() }}>{inner}</dialog>
  return <div className="v2-dialog-stage"><div className="v2-dialog" role="dialog" aria-labelledby={titleId}>{inner}</div></div>
}

// ---------------------------------------------------------------- camera tile (F2, J2)

export type HubCameraState = 'live' | 'motion' | 'connecting' | 'idle' | 'offline'

/** Picture first: name, site and state sit on the image, actions appear on hover or focus, plain words while connecting (F2). */
export function HubCameraTile({ name, site, state = 'live', scene = 1, time, lastSeen = '2 hours ago', hover = false, recording = false }: {
  name: string
  site?: string
  state?: HubCameraState
  scene?: 1 | 2 | 3 | 4
  time?: string
  lastSeen?: string
  /** Stories only: show the hover actions. */
  hover?: boolean
  /** A recorded clip, not a live picture: no Live badge and no live actions. */
  recording?: boolean
}) {
  const off = state === 'idle' || state === 'offline'
  const picture = state === 'live' || state === 'motion'
  return <article className={['v2-cam', off && 'is-off', state === 'connecting' && 'is-loading', state === 'motion' && 'is-motion', hover && 'is-hover'].filter(Boolean).join(' ')}
    aria-label={`${name}${site ? `, ${site}` : ''}`} aria-busy={state === 'connecting' || undefined}>
    {picture && <div className={`v2-cam-scene s${scene}`} />}
    <div className="v2-cam-top">
      <div className="v2-cam-badges">
        {picture && !recording && <span className="v2-live">Live</span>}
        {state === 'motion' && <HubStatus tone="motion" onVideo />}
        {off && <HubStatus tone={state} />}
      </div>
      {picture && !recording && <div className="v2-cam-actions">
        <button type="button" className="v2-cam-btn" aria-label={`Play back ${name}`} title="Play back"><Play aria-hidden="true" /></button>
        <button type="button" className="v2-cam-btn" aria-label={`Open ${name} full screen`} title="Full screen"><Expand aria-hidden="true" /></button>
      </div>}
    </div>
    {state === 'connecting' && <div className="v2-cam-center" role="status"><span className="v2-spin" aria-hidden="true" />Connecting…</div>}
    {off && <div className="v2-cam-center">
      <WifiOff aria-hidden="true" />
      {state === 'idle' ? 'No picture from this camera.' : `Last seen ${lastSeen}.`}
      <HubButton size="sm" variant="secondary">{state === 'idle' ? 'Check camera' : 'Troubleshoot'}</HubButton>
    </div>}
    <div className="v2-cam-bottom">
      <div><div className="v2-cam-name">{name}</div>{site && <div className="v2-cam-site">{site}</div>}</div>
      {picture && time && <span className="v2-cam-time">{time}</span>}
    </div>
  </article>
}

// ---------------------------------------------------------------- player (F6)

/** The live player of one camera: controls at 32px with 13px labels, grouped as mode, quality and record (F6). */
export function HubPlayer({ name, scene = 1 }: { name: string; scene?: 1 | 2 | 3 | 4 }) {
  const [mode, setMode] = useState('Live')
  const [quality, setQuality] = useState('Auto')
  return <div className="v2-player" aria-label={`${name}, live`}>
    <div className={`v2-cam-scene s${scene}`} style={{ position: 'absolute', inset: 0, zIndex: -1 }} />
    <div className="v2-cam-top" style={{ top: 12, left: 12, right: 12 }}><span className="v2-live">Live</span><span className="v2-cam-time">22:38:18</span></div>
    <div className="v2-player-bar">
      <div className="v2-player-group" role="group" aria-label="Mode">
        {['Live', 'Preview'].map((m) => <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)}>{m}</button>)}
      </div>
      <div className="v2-player-group" role="group" aria-label="Quality">
        {['Auto', 'HD', 'SD'].map((q) => <button key={q} type="button" aria-pressed={quality === q} onClick={() => setQuality(q)}>{q}</button>)}
      </div>
      <div className="v2-player-group" role="group" aria-label="Record and view">
        <button type="button" className="is-rec">Record</button>
        <button type="button" aria-label={`Open ${name} full screen`}><Expand aria-hidden="true" /></button>
      </div>
    </div>
  </div>
}

// ---------------------------------------------------------------- switchers (E5)

/** The workspace switcher: inherits the interface font like every V2 control (E5). */
export function HubWorkspaceSwitcher({ organisation, project, open: initialOpen = false, organisations, projects }: {
  organisation: string
  project: string
  open?: boolean
  organisations: string[]
  projects: string[]
}) {
  const [open, setOpen] = useState(initialOpen)
  const [org, setOrg] = useState(organisation)
  const [proj, setProj] = useState(project)
  const id = useId()
  return <div className="v2-stack" style={{ gap: 8 }}>
    <button type="button" className="v2-workspace" aria-haspopup="dialog" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}
      aria-label={`Workspace: ${org}, ${proj}. Switch workspace`}>
      <span className="v2-avatar" aria-hidden="true">{org[0]}</span>
      <span className="v2-workspace-text" aria-hidden="true"><b>{org}</b><span>{proj}</span></span>
      <NavArrowDown aria-hidden="true" />
    </button>
    {open && <div className="v2-switcher-panel" id={id} role="dialog" aria-label="Switch workspace">
      <div className="v2-switcher-col" role="listbox" aria-label="Organisation">
        <h3 aria-hidden="true">Organisation</h3>
        {organisations.map((o) => <button key={o} type="button" role="option" className="v2-option" aria-selected={o === org} onClick={() => setOrg(o)}>{o}{o === org && <Check aria-hidden="true" />}</button>)}
      </div>
      <div className="v2-switcher-col" role="listbox" aria-label="Project">
        <h3 aria-hidden="true">Project</h3>
        {projects.map((p) => <button key={p} type="button" role="option" className="v2-option" aria-selected={p === proj} onClick={() => setProj(p)}>{p}{p === proj && <Check aria-hidden="true" />}</button>)}
      </div>
    </div>}
  </div>
}

/** The language switcher: a native select in the interface font, each language named in itself (E5). */
export function HubLanguageSwitcher({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return <label className="v2-field" style={{ maxWidth: 220 }}><span>Language</span>
    <select value={value} onChange={(e) => onChange(e.target.value)}>
      {[['en', 'English'], ['nl', 'Nederlands'], ['fr', 'Français'], ['de', 'Deutsch'], ['ar', 'العربية']].map(([v, t]) => <option key={v} value={v} lang={v}>{t}</option>)}
    </select>
  </label>
}

// ---------------------------------------------------------------- command palette (D1)

export interface HubPaletteItem { label: string; kind: 'Camera' | 'Site' | 'Case' | 'Page'; hint: string }
const PALETTE_ICON: Record<HubPaletteItem['kind'], ReactNode> = { Camera: <VideoCamera />, Site: <MapPin />, Case: <Journal />, Page: <Settings /> }

function highlight(text: string, query: string) {
  const at = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1
  if (at < 0) return <span>{text}</span>
  return <span>{text.slice(0, at)}<mark>{text.slice(at, at + query.length)}</mark>{text.slice(at + query.length)}</span>
}

/** Global search on ⌘K / Ctrl K: cameras, sites, cases and pages, grouped by kind, with the keyboard (D1). */
export function HubCommandPalette({ items, defaultQuery = '', onClose, onSelect, embedded = false }: {
  items: HubPaletteItem[]
  defaultQuery?: string
  onClose?: () => void
  /** Called with the result chosen by Enter or a click. */
  onSelect?: (item: HubPaletteItem) => void
  /** Inside a modal that already names itself (HubAppFrame), so the palette is not a second dialog. */
  embedded?: boolean
}) {
  const [query, setQuery] = useState(defaultQuery)
  const [active, setActive] = useState(0)
  const listId = useId()
  const results = useMemo(() => items.filter((i) => !query || `${i.label} ${i.hint}`.toLowerCase().includes(query.toLowerCase())), [items, query])
  const groups = (['Camera', 'Site', 'Case', 'Page'] as const).map((kind) => [kind, results.filter((r) => r.kind === kind)] as const).filter(([, r]) => r.length)
  const flat = groups.flatMap(([, r]) => r)
  useEffect(() => { document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' }) }, [active, listId])
  const onKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter' && flat[active]) { event.preventDefault(); onSelect?.(flat[active]) }
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive((a) => Math.min(flat.length - 1, a + 1)) }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActive((a) => Math.max(0, a - 1)) }
    if (event.key === 'Escape') onClose?.()
  }
  return <div className="v2-palette" role={embedded ? undefined : 'dialog'} aria-label={embedded ? undefined : 'Search Hub'}>
    <div className="v2-palette-input">
      <Search aria-hidden="true" />
      <input autoFocus value={query} onChange={(e) => { setQuery(e.target.value); setActive(0) }} onKeyDown={onKey} aria-label="Search cameras, sites, cases and pages"
        placeholder="Search cameras, sites, cases and pages" role="combobox" aria-expanded="true" aria-controls={listId}
        aria-activedescendant={flat[active] ? `${listId}-${active}` : undefined} />
      <HubButton variant="ghost" size="sm" icon={<Xmark />} aria-label="Close search" onClick={onClose} />
    </div>
    <div className="v2-palette-list" role="listbox" id={listId} aria-label="Results" tabIndex={-1}>
      {flat.length === 0 && <div className="v2-palette-empty" role="status">Nothing matches “{query}”.</div>}
      {groups.map(([kind, rows]) => <div key={kind} role="group" aria-label={`${kind}s`}>
        <div className="v2-palette-group" aria-hidden="true">{kind === 'Page' ? 'Pages' : `${kind}s`}</div>
        {rows.map((row) => {
          const index = flat.indexOf(row)
          return <div key={row.label} id={`${listId}-${index}`} role="option" aria-selected={index === active}
            className={`v2-palette-item${index === active ? ' is-active' : ''}`} onMouseEnter={() => setActive(index)} onClick={() => onSelect?.(row)}>
            <span aria-hidden="true" style={{ display: 'contents' }}>{PALETTE_ICON[row.kind]}</span>{highlight(row.label, query)}<small>{row.hint}</small>
          </div>
        })}
      </div>)}
    </div>
    <div className="v2-palette-foot" aria-hidden="true"><span><span className="v2-kbd">↑↓</span> move</span><span><span className="v2-kbd">↵</span> open</span><span><span className="v2-kbd">esc</span> close</span></div>
  </div>
}

// ---------------------------------------------------------------- app frame (C1, C2, D1, D2)

export interface HubNavItem { label: string; icon: ReactNode; count?: number; alert?: boolean }
/** Grouped by job, one name per destination (D2). The same words are used for page titles and tab titles. */
const NAV: { group: string; items: HubNavItem[] }[] = [
  { group: 'Monitor', items: [
    { label: 'Dashboard', icon: <ViewGrid /> },
    { label: 'Live view', icon: <VideoCamera /> },
    { label: 'Recordings', icon: <MediaVideoList /> },
    { label: 'Events', icon: <Bell />, count: 3, alert: true },
  ] },
  { group: 'Investigate', items: [
    { label: 'Cases', icon: <Journal />, count: 4 },
    { label: 'Analytics', icon: <ReportColumns /> },
  ] },
  { group: 'Manage', items: [
    { label: 'Cameras', icon: <VideoCamera /> },
    { label: 'Sites', icon: <MapPin /> },
    { label: 'Settings', icon: <Settings /> },
  ] },
]

const PALETTE_DEMO: HubPaletteItem[] = [
  { label: 'Loading dock', kind: 'Camera', hint: 'Northgate · online' },
  { label: 'Back door', kind: 'Camera', hint: 'Waterfront · no picture' },
  { label: 'Warehouse', kind: 'Camera', hint: 'Waterfront · offline' },
  { label: 'Northgate', kind: 'Site', hint: '6 cameras' },
  { label: 'Waterfront', kind: 'Site', hint: '3 cameras' },
  { label: 'Break-in at the loading dock', kind: 'Case', hint: 'Open · assigned to you' },
  { label: 'Lost parcel, 12 December', kind: 'Case', hint: 'Closed' },
  { label: 'Recordings', kind: 'Page', hint: 'Monitor' },
  { label: 'Settings › Members', kind: 'Page', hint: 'Manage' },
]

/**
 * The application frame: a grouped sidebar that collapses to a 64px rail and remembers the choice (C1),
 * a top bar with global search on ⌘K (D1), and content capped at 1,440px except for video pages (C2).
 */
const NARROW = '(max-width: 900px)'

export function HubAppFrame({ active = 'Dashboard', rail: railProp, wide = false, paletteOpen = false, children, storageKey = 'hub-v2-rail' }: {
  active?: string
  rail?: boolean
  wide?: boolean
  paletteOpen?: boolean
  children: ReactNode
  storageKey?: string
}) {
  const [rail, setRail] = useState(() => {
    if (railProp !== undefined) return railProp
    if (typeof window === 'undefined') return false
    const stored = window.localStorage.getItem(storageKey)
    return stored === null ? window.innerWidth < 1100 : stored === '1'
  })
  const [palette, setPalette] = useState(paletteOpen)
  const searchRef = useRef<HTMLButtonElement>(null)
  const paletteRef = useRef<HTMLDialogElement>(null)
  const wasOpen = useRef(false)
  const [notice, setNotice] = useState('')
  useEffect(() => {
    if (palette) { wasOpen.current = true; if (!paletteRef.current?.open) paletteRef.current?.showModal(); return }
    // Back to the search field once the modal is gone (D1).
    if (wasOpen.current) { wasOpen.current = false; searchRef.current?.focus() }
  }, [palette])
  useEffect(() => { if (!notice) return; const t = window.setTimeout(() => setNotice(''), 3000); return () => window.clearTimeout(t) }, [notice])
  const closePalette = () => setPalette(false)
  useEffect(() => { if (railProp !== undefined) setRail(railProp) }, [railProp])
  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setPalette(true) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
  // At 900px and below the sidebar is hidden; the same button opens it as a drawer instead of toggling the rail.
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.matchMedia(NARROW).matches)
  const [drawer, setDrawer] = useState(false)
  const shellRef = useRef<HTMLDivElement>(null)
  const drawerRef = useRef<HTMLDialogElement>(null)
  const drawerWasOpen = useRef(false)
  useEffect(() => {
    const query = window.matchMedia(NARROW)
    const onChange = () => { setNarrow(query.matches); if (!query.matches) setDrawer(false) }
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])
  useEffect(() => {
    if (drawer) { drawerWasOpen.current = true; if (!drawerRef.current?.open) drawerRef.current?.showModal(); return }
    if (drawerWasOpen.current) { drawerWasOpen.current = false; shellRef.current?.querySelector<HTMLButtonElement>('[data-nav-toggle]')?.focus() }
  }, [drawer])
  const railOn = rail && !narrow
  const toggle = () => {
    if (narrow) { setDrawer(true); return }
    const next = !rail; setRail(next); window.localStorage.setItem(storageKey, next ? '1' : '0')
  }
  // The sidebar's content: full, or the compact 64px rail (C1).
  const navBody = (compact: boolean) => <>
    <div className="v2-brand"><span className="v2-brand-mark" aria-hidden="true" /><span className="v2-brand-name">Hub</span></div>
    <button type="button" className="v2-workspace" aria-label="Workspace: Northgate, Default project. Switch workspace" title={compact ? 'Northgate, Default project' : undefined}>
      <span className="v2-avatar" aria-hidden="true">N</span>
      <span className="v2-workspace-text" aria-hidden="true"><b>Northgate</b><span>Default project</span></span>
      <NavArrowDown aria-hidden="true" />
    </button>
    {NAV.map(({ group, items }, groupIndex) => <div key={group} role="group" aria-label={group}>
      <div className="v2-nav-group" aria-hidden="true">{group}</div>
      {groupIndex > 0 && <div className="v2-nav-group-sep" aria-hidden="true" />}
      {items.map((item) => <a key={item.label} href={`#${item.label}`} onClick={(e) => { e.preventDefault(); setDrawer(false) }} className="v2-nav-item" title={compact ? item.label : undefined}
        aria-label={compact ? `${item.label}${item.count ? `, ${item.count}` : ''}` : undefined} aria-current={item.label === active ? 'page' : undefined}>
        <span aria-hidden="true" style={{ display: 'contents' }}>{item.icon}</span><span>{item.label}</span>
        {item.count !== undefined && !compact && <span className={`v2-count${item.alert ? ' is-alert' : ''}`}>{item.count}</span>}
      </a>)}
    </div>)}
    <div className="v2-side-foot">
      <div className="v2-user">
        <span className="v2-avatar is-round" aria-hidden="true">SJ</span>
        <span className="v2-workspace-text v2-user-text"><b>Sam Janssens</b><span>Owner</span></span>
      </div>
    </div>
  </>
  return <div ref={shellRef} className={`v2-shell${railOn ? ' is-rail' : ''}`} style={{ position: 'relative' }}>
    <nav className="v2-side" aria-label="Main">{navBody(railOn)}</nav>
    <div className="v2-main">
      <div className="v2-top">
        {narrow
          ? <HubButton variant="ghost" icon={<Menu />} aria-label="Open navigation" aria-expanded={drawer} data-nav-toggle onClick={toggle} />
          : <HubButton variant="ghost" icon={rail ? <SidebarExpand /> : <SidebarCollapse />} aria-label={rail ? 'Expand navigation' : 'Collapse navigation'} aria-pressed={rail} data-nav-toggle onClick={toggle} />}
        <button type="button" className="v2-search" ref={searchRef} onClick={() => setPalette(true)} aria-label="Search Hub (⌘K)" style={{ textAlign: 'left' }}>
          <Search aria-hidden="true" /><span style={{ flex: 1 }}>Search cameras, sites, cases…</span><span className="v2-kbd" aria-hidden="true">⌘K</span>
        </button>
        <div className="v2-top-right">
          <span className="v2-env">Staging</span>
          <HubButton variant="ghost" icon={<HalfMoon />} aria-label="Switch to dark theme" />
          <HubButton variant="ghost" icon={<Bell />} aria-label="Notifications, 3 unread" />
        </div>
      </div>
      <main className={`v2-content${wide ? ' is-wide' : ''}`}>{children}</main>
    </div>
    {drawer && <dialog ref={drawerRef} className="v2-drawer" aria-label="Navigation"
      onCancel={(e) => { e.preventDefault(); setDrawer(false) }} onMouseDown={(e) => { if (e.target === e.currentTarget) setDrawer(false) }}>
      <nav className="v2-side" aria-label="Main">{navBody(false)}</nav>
    </dialog>}
    {palette && <dialog ref={paletteRef} className="v2-palette-layer" aria-label="Search Hub"
      onCancel={(e) => { e.preventDefault(); closePalette() }} onMouseDown={(e) => { if (e.target === e.currentTarget) closePalette() }}>
      <HubCommandPalette embedded items={PALETTE_DEMO} defaultQuery={paletteOpen ? 'load' : ''} onClose={closePalette}
        onSelect={(item) => { closePalette(); setNotice(`Opening ${item.label}`) }} />
    </dialog>}
    <div className="v2-toast-region" role="status">{notice && <div className="v2-toast">{notice}</div>}</div>
  </div>
}

// ---------------------------------------------------------------- phone (D3, H2)

const TABS: [string, ReactNode][] = [['Home', <ViewGrid key="i" />], ['Live', <VideoCamera key="i" />], ['Recordings', <MediaVideoList key="i" />], ['Cases', <Journal key="i" />], ['More', <Menu key="i" />]]

/** Phone frame: a header with one action and an overflow menu (H2), and a bottom tab bar (D3). */
export function HubPhone({ title, active = 'Home', action, menu, children }: {
  title: string
  active?: string
  action?: ReactNode
  menu?: HubMenuItem[]
  children: ReactNode
}) {
  return <div className="v2-phone">
    <header className="v2-phone-top">
      <h1>{title}</h1>
      <div className="v2-row">{action}{menu && <HubMenu label={`More actions for ${title}`} items={menu} size="md" />}</div>
    </header>
    <main className="v2-phone-body">{children}</main>
    <nav className="v2-tabbar" aria-label="Main">
      {TABS.map(([label, icon]) => <button key={label} type="button" className="v2-tab" aria-current={label === active ? 'page' : undefined}>
        <span aria-hidden="true" style={{ display: 'contents' }}>{icon}</span>{label}
      </button>)}
    </nav>
  </div>
}

// ---------------------------------------------------------------- brand (A2)

export function HubWordmark({ onDark = false }: { onDark?: boolean }) {
  return <span className="v2-brand" style={{ padding: 0 }}><span className="v2-brand-mark" aria-hidden="true" /><span className="v2-brand-name" style={onDark ? { color: 'var(--v2-on-video)' } : undefined}>Hub</span></span>
}

// Icons re-exported for the stories, so they share one icon set.
export { Sparks as IconAsk, WarningTriangle as IconWarning, WifiOff as IconOffline, Journal as IconCase, CheckCircle as IconOk, Bell as IconBell, Play as IconPlay }
