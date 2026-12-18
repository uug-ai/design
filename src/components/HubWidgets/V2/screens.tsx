// Hub V2 screens: today's key pages rebuilt from the V2 widgets only, with
// invented content. They show how the findings combine; they are not specs
// for every field.
import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  Plus, Refresh, Play, EditPencil, Trash, Download, Journal, VideoCamera, WifiOff, WarningTriangle, Sparks, MapPin,
  CheckCircle, Copy, Check, Lock, ShieldCheck, Clock, MediaVideoList, Search, ViewGrid,
} from 'iconoir-react'
import IsoIllustration from '../../IsoIllustration'
import {
  HubAppFrame, HubButton, HubCameraTile, HubCard, HubDateTime, HubDialog, HubEmptyState, HubFilterToolbar, HubKpi, HubMenu,
  HubNone, HubPageHeader, HubPhone, HubPlayer, HubStatus, HubTable, HubWordmark, HubInlineEmpty,
} from './widgets'
import type { HubFilter, HubTableColumn } from './widgets'
import { formatCount } from './format'

/** Every screen uses the same "now", so dates read the same in every screenshot. */
const NOW = new Date('2026-12-17T22:40:00+01:00')
const at = (iso: string) => new Date(iso)

const DOWN = [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 5]
const UP = [7.2, 8.1, 7.9, 9.4, 9.0, 10.2, 9.8, 10.1, 10.9, 10.4, 10.6, 10.8]
const FLAT = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3]
const CASES = [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 4, 4]

export function V2DemoKpis() {
  return <div className="v2-kpis">
    <HubKpi label="Cameras online" icon={<VideoCamera />} value="5" unit="of 6" change="-1" changeTone="bad" period="since yesterday" trend={DOWN} onClick={() => undefined} />
    <HubKpi label="Sites online" icon={<MapPin />} value="3" unit="of 3" trend={FLAT} onClick={() => undefined} />
    <HubKpi label="Open cases" icon={<Journal />} value="4" change="+1" period="this week" trend={CASES} onClick={() => undefined} />
    <HubKpi label="Uploaded per day" value="10.8" unit="GB" change="+4%" period="vs last week" trend={UP} />
  </div>
}

export function V2Attention() {
  return <HubCard title="Needs attention" action={<HubButton variant="ghost" size="sm">View all</HubButton>} flush>
    <div className="v2-attn">
      <div className="v2-attn-item"><span className="v2-attn-icon is-danger" aria-hidden="true"><WifiOff /></span><span className="v2-attn-text"><b>Warehouse is offline</b><span>Waterfront · last seen 2 hours ago</span></span><HubButton size="sm">Troubleshoot</HubButton></div>
      <div className="v2-attn-item"><span className="v2-attn-icon is-warning" aria-hidden="true"><WarningTriangle /></span><span className="v2-attn-text"><b>Back door sends no picture</b><span>Waterfront · Agent online for 23 hours</span></span><HubButton size="sm">Check camera</HubButton></div>
      <div className="v2-attn-item"><span className="v2-attn-icon is-info" aria-hidden="true"><Journal /></span><span className="v2-attn-text"><b>Break-in at the loading dock</b><span>Case assigned to you · due tomorrow</span></span><HubButton size="sm">Open case</HubButton></div>
    </div>
  </HubCard>
}

export function V2Ask() {
  return <div className="v2-stack" style={{ gap: 10 }}>
    <label className="v2-ask"><Sparks aria-hidden="true" /><input placeholder="Ask about your recordings" aria-label="Ask about your recordings" /><HubButton variant="primary">Ask</HubButton></label>
    <div className="v2-suggest" aria-label="Example questions">
      {['People at the loading dock last night', 'White vans today', 'Who opened the back door after 22:00?'].map((s) => <button key={s} type="button">{s}</button>)}
    </div>
  </div>
}

/** A floor plan drawn on the floor-plan canvas token, which has a dark value (G2). */
export function V2FloorPlan() {
  return <div className="v2-floorplan" role="img" aria-label="Northgate floor plan: 5 cameras online, 1 offline">
    <svg viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true">
      <rect className="room" x="0" y="0" width="240" height="120" rx="4" /><rect className="room" x="240" y="0" width="160" height="80" rx="4" />
      <rect className="room" x="240" y="80" width="160" height="120" rx="4" /><rect className="room" x="0" y="120" width="240" height="80" rx="4" />
    </svg>
    {[[18, 22, ''], [44, 34, ''], [70, 24, ''], [80, 70, 'is-bad'], [30, 78, ''], [58, 82, '']].map(([x, y, c], i) =>
      <span key={i} className={`v2-pin ${c}`} style={{ left: `${x}%`, top: `${y}%` }} aria-hidden="true">{c ? <WifiOff /> : <VideoCamera />}</span>)}
  </div>
}

export function V2DashboardScreen({ rail, paletteOpen }: { rail?: boolean; paletteOpen?: boolean }) {
  return <HubAppFrame active="Dashboard" rail={rail} paletteOpen={paletteOpen} storageKey="hub-v2-story-rail">
    <HubPageHeader title="Good evening, Sam" description="Northgate · Default project" />
    <div className="v2-summary" role="status">
      <span className="v2-summary-icon" aria-hidden="true"><WarningTriangle /></span>
      <div><b>5 of 6 cameras are online. One camera needs attention.</b><span>Warehouse at Waterfront has been offline for 2 hours.</span></div>
    </div>
    <V2Ask />
    <V2DemoKpis />
    <div className="v2-two">
      <V2Attention />
      <HubCard title="Northgate floor plan" action={<HubButton variant="ghost" size="sm">Open site</HubButton>} flush><V2FloorPlan /></HubCard>
    </div>
  </HubAppFrame>
}

export function V2LiveViewScreen({ rail = true }: { rail?: boolean }) {
  return <HubAppFrame active="Live view" rail={rail} wide storageKey="hub-v2-story-rail">
    <HubPageHeader title="Live view" description="6 cameras on 3 sites"
      actions={<><div className="v2-seg" role="group" aria-label="Grid"><button type="button" aria-pressed="false">2 × 2</button><button type="button" aria-pressed="true">3 × 2</button><button type="button" aria-pressed="false">4 × 3</button></div>
        <HubButton variant="secondary" icon={<ViewGrid />}>Open as video wall</HubButton></>} />
    <div className="v2-cams" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
      <HubCameraTile name="Loading dock" site="Northgate" scene={1} time="22:38:18" />
      <HubCameraTile name="Front gate" site="Northgate" scene={2} state="motion" time="22:38:18" hover />
      <HubCameraTile name="Reception" site="Northgate" scene={3} time="22:38:17" />
      <HubCameraTile name="Car park" site="Depot" state="connecting" />
      <HubCameraTile name="Back door" site="Waterfront" state="idle" />
      <HubCameraTile name="Warehouse" site="Waterfront" state="offline" />
    </div>
  </HubAppFrame>
}

const RECORDING_FILTERS: HubFilter[] = [
  { key: 'date', label: 'Date', value: 'Today', options: ['Today', 'Yesterday', 'Last 7 days'], pinned: true },
  { key: 'site', label: 'Site', options: ['Northgate', 'Waterfront', 'Depot'], pinned: true },
  { key: 'camera', label: 'Camera', options: ['Loading dock', 'Front gate', 'Reception'], pinned: true },
  { key: 'object', label: 'Object', value: 'Person', options: ['Person', 'Car', 'Truck', 'Bicycle'] },
  { key: 'colour', label: 'Colour', options: ['White', 'Black', 'Red', 'Blue'] },
  { key: 'event', label: 'Event', options: ['Motion', 'Line crossing', 'Loitering'] },
  { key: 'marker', label: 'Marker', options: ['Delivery', 'Visitor'] },
  { key: 'tag', label: 'Tag', options: ['Reviewed', 'Evidence'] },
  { key: 'duration', label: 'Duration', options: ['Under 1 minute', '1–5 minutes', 'Over 5 minutes'] },
  { key: 'group', label: 'Group', options: ['Entrances', 'Perimeter'] },
]

function Timeline() {
  const tracks: [string, [number, number, boolean?][]][] = [
    ['Loading dock', [[4, 9], [22, 26, true], [40, 47], [63, 66, true], [80, 88]]],
    ['Front gate', [[10, 14, true], [33, 35], [52, 60], [71, 73, true]]],
    ['Reception', [[2, 6], [28, 31], [45, 52, true], [90, 95]]],
  ]
  return <div className="v2-timeline" role="group" aria-label="Timeline, today">
    <div className="v2-timeline-scale" aria-hidden="true"><span />{['00', '02', '04', '06', '08', '10', '12', '14', '16', '18', '20', '22'].map((h) => <span key={h}>{h}:00</span>)}</div>
    {tracks.map(([name, parts]) => <div key={name} className="v2-track"><span>{name}</span>
      <div className="v2-track-bar">{parts.map(([a, b, m], i) => <i key={i} className={m ? 'is-motion' : undefined} style={{ left: `${a}%`, width: `${b - a}%` }} />)}<span className="v2-playhead" style={{ left: '94%' }} /></div>
    </div>)}
  </div>
}

export function V2RecordingsScreen({ width }: { width?: number }) {
  const results: [string, string, 1 | 2 | 3 | 4][] = [['Loading dock', '2026-12-17T22:31:00+01:00', 1], ['Front gate', '2026-12-17T22:12:00+01:00', 2], ['Reception', '2026-12-17T21:58:00+01:00', 3], ['Loading dock', '2026-12-17T21:40:00+01:00', 4], ['Front gate', '2026-12-17T20:05:00+01:00', 2], ['Reception', '2026-12-17T19:47:00+01:00', 3]]
  return <div style={{ width }}><HubAppFrame active="Recordings" rail wide storageKey="hub-v2-story-rail">
    <HubPageHeader title="Recordings" description={`${formatCount(2573, 'recording', 'recordings')} today`} />
    <HubFilterToolbar filters={RECORDING_FILTERS} search="Search in recordings"
      end={<><HubButton variant="ghost" icon={<Refresh />} aria-label="Refresh recordings" /><HubMenu label="Recording actions" items={[{ label: 'Download selection', icon: <Download /> }, { label: 'Add to case', icon: <Journal /> }]} /></>} />
    <HubCard flush><Timeline /></HubCard>
    <div className="v2-results">
      {results.map(([name, when, scene], i) => <button key={i} type="button" className="v2-result">
        <HubCameraTile name={name} scene={scene} recording time={new Date(when).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Brussels' })} />
        <b>{name}</b><span><HubDateTime value={at(when)} now={NOW} timeZone="Europe/Brussels" /> · 1 min 12 s</span>
      </button>)}
    </div>
  </HubAppFrame></div>
}

interface CameraRow { id: string; name: string; site: string; state: 'online' | 'idle' | 'offline'; version: string; outdated?: boolean; seen: string }
const CAMERAS: CameraRow[] = [
  { id: '1', name: 'Loading dock', site: 'Northgate', state: 'online', version: 'v3.16.1', seen: '2026-12-17T22:40:00+01:00' },
  { id: '2', name: 'Front gate', site: 'Northgate', state: 'online', version: 'v3.16.1', seen: '2026-12-17T22:40:00+01:00' },
  { id: '3', name: 'Reception', site: 'Northgate', state: 'online', version: 'v3.14.6', outdated: true, seen: '2026-12-17T22:40:00+01:00' },
  { id: '4', name: 'Car park', site: 'Depot', state: 'online', version: 'v3.16.1', seen: '2026-12-17T22:39:00+01:00' },
  { id: '5', name: 'Back door', site: 'Waterfront', state: 'idle', version: 'v3.16.1', seen: '2026-12-17T22:40:00+01:00' },
  { id: '6', name: 'Warehouse', site: '', state: 'offline', version: 'v3.16.1', seen: '2026-12-17T20:41:00+01:00' },
]

const CAMERA_COLUMNS: HubTableColumn<CameraRow>[] = [
  { key: 'name', label: 'Camera', main: true, render: (r) => <span className="v2-name-cell"><span className="v2-thumb" aria-hidden="true" />{r.name}</span> },
  { key: 'site', label: 'Site', render: (r) => r.site || <HubNone /> },
  { key: 'state', label: 'Status', render: (r) => <HubStatus tone={r.state} /> },
  { key: 'seen', label: 'Last seen', render: (r) => r.state === 'offline' ? <HubDateTime value={at(r.seen)} now={NOW} timeZone="Europe/Brussels" /> : 'Now' },
  { key: 'version', label: 'Agent', render: (r) => r.outdated ? <HubStatus tone="idle">{r.version} · update</HubStatus> : <span className="v2-mono">{r.version}</span> },
]

export function V2CamerasTable({ compact }: { compact?: boolean }) {
  return <HubTable label="Cameras" columns={CAMERA_COLUMNS} rows={CAMERAS} compact={compact}
    toolbar={<label className="v2-search"><Search aria-hidden="true" /><input placeholder="Search cameras" aria-label="Search cameras" /></label>}
    rowActions={() => ({ primary: { label: 'Open live view of', icon: <Play /> }, menu: [{ label: 'Edit', icon: <EditPencil /> }, { label: 'Restart Agent', icon: <Refresh /> }, { separator: true, label: '-' }, { label: 'Remove', icon: <Trash />, danger: true }] })}
    footer={<><span>6 cameras</span><span>1 needs an update</span></>} />
}

export function V2CamerasScreen() {
  return <HubAppFrame active="Cameras" rail={false} storageKey="hub-v2-story-rail">
    <HubPageHeader title="Cameras" description="6 cameras on 3 sites" actions={<HubButton variant="primary" icon={<Plus />}>Add camera</HubButton>} />
    <V2CamerasTable />
  </HubAppFrame>
}

interface CaseRow { id: string; name: string; status: 'open' | 'review' | 'closed'; camera: string; updated: string; owner: string }
const CASE_ROWS: CaseRow[] = [
  { id: '1', name: 'Break-in at the loading dock', status: 'open', camera: 'Loading dock', updated: '2026-12-17T12:59:00+01:00', owner: 'You' },
  { id: '2', name: 'Damaged barrier, front gate', status: 'review', camera: 'Front gate', updated: '2026-12-16T12:59:00+01:00', owner: 'You' },
  { id: '3', name: 'Visitor without badge', status: 'open', camera: 'Reception', updated: '2026-12-14T09:12:00+01:00', owner: 'Lea Martens' },
  { id: '4', name: 'Lost parcel, 12 December', status: 'closed', camera: 'Loading dock', updated: '2026-12-02T16:20:00+01:00', owner: 'You' },
]
const CASE_STATUS: Record<CaseRow['status'], ReactNode> = {
  open: <HubStatus tone="info">Open</HubStatus>, review: <HubStatus tone="idle">In review</HubStatus>, closed: <HubStatus tone="neutral">Closed</HubStatus>,
}

export function V2CasesScreen() {
  const [tab, setTab] = useState('Assigned to me')
  const rows = tab === 'All' ? CASE_ROWS : tab === 'Open' ? CASE_ROWS.filter((r) => r.status !== 'closed') : CASE_ROWS.filter((r) => r.owner === 'You' && r.status !== 'closed')
  return <HubAppFrame active="Cases" rail={false} storageKey="hub-v2-story-rail">
    <HubPageHeader title="Cases" actions={<HubButton variant="primary" icon={<Plus />}>New case</HubButton>} />
    <HubTable label="Cases" rows={rows}
      toolbar={<div className="v2-seg" role="group" aria-label="Show">{['Assigned to me', 'Open', 'All'].map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}</div>}
      columns={[
        { key: 'name', label: 'Case', main: true },
        { key: 'status', label: 'Status', render: (r) => CASE_STATUS[r.status] },
        { key: 'camera', label: 'Camera' },
        { key: 'owner', label: 'Assigned to' },
        { key: 'updated', label: 'Updated', render: (r) => <HubDateTime value={at(r.updated)} now={NOW} timeZone="Europe/Brussels" /> },
      ]}
      rowActions={() => ({ menu: [{ label: 'Export evidence', icon: <Download /> }, { label: 'Close case', icon: <CheckCircle /> }, { separator: true, label: '-' }, { label: 'Delete', icon: <Trash />, danger: true }] })}
      footer={<><span>{rows.length} cases</span><HubButton variant="ghost" size="sm">Show cases over time</HubButton></>} />
  </HubAppFrame>
}

export function V2CameraDetailScreen() {
  return <HubAppFrame active="Cameras" rail storageKey="hub-v2-story-rail">
    <HubPageHeader title="Loading dock" breadcrumb={[{ text: 'Cameras', href: '#cameras' }, { text: 'Northgate', href: '#northgate' }]}
      actions={<><HubStatus tone="online" /><HubButton variant="secondary" icon={<MediaVideoList />}>Recordings</HubButton><HubMenu label="More actions for Loading dock" items={[{ label: 'Edit', icon: <EditPencil /> }, { label: 'Restart Agent', icon: <Refresh /> }, { separator: true, label: '-' }, { label: 'Remove', icon: <Trash />, danger: true }]} /></>} />
    <div className="v2-two">
      <HubPlayer name="Loading dock" />
      <HubCard title="Details">
        <dl className="v2-stack" style={{ margin: 0, gap: 14 }}>
          {[['Site', 'Northgate'], ['Agent', 'v3.16.1, up to date'], ['Online for', '23 days'], ['Recording', 'Motion, 30 days kept'], ['Last event', <HubDateTime key="d" value={at('2026-12-17T22:31:00+01:00')} now={NOW} timeZone="Europe/Brussels" />]].map(([k, v]) =>
            <div key={String(k)} style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 12 }}><dt className="v2-caption" style={{ fontSize: 13 }}>{k}</dt><dd style={{ margin: 0 }}>{v}</dd></div>)}
        </dl>
      </HubCard>
    </div>
  </HubAppFrame>
}

export function V2SignInScreen() {
  return <div className="v2-signin">
    <div className="v2-signin-hero">
      <HubWordmark onDark />
      <div>
        <p className="v2-signin-claim">Every camera, one place.</p>
        <p>Watch live, search recordings and build cases across all your sites.</p>
      </div>
      <ul className="v2-signin-points">
        <li><ShieldCheck aria-hidden="true" />Encrypted from camera to cloud</li>
        <li><Clock aria-hidden="true" />Search a day of video in seconds</li>
      </ul>
    </div>
    <form className="v2-signin-form" onSubmit={(e) => e.preventDefault()}>
      <div className="v2-stack" style={{ gap: 4 }}><h1 className="v2-h2">Sign in to Hub</h1><p>Welcome back.</p></div>
      <div className="v2-field"><label htmlFor="v2-user">Email or username</label><input id="v2-user" autoComplete="username" defaultValue="sam@northgate.example" /></div>
      <div className="v2-field"><div className="v2-field-row"><label htmlFor="v2-pass">Password</label><a href="#forgot" className="v2-link" onClick={(e) => e.preventDefault()}>Forgot password?</a></div>
        <input id="v2-pass" type="password" autoComplete="current-password" defaultValue="password123" /></div>
      <HubButton variant="primary" size="lg" block type="submit">Sign in</HubButton>
      <div className="v2-divider">or</div>
      <div className="v2-stack" style={{ gap: 8 }}>
        <HubButton variant="secondary" size="lg" block icon={<Lock />}>Sign in with a passkey</HubButton>
        <HubButton variant="secondary" size="lg" block icon={<ShieldCheck />}>Sign in with your organisation (SSO)</HubButton>
      </div>
    </form>
  </div>
}

export function V2PhoneDashboard() {
  return <HubPhone title="Dashboard" active="Home" action={<HubButton variant="ghost" icon={<Search />} aria-label="Search Hub" />}
    menu={[{ label: 'Switch workspace', icon: <MapPin /> }, { label: 'Notifications', icon: <WarningTriangle /> }]}>
    <div className="v2-summary" role="status" style={{ padding: 14 }}>
      <span className="v2-summary-icon" aria-hidden="true"><WarningTriangle /></span>
      <div><b style={{ fontSize: 14, lineHeight: '20px' }}>One camera needs attention</b><span style={{ fontSize: 13 }}>Warehouse is offline</span></div>
    </div>
    <V2DemoKpis />
    <V2Attention />
  </HubPhone>
}

export function V2PhoneAnalytics() {
  return <HubPhone title="Analytics" active="More" action={<HubButton variant="primary" size="sm">Markers</HubButton>}
    menu={[{ label: 'Manage alerts', icon: <WarningTriangle /> }, { label: 'Download report', icon: <Download /> }]}>
    <div className="v2-seg" role="group" aria-label="Period" style={{ justifySelf: 'start' }}><button type="button" aria-pressed="false">Day</button><button type="button" aria-pressed="true">Week</button><button type="button" aria-pressed="false">Month</button></div>
    <div className="v2-kpis">
      <HubKpi label="People counted" value="1,284" change="+6%" period="vs last week" />
      <HubKpi label="Vehicles" value="312" change="-3%" period="vs last week" />
    </div>
    <HubCard title="Busiest hours"><HubInlineEmpty>Not enough data for this week yet.</HubInlineEmpty></HubCard>
  </HubPhone>
}

export function V2PhoneCameras() {
  return <HubPhone title="Cameras" active="Live" action={<HubButton variant="primary" size="sm" icon={<Plus />}>Add</HubButton>}>
    <div className="v2-list">
      {CAMERAS.map((c) => <div key={c.id} className="v2-list-item">
        <span className="v2-thumb" aria-hidden="true" />
        <span className="v2-attn-text"><b>{c.name}</b><span>{c.site || 'No site'}</span></span>
        <HubStatus tone={c.state} />
        <HubMenu label={`More actions for ${c.name}`} size="md" items={[{ label: 'Open live view', icon: <Play /> }, { label: 'Edit', icon: <EditPencil /> }, { separator: true, label: '-' }, { label: 'Remove', icon: <Trash />, danger: true }]} />
      </div>)}
    </div>
  </HubPhone>
}

export function V2NotFoundScreen() {
  return <HubAppFrame active="" rail={false} storageKey="hub-v2-story-rail">
    <HubCard>
      <HubEmptyState level={1} art={<IsoIllustration figure="lost-camera" />} title="This page does not exist"
        actions={<><HubButton variant="primary">Go to the dashboard</HubButton><HubButton variant="secondary" icon={<Search />}>Search Hub</HubButton></>}>
        The address <span className="v2-code">/counting</span> is not a page in Hub. It may have moved, or the link may be old.
      </HubEmptyState>
    </HubCard>
  </HubAppFrame>
}

export function V2RecentRecordingsEmpty() {
  return <HubAppFrame active="Recordings" rail={false} storageKey="hub-v2-story-rail">
    <HubPageHeader title="Recent recordings" />
    <HubCard>
      <HubEmptyState icon={<VideoCamera />} title="No recordings yet"
        actions={<><HubButton variant="primary" icon={<Plus />}>Add camera</HubButton><HubButton variant="ghost">How recording works</HubButton></>}>
        Recordings appear here as soon as a camera records motion. Your cameras have not recorded anything in the last 7 days.
      </HubEmptyState>
    </HubCard>
  </HubAppFrame>
}

export function V2AlertsScreen() {
  return <HubAppFrame active="Events" rail={false} storageKey="hub-v2-story-rail">
    <HubPageHeader title="Alerts" actions={<HubButton variant="primary" icon={<Plus />}>Add alert</HubButton>} />
    <HubCard>
      <HubEmptyState art={<IsoIllustration figure="hub" />} title="No alerts set up"
        actions={<HubButton variant="primary" icon={<Plus />}>Add alert</HubButton>}>
        An alert tells you when something happens on a camera: a person at night, a car in the loading bay. Choose where it goes, by email, app or webhook.
      </HubEmptyState>
    </HubCard>
  </HubAppFrame>
}

/** Add an Agent, as a guided task that ends with "Done" (E7). */
export function V2AddAgentDialog({ connected = false }: { connected?: boolean }) {
  return <HubDialog title="Add an Agent" description="Connect a camera to Hub in two steps."
    footer={<><HubButton variant="ghost">Cancel</HubButton><HubButton variant="primary" disabled={!connected}>Done</HubButton></>}>
    <ol className="v2-steps">
      <li className="v2-step is-done"><span className="v2-step-dot"><Check aria-hidden="true" /><span className="v2-sr-only">Done:</span></span>
        <div className="v2-step-body"><b>Name the camera</b>
          <div className="v2-row" style={{ gap: 12 }}>
            <label className="v2-field" style={{ flex: 1 }}><span>Name</span><input defaultValue="Loading dock" /></label>
            <label className="v2-field" style={{ flex: 1 }}><span>Site</span><select defaultValue="Northgate"><option>Northgate</option><option>Waterfront</option></select></label>
          </div></div></li>
      <li className={`v2-step ${connected ? 'is-done' : 'is-current'}`}><span className="v2-step-dot">{connected ? <Check aria-hidden="true" /> : '2'}</span>
        <div className="v2-step-body"><b>Run this on the machine next to the camera</b>
          <div className="v2-code-block"><code>docker run -d --name loading-dock uugai/agent:v3.16.1</code><HubButton variant="ghost" size="sm" icon={<Copy />} aria-label="Copy command" /></div>
          {connected
            ? <div className="v2-waiting" style={{ background: 'var(--v2-success-soft)', color: 'var(--v2-success)' }} role="status"><CheckCircle aria-hidden="true" width={16} height={16} />Connected. Loading dock is online.</div>
            : <div className="v2-waiting" role="status"><span className="v2-spin" aria-hidden="true" />Waiting for the Agent to connect…</div>}
        </div></li>
    </ol>
  </HubDialog>
}
