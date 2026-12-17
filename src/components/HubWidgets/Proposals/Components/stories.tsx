import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { Bell, EditPencil, Journal, List, MapPin, Plus, Refresh, Search, Trash, VideoCamera, ViewGrid } from 'iconoir-react'
import { Next, NextCompare as Compare, NextButton, NextCameraTile, NextCard, NextCommandPalette, NextEmpty, NextKpi, NextRowMenu, NextStatus } from '../next'
import type { NextStatusTone } from '../next'

const meta = {
  title: 'Proposals/Components',
  parameters: {
    docs: {
      description: {
        component: 'Proposals from the Hub design review of December 2026. Not in production. Each story puts today\'s element next to the proposed one and says what changed and why.',
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Buttons: Story = {
  render: () => <Next><Compare
    now={<div className="n-row">
      <button type="button" className="n-old-btn"><Plus />Add Agent</button>
      <button type="button" className="n-old-btn is-neutral"><Refresh />Refresh</button>
      <button type="button" className="n-old-btn is-success">Save changes</button>
    </div>}
    next={<div style={{ display: 'grid', gap: 16 }}>
      <div className="n-row">
        <NextButton variant="primary" icon={<Plus />}>Add Agent</NextButton>
        <NextButton icon={<Refresh />}>Refresh</NextButton>
        <NextButton variant="ghost">Cancel</NextButton>
        <NextButton variant="danger" icon={<Trash />}>Delete</NextButton>
      </div>
      <div className="n-row">
        <NextButton variant="primary" size="sm">Small</NextButton>
        <NextButton variant="primary">Medium</NextButton>
        <NextButton variant="primary" size="lg">Large</NextButton>
        <NextButton variant="primary" loading>Saving</NextButton>
        <NextButton variant="primary" disabled>Disabled</NextButton>
        <NextButton icon={<EditPencil />} aria-label="Edit site" />
      </div>
    </div>}
    notes={[
      'One primary action per view. Refresh is not a primary action, yet today the grey "neutral" button is drawn as heavily as the purple one, so pages such as Cases and Analytics open with two or three equally loud buttons.',
      'The 2px darker bottom edge and the label that drops 1px on hover date the interface. The proposal is flat, with a 1px press on click only.',
      'Icons in today\'s buttons are drawn at 50% opacity, which makes them look disabled. Here an icon has the colour of its label.',
      'The keyboard focus ring is a solid 2px ring with a gap, visible on every background. Today it is a 25% tint that disappears on the grey page.',
      'Three sizes: 28px for rows and toolbars, 36px by default, 44px for sign-in and touch.',
    ]}
  /></Next>,
}

const TONES: [NextStatusTone, string][] = [['online', 'Online'], ['idle', 'Idle'], ['offline', 'Offline'], ['alert', 'Motion'], ['info', 'Updating']]

export const Status: Story = {
  render: () => <Next><Compare
    now={<div className="n-row">
      {[['#5fab6c', 'hsl(131 31% 52% / 18%)', 'ONLINE'], ['#dfb111', 'hsl(47 86% 47% / 20%)', 'IDLE'], ['#6c6565', 'hsl(0 3% 41% / 18%)', 'OFFLINE']].map(([dot, bg, label]) => <span key={label} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, height: 24, padding: '0 12px 0 8px', borderRadius: 999, background: bg, font: '500 12px/1 Inter', color: '#272525' }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: dot }} />{label}
      </span>)}
      {['#5fab6c', '#c63633', '#dfb111', '#6c6565'].map((c) => <span key={c} style={{ display: 'grid', placeItems: 'center', width: 24, height: 24, borderRadius: '50%', background: `${c}33` }}><span style={{ width: 8, height: 8, borderRadius: '50%', background: c }} /></span>)}
    </div>}
    next={<div className="n-row">{TONES.map(([tone, label]) => <NextStatus key={tone} tone={tone}>{label}</NextStatus>)}</div>}
    notes={[
      'On Live view today a camera\'s state is a coloured dot with no text: green, red, amber or grey. About 1 in 12 men cannot tell the red dot from the green one.',
      'On that page the red dot does not mean a fault: it means motion was detected. Red for "something is moving" beside green for "online" reads as broken, and only a hover tooltip says otherwise. One vocabulary is needed across pages: Online, Idle (online, no picture), Offline, and Motion as its own labelled state.',
      'Each proposed state has its own icon shape and a text label, in sentence case, and its text passes 4.5:1 on its own background in both themes.',
    ]}
  /></Next>,
}

const TREND_DOWN = [6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 5]
const TREND_UP = [7.2, 8.1, 7.9, 9.4, 9.0, 10.2, 9.8, 10.1, 10.9, 10.4, 10.6, 10.8]

export const KpiTile: Story = {
  name: 'KPI tile',
  render: () => <Next><Compare
    now={<div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
      <div className="n-old-kpi"><div className="n-old-kpi-figure">5 <small>/ 6</small><span className="n-old-kpi-delta">-1</span></div><div className="n-old-kpi-label">Agents Online</div></div>
      <div className="n-old-kpi"><div className="n-old-kpi-figure">10.84 <small>GB</small></div><div className="n-old-kpi-label">Average Upload</div></div>
    </div>}
    next={<div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16 }}>
      <NextKpi label="Agents online" icon={<VideoCamera />} value="5" unit="of 6" delta="-1" deltaTone="bad" deltaLabel="since yesterday" trend={TREND_DOWN} onClick={() => undefined} />
      <NextKpi label="Uploaded per day" value="10.84" unit="GB" delta="+4%" deltaLabel="vs last week" trend={TREND_UP} />
      <NextKpi label="Open cases" icon={<Journal />} value="4" />
      <NextKpi label="Sites online" value="" loading />
    </div>}
    notes={[
      'Today the label sits under the figure in a grey footer, so the eye meets "5 / 6" before it knows what is counted. Label first, then the figure.',
      'The red "-1" has no reference: minus one since when? The proposal names the period and draws the trend.',
      'The figure is set in 300-weight grey, the lightest text on the page for its most important numbers. Proposed: Outfit 600 in the text colour, with tabular figures.',
      'A tile that leads somewhere is a button with a hover and a focus state; one that does not is plain. Today all four look the same.',
      'Loading keeps the tile\'s size and shows a skeleton in place of the figure, so the page does not jump.',
    ]}
  /></Next>,
}

export const CameraTile: Story = {
  name: 'Camera tile',
  render: () => <Next><div className="n-doc">
    <div className="n-cams">
      <NextCameraTile name="Loading dock" site="Bijlokehof" scene={1} time="21:37:48" />
      <NextCameraTile name="Entrance" site="Bijlokehof" scene={2} time="21:37:48" />
      <NextCameraTile name="Car park" site="Waterfront" state="loading" />
      <NextCameraTile name="Back door" site="Waterfront" state="idle" />
      <NextCameraTile name="Warehouse" site="Waterfront" state="offline" />
    </div>
    <ul className="n-doc-note" style={{ margin: 0, paddingLeft: 18 }}>
      <li>Today a live tile spends a 60px white header on the camera name and a status dot. Here the picture is the whole tile and the name sits on it, as on any video product; a wall of twelve cameras gains a full row of picture.</li>
      <li>While connecting, today shows a spinner and the text "Gathering ICE", a WebRTC term. Proposed: a quiet skeleton, no jargon.</li>
      <li>Idle and offline tiles say what is known and offer one next step. Play back and full screen appear on hover and on keyboard focus.</li>
      <li>The scenes here are gradients standing in for video.</li>
    </ul>
  </div></Next>,
}

const AGENTS: [string, NextStatusTone, string, string, string, string][] = [
  ['Loading dock', 'online', 'Online', 'Bijlokehof', '7 days', 'v3.16.1'],
  ['Entrance', 'online', 'Online', 'Bijlokehof', '23 hours', 'v3.16.1'],
  ['Back door', 'idle', 'Idle', 'Waterfront', '23 hours', 'v3.16.1'],
  ['Warehouse', 'offline', 'Offline', 'Waterfront', 'Last seen 2 hours ago', 'v3.14.9'],
]

export const DataTable: Story = {
  name: 'Data table',
  render: function TableStory() {
    const [compact, setCompact] = useState(false)
    return <Next><div className="n-doc">
      <div className="n-toolbar">
        <label className="n-search"><Search /><input placeholder="Search Agents" aria-label="Search Agents" /></label>
        <button type="button" className="n-chip is-on"><MapPin />Site: all</button>
        <button type="button" className="n-chip">Status</button>
        <div className="n-seg" role="group" aria-label="Row height" style={{ marginLeft: 'auto' }}>
          <button type="button" aria-pressed={!compact} onClick={() => setCompact(false)}>Comfortable</button>
          <button type="button" aria-pressed={compact} onClick={() => setCompact(true)}>Compact</button>
        </div>
        <div className="n-seg" role="group" aria-label="View">
          <button type="button" aria-pressed="true" aria-label="List"><List /></button>
          <button type="button" aria-pressed="false" aria-label="Grid"><ViewGrid /></button>
        </div>
      </div>
      <NextCard flush><div className="n-table-wrap"><table className={`n-table${compact ? ' is-compact' : ''}`}>
        <thead><tr><th>Agent</th><th>Status</th><th>Site</th><th>Uptime</th><th>Version</th><th><span className="hub-sr-only">Actions</span></th></tr></thead>
        <tbody>{AGENTS.map(([name, tone, label, site, uptime, version]) => <tr key={name}>
          <td className="is-main">{name}</td>
          <td><NextStatus tone={tone}>{label}</NextStatus></td>
          <td>{site}</td><td className="n-num">{uptime}</td><td><span className="n-mono">{version}</span></td>
          <td className="is-actions"><span className="n-row-actions">
            <NextButton variant="ghost" size="sm" icon={<EditPencil />} aria-label={`Edit ${name}`} />
            <NextRowMenu label={`More actions for ${name}`} />
          </span></td>
        </tr>)}</tbody>
      </table></div></NextCard>
      <ul className="n-doc-note" style={{ margin: 0, paddingLeft: 18 }}>
        <li>Today every row is its own floating card, 60px tall with 12px between: six Agents fill the screen. One bordered table with 52px rows (40px compact) shows twice as many and scans as a table.</li>
        <li>The Agents list today shows the version twice (Version and Release), an empty circle for an unnamed site and "N/A" in capitals. Proposed: one version, the site by name, a dash for none.</li>
        <li>Row actions appear on hover and on keyboard focus, and delete moves into the menu instead of sitting red on the row.</li>
        <li>Filters are one toolbar of 36px controls, in place of the full-width white bar of 60px cells.</li>
      </ul>
    </div></Next>
  },
}

export const EmptyState: Story = {
  name: 'Empty state',
  render: () => <Next><div className="n-doc">
    <NextCard flush><NextEmpty icon={<Bell />} title="No alerts yet" actions={<><NextButton variant="primary" icon={<Plus />}>Create an alert</NextButton><NextButton variant="ghost">How alerts work</NextButton></>}>
      Alerts tell you when something happens on a camera, such as a person at the loading dock after hours.
    </NextEmpty></NextCard>
    <ul className="n-doc-note" style={{ margin: 0, paddingLeft: 18 }}>
      <li>Keep the isometric illustrations for first-run pages; this compact form is for empty sections inside a page, where today a dashed box repeats "No alerts found" twice on Alerts and three times on Analytics.</li>
      <li>One sentence on what the thing is for, one primary action, one way to learn more.</li>
    </ul>
  </div></Next>,
}

export const CommandPalette: Story = {
  name: 'Command palette',
  render: () => <Next><div className="n-doc">
    <NextCommandPalette />
    <p className="n-doc-note">Hub has more than 25 pages in the sidebar and no global search: finding one camera means opening Agents and filtering. A palette on ⌘K or Ctrl K that searches cameras, sites, cases and pages is the single change most likely to be felt by daily users.</p>
  </div></Next>,
}
