import type { Meta, StoryObj } from '@storybook/react-vite'
import { Download, EditPencil, Journal, Plus, Refresh, Trash, VideoCamera, CheckCircle, Bell, ChatLines, Code, Flash, Group, Mail, MessageText, SendDiagonal, SoundHigh, Telegram } from 'iconoir-react'
import { HubButton as HubButtonV1, HubCheckbox as HubCheckboxV1, HubToggle } from '../../controls'
import { HubBadge, HubPlaceholder, HubStatus as HubStatusV1 } from '../../feedback'
import { HubKpi as HubKpiV1, HubModal } from '../../surfaces'
import { HubTable as HubTableV1 } from '../../data'
import { HubBreadcrumb } from '../../navigation'
import { V2SwitcherCompare } from '../demos'
import { V2Compare, V2Doc, V2Section } from '../docs'
import {
  HubButton, HubConfirm, HubCameraTile, HubCard, HubCheckbox, HubCheckboxGroup, HubChoiceTiles, HubCommandPalette, HubDateTime, HubDialog, HubEmptyState,
  HubFilterToolbar, HubInlineEmpty, HubKpi, HubMenu, HubPageHeader, HubPlayer, HubStatus, HubSwitch, HubTable, HubV2, HubWorkspaceSwitcher,
} from '../widgets'
import { V2AddAgentDialog, V2CamerasTable } from '../screens'
import IsoIllustration from '../../../IsoIllustration'

const meta = {
  title: 'V2/Components',
  parameters: { layout: 'padded' },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Buttons: Story = {
  render: () => <V2Doc title="Button" findings={['E1', 'H1', 'I1']}
    intro="Four variants instead of nine. One primary per view; page tools such as Refresh become ghost icon buttons. Flat, with a press state instead of the darker bottom edge and the label that drops on hover.">
    <V2Compare
      v1={<div className="v2-stack">
        <div className="hub-row" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><HubButtonV1 variant="primary">Markers</HubButtonV1><HubButtonV1 variant="neutral">Manage alerts</HubButtonV1><HubButtonV1 variant="neutral" icon={<Refresh />}>Refresh</HubButtonV1></div>
        <div className="hub-row" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><HubButtonV1 variant="success">Save</HubButtonV1><HubButtonV1 variant="alert">Delete</HubButtonV1><HubButtonV1 variant="outlined">Cancel</HubButtonV1><HubButtonV1 variant="outlined" icon={<EditPencil />} /></div>
      </div>}
      v2={<div className="v2-stack">
        <div className="v2-row" style={{ gap: 8 }}><HubButton variant="primary">Add marker</HubButton><HubButton>Manage alerts</HubButton><HubButton variant="ghost" icon={<Refresh />} aria-label="Refresh" /></div>
        <div className="v2-row" style={{ gap: 8 }}><HubButton variant="primary">Save</HubButton><HubButton variant="danger" icon={<Trash />}>Delete</HubButton><HubButton variant="ghost">Cancel</HubButton><HubButton variant="ghost" icon={<EditPencil />} aria-label="Edit Loading dock" /></div>
      </div>}
      changes={[
        'Analytics header: one primary ("Add marker"), one secondary, Refresh as a ghost icon button. Today all three are filled.',
        'primary, submit and success become primary; neutral and outlined become secondary; borderless and transparent become ghost; alert becomes danger, outlined in red until hovered.',
        'An icon-only button must have an aria-label: the type rejects one without it, and the label is also its tooltip.',
      ]} />
    <V2Section title="Sizes and states">
      <div className="v2-row"><HubButton variant="primary" size="sm">Small</HubButton><HubButton variant="primary">Medium</HubButton><HubButton variant="primary" size="lg">Large</HubButton><HubButton variant="primary" loading>Saving</HubButton><HubButton variant="primary" disabled>Disabled</HubButton></div>
    </V2Section>
    <V2Section title="On a touch screen" note="Under 769px, or inside a touch frame, controls grow to 44px. Small buttons grow too, so row actions stay easy to hit.">
      <HubV2 touch><div className="v2-row"><HubButton variant="primary">Save</HubButton><HubButton>Cancel</HubButton><HubButton variant="ghost" size="sm" icon={<EditPencil />} aria-label="Edit Loading dock" /><HubMenu label="More actions for Loading dock" items={[{ label: 'Edit' }]} /></div></HubV2>
    </V2Section>
  </V2Doc>,
}

export const Status: Story = {
  render: () => <V2Doc title="Status" findings={['E3', 'J1']}
    intro="State as an icon and a word, never colour alone, with one vocabulary on every page. Motion has its own state and colour, so red only ever means a problem.">
    <V2Compare
      v1={<div className="v2-stack"><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><HubBadge title="ONLINE" tone="success" /><HubBadge title="OFFLINE" tone="alert" /><HubBadge title="IDLE" tone="neutral" /></div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}><HubStatusV1 tone="success">Loading dock</HubStatusV1><HubStatusV1 tone="alert">Front gate</HubStatusV1></div>
        <span className="v2-caption">On Live view the second dot is red for motion.</span></div>}
      v2={<div className="v2-stack"><div className="v2-row" style={{ gap: 8 }}><HubStatus tone="online" /><HubStatus tone="offline" /><HubStatus tone="idle" /><HubStatus tone="motion" /></div>
        <div className="v2-row" style={{ gap: 8 }}><HubStatus tone="alert">Needs attention</HubStatus><HubStatus tone="info">Open</HubStatus><HubStatus tone="neutral">Closed</HubStatus></div></div>}
      changes={['Online, No picture, Offline and Motion, in sentence case, on Live view, Cameras and the dashboard alike.', 'Each state has its own icon, so it reads without colour.', 'Motion is blue: red is kept for faults.']} />
  </V2Doc>,
}

export const KpiTile: Story = {
  name: 'KPI tile',
  render: () => <V2Doc title="KPI tile" findings={['E2']}
    intro="Label first, the figure at display weight in the text colour, and the change with its direction, its period and a trend.">
    <V2Compare
      v1={<div style={{ maxWidth: 280 }}><HubKpiV1 value={5} total={6} footer="Agents online" regress={1} /></div>}
      v2={<div style={{ maxWidth: 300 }}><HubKpi label="Cameras online" icon={<VideoCamera />} value="5" unit="of 6" change="-1" changeTone="bad" period="since yesterday" trend={[6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 5, 5]} onClick={() => undefined} /></div>}
      changes={['"-1" becomes "1 since yesterday" with a down arrow, read out as "Down 1 since yesterday".', 'A tile that opens a page is a button with hover and focus states; one that does not is not clickable.', 'Whether a change is good news is set per tile: one camera fewer online is bad, one case fewer open is good.']} />
    <V2Section title="Loading">
      <div className="v2-kpis"><HubKpi label="Cameras online" value="5" loading /><HubKpi label="Open cases" value="4" loading /></div>
    </V2Section>
  </V2Doc>,
}

export const Table: Story = {
  render: () => <V2Doc title="Table" findings={['C3', 'F4', 'I1']}
    intro="One bordered table instead of a card per row. Columns line up, rows are 52px with a 40px compact density, actions appear on hover and focus, and delete sits inside the row menu.">
    <V2Compare v1Label="v1 · today (Components › Data)"
      v1={<HubTableV1 label="Agents" columns={[{ key: 'name', label: 'Name', emphasis: true }, { key: 'version', label: 'Version' }, { key: 'release', label: 'Release' }, { key: 'site', label: 'Site' }]}
        rows={[{ id: '1', name: 'Loading dock', version: 'v3.16.1', release: 'v3.16.1', site: 'N/A' }, { id: '2', name: 'Warehouse', version: 'v3.16.1', release: 'v3.16.1', site: 'N/A' }]} />}
      v2={<span className="v2-caption">See the table below, at full width.</span>}
      changes={['Version and Release are one "Agent" column that flags only outdated Agents.', 'No site shows a dash, read as "None", instead of N/A in capitals.', 'Offline cameras show when they were last seen.', 'Every row action names its row: "Open live view of Loading dock", "More actions for Loading dock".']} />
    <V2CamerasTable />
    <V2Section title="Compact"><V2CamerasTable compact /></V2Section>
    <V2Section title="Row menu open">
      <div style={{ paddingBottom: 140 }}><HubMenu label="More actions for Loading dock" defaultOpen items={[{ label: 'Edit', icon: <EditPencil /> }, { label: 'Restart Agent', icon: <Refresh /> }, { separator: true, label: '-' }, { label: 'Remove', icon: <Trash />, danger: true }]} align="left" /></div>
    </V2Section>
    <V2Section title="Delete asks first" note="Delete in a row menu opens this, naming the row. Cancel has focus, Escape closes, and focus goes back to the row's menu.">
      <HubConfirm action="Delete" name="Warehouse" />
    </V2Section>
  </V2Doc>,
}

const FILTERS = [
  { key: 'date', label: 'Date', value: 'Today', options: ['Today', 'Yesterday', 'Last 7 days'], pinned: true },
  { key: 'site', label: 'Site', options: ['Northgate', 'Waterfront', 'Depot'], pinned: true },
  { key: 'camera', label: 'Camera', options: ['Loading dock', 'Front gate'], pinned: true },
  { key: 'object', label: 'Object', value: 'Person', options: ['Person', 'Car', 'Truck'] },
  { key: 'colour', label: 'Colour', value: 'White', options: ['White', 'Black', 'Red'] },
  { key: 'event', label: 'Event', options: ['Motion', 'Line crossing'] },
  { key: 'marker', label: 'Marker', options: ['Delivery', 'Visitor'] },
  { key: 'tag', label: 'Tag', options: ['Reviewed', 'Evidence'] },
  { key: 'duration', label: 'Duration', options: ['Under 1 minute', 'Over 5 minutes'] },
  { key: 'group', label: 'Group', options: ['Entrances', 'Perimeter'] },
]

export const FilterToolbar: Story = {
  name: 'Filter toolbar',
  render: () => <V2Doc title="Filter toolbar" findings={['E4']}
    intro="Today Recordings opens with ten filters in two rows of 60px cells, 122px in all. V2 keeps date, site and camera in one 36px toolbar; the other seven open from More filters, and filters that are set show as chips that can be removed one by one.">
    <V2Section title="Closed"><HubFilterToolbar filters={FILTERS} search="Search in recordings" end={<HubButton variant="ghost" icon={<Refresh />} aria-label="Refresh recordings" />} /></V2Section>
    <V2Section title="More filters open"><HubFilterToolbar filters={FILTERS} defaultExpanded /></V2Section>
  </V2Doc>,
}

export const EmptyState: Story = {
  name: 'Empty state',
  render: () => <V2Doc title="Empty state" findings={['E6', 'D4']}
    intro="One empty state per page for a first run, with what goes here and one way to start. Inside a page that has data, an empty section is one quiet line.">
    <V2Compare
      v1={<div className="v2-stack"><HubPlaceholder title="No alerts found" description="" /><HubPlaceholder title="No alerts found" description="" /></div>}
      v2={<HubCard><HubEmptyState art={<IsoIllustration figure="hub" />} title="No alerts set up" actions={<HubButton variant="primary" icon={<Plus />}>Add alert</HubButton>}>An alert tells you when something happens on a camera. Choose where it goes, by email, app or webhook.</HubEmptyState></HubCard>}
      changes={['Alerts today shows the same dashed box twice; V2 shows one empty state with an action.', 'No dashed outlines: they read as drop zones.']} />
    <V2Section title="An empty section inside a page"><HubCard title="Busiest hours"><HubInlineEmpty>Not enough data for this week yet.</HubInlineEmpty></HubCard></V2Section>
  </V2Doc>,
}

export const Dialog: Story = {
  render: () => <V2Doc title="Dialog: Add an Agent" findings={['E7', 'J2']}
    intro="Today the dialog is titled “Add an Agent (agent)” and ends with “Cancel & Close”. V2 makes it a short guided task that confirms when the Agent connects and ends with Done.">
    <V2Compare
      v1={<HubModal open inline title="Add an Agent (agent)" onClose={() => undefined} actions={<HubButtonV1 variant="outlined">Cancel &amp; Close</HubButtonV1>}>
        <p style={{ margin: 0 }}>Copy the command and run it on the machine next to the camera.</p></HubModal>}
      v2={<V2AddAgentDialog />}
      changes={['Plain title, numbered steps, a copy button that names what it copies.', 'Done is enabled once the Agent has connected, so closing never looks like losing work.', 'Labels are in sentence case and pass contrast.']} />
    <V2Section title="After the Agent connects"><V2AddAgentDialog connected /></V2Section>
  </V2Doc>,
}

export const CameraTile: Story = {
  name: 'Camera tile',
  render: () => <V2Doc title="Camera tile" findings={['F2', 'E3', 'J2']}
    intro="The picture is the tile. Name, site and state sit on the image; actions appear on hover or focus. While connecting the tile says so in plain words; offline and idle tiles offer one quiet action.">
    <div className="v2-cams">
      <HubCameraTile name="Loading dock" site="Northgate" time="22:38:18" hover />
      <HubCameraTile name="Front gate" site="Northgate" state="motion" scene={2} time="22:38:18" />
      <HubCameraTile name="Car park" site="Depot" state="connecting" />
      <HubCameraTile name="Back door" site="Waterfront" state="idle" />
      <HubCameraTile name="Warehouse" site="Waterfront" state="offline" />
    </div>
  </V2Doc>,
}

export const Player: Story = {
  render: () => <V2Doc title="Player" findings={['F6']}
    intro="The live player on a camera's page. Today its controls are about 9px in a translucent bar. V2 uses 32px controls with 13px labels, grouped as mode, quality and record.">
    <div style={{ maxWidth: 760 }}><HubPlayer name="Loading dock" /></div>
  </V2Doc>,
}

export const PageHeader: Story = {
  name: 'Page header',
  render: () => <V2Doc title="Page header" findings={['C4', 'F6', 'I3', 'A3']}
    intro="The page's one h1, the breadcrumb above it, actions at the end. No subtitle that repeats the title. The same component sets the browser tab title, so every page has its own.">
    <V2Compare
      v1={<HubBreadcrumb title="Agents" items={[{ text: 'All agents', href: '#' }, { text: 'org-test' }]} />}
      v2={<HubPageHeader title="Loading dock" breadcrumb={[{ text: 'Cameras', href: '#' }, { text: 'Northgate', href: '#' }]} actions={<HubStatus tone="online" />} />}
      changes={['The camera is the title; where it sits is the breadcrumb.', 'One h1 per page; card titles are h2.', 'The band is about 72px instead of 144px.']} />
    <V2Section title="Browser tab titles" note="Today all 26 pages are titled “Hub | Scale for everyone, anywhere”.">
      <div className="v2-row" style={{ gap: 4, alignItems: 'flex-end' }}>
        <span className="v2-browser-tab"><i />Loading dock · Cameras · Hub</span>
        <span className="v2-browser-tab is-muted"><i />Recordings · Hub</span>
        <span className="v2-browser-tab is-muted"><i />Break-in at the loading dock · Cases · Hub</span>
      </div>
    </V2Section>
  </V2Doc>,
}

export const Switchers: Story = {
  render: () => <V2Doc title="Workspace and language switchers" findings={['E5']}
    intro="Today the organisation and project names and the language label compute to Arial. In V2 every control inherits the interface font.">
    <V2SwitcherCompare />
    <V2Section title="Workspace switcher open">
      <div style={{ maxWidth: 520 }}><HubWorkspaceSwitcher open organisation="Northgate" project="Default project" organisations={['Northgate', 'Waterfront Logistics', 'Depot Services']} projects={['Default project', 'Depot', 'Pilot']} /></div>
    </V2Section>
  </V2Doc>,
}

export const CommandPalette: Story = {
  name: 'Command palette',
  render: () => <V2Doc title="Command palette" findings={['D1']}
    intro="Global search on ⌘K or Ctrl K, and from the search field in the top bar. It finds cameras, sites, cases and pages, grouped by kind, and works with the arrow keys, Enter and Escape. Type to filter.">
    <HubCommandPalette defaultQuery="load" items={[
      { label: 'Loading dock', kind: 'Camera', hint: 'Northgate · online' },
      { label: 'Back door', kind: 'Camera', hint: 'Waterfront · no picture' },
      { label: 'Northgate', kind: 'Site', hint: '6 cameras' },
      { label: 'Break-in at the loading dock', kind: 'Case', hint: 'Open · assigned to you' },
      { label: 'Recordings', kind: 'Page', hint: 'Monitor' },
      { label: 'Settings › Members', kind: 'Page', hint: 'Manage' },
      { label: 'Download recordings', kind: 'Page', hint: 'Recordings' },
    ]} />
  </V2Doc>,
}

export const DateAndTime: Story = {
  name: 'Date and time',
  render: () => <V2Doc title="Date and time" findings={['J3']}
    intro="Every date goes through one component and one formatter. Hover for the full date and time zone.">
    <div className="v2-row" style={{ gap: 24 }}>
      {['2026-12-17T22:38:18+01:00', '2026-12-16T12:59:38+01:00', '2026-12-14T09:12:00+01:00', '2026-11-30T16:20:00+01:00'].map((d) =>
        <HubDateTime key={d} value={new Date(d)} now={new Date('2026-12-17T22:40:00+01:00')} timeZone="Europe/Brussels" />)}
    </div>
  </V2Doc>,
}

export const Menus: Story = {
  render: () => <V2Doc title="Overflow menu" findings={['C3', 'H2']}
    intro="Secondary and destructive actions live in one menu: on table rows, on a camera's page and in the phone header.">
    <div style={{ paddingBottom: 180 }}><HubMenu label="More actions" defaultOpen align="left" items={[{ label: 'Download', icon: <Download /> }, { label: 'Add to case', icon: <Journal /> }, { label: 'Notify me', icon: <Bell /> }, { label: 'Mark reviewed', icon: <CheckCircle /> }, { separator: true, label: '-' }, { label: 'Delete', icon: <Trash />, danger: true }]} /></div>
  </V2Doc>,
}

// ---------------------------------------------------------------- switch, checkbox list, choice tiles (design#76)

const save = (fail = false) => () => new Promise((resolve, reject) => setTimeout(fail ? reject : resolve, 1200))

type ChannelRow = { id: string; name: string; type: string; status: 'online' | 'neutral' | 'alert'; statusText: string; on: boolean; usedBy: string }
const CHANNEL_ROWS: ChannelRow[] = [
  { id: 'c1', name: 'Security desk', type: 'Email', status: 'online', statusText: 'Delivering', on: true, usedBy: '4 alerts' },
  { id: 'c2', name: 'Facility manager', type: 'Email', status: 'online', statusText: 'Delivering', on: true, usedBy: '1 alert' },
  { id: 'c3', name: '#ops-night', type: 'Slack', status: 'neutral', statusText: 'Off', on: false, usedBy: '2 alerts' },
  { id: 'c4', name: 'VMS integration', type: 'Webhook', status: 'alert', statusText: 'Failed 10 min ago', on: true, usedBy: '3 alerts' },
]

export const Switch: Story = {
  render: () => <V2Doc title="Switch" findings={['E3', 'H1', 'I4']}
    intro="Turns one thing on or off, with immediate effect. Its name says what it switches, not the action, because a screen reader reads out on or off with it. While a change saves the switch says so; if saving fails it goes back and says why. For a choice that waits for a Save button, use a checkbox.">
    <V2Compare
      v1={<HubToggle label="Email" description="Send notifications by email" defaultChecked />}
      v2={<HubSwitch label="Email digest" description="One email a day with every alert from this project." defaultChecked />}
      changes={[
        'The same native switch underneath; the track, focus ring and type now come from V2 tokens.',
        'Off is a grey thumb on a light track and on is a white thumb on the accent, so the state reads from the thumb position as well as colour.',
        'Saving, failure and a visible On or Off word are part of the widget, so pages stop inventing their own.',
      ]} />
    <V2Section title="States">
      <div className="v2-stack" style={{ gap: 4 }}>
        <HubSwitch label="Off" />
        <HubSwitch label="On" defaultChecked />
        <HubSwitch label="Saving" defaultChecked pending />
        <HubSwitch label="Off, cannot be changed" disabled description="Only owners can turn this on." />
        <HubSwitch label="On, cannot be changed" defaultChecked disabled />
      </div>
    </V2Section>
    <V2Section title="Saving, and when saving fails" note="Try both. The first saves after a moment. The second fails: it goes back to on and says so. The switch keeps focus throughout and ignores clicks while it saves.">
      <div className="v2-stack" style={{ gap: 4 }}>
        <HubSwitch label="Security desk" defaultChecked showState onChange={save()} />
        <HubSwitch label="VMS integration" defaultChecked showState onChange={save(true)} />
      </div>
    </V2Section>
    <V2Section title="In a table row" note="The row already names the channel and the Status column says whether it delivers, so the switch hides its name for screen readers only and shows no word.">
      <HubTable<ChannelRow> label="Channels" rows={CHANNEL_ROWS}
        columns={[
          { key: 'name', label: 'Name', main: true },
          { key: 'type', label: 'Type' },
          { key: 'status', label: 'Status', render: (r) => <HubStatus tone={r.status}>{r.statusText}</HubStatus> },
          { key: 'usedBy', label: 'Used by' },
          { key: 'on', label: 'On', render: (r) => <HubSwitch label={r.name} hideLabel defaultChecked={r.on} onChange={save()} /> },
        ]}
        rowActions={() => ({ primary: { label: 'Send a test to', icon: <SendDiagonal /> }, menu: [{ label: 'Edit', icon: <EditPencil /> }, { separator: true, label: '-' }, { label: 'Delete', icon: <Trash />, danger: true }] })} />
    </V2Section>
    <V2Section title="On a touch screen" note="The hit area grows to 44px; the drawn switch keeps its size.">
      <HubV2 touch><div className="v2-stack" style={{ gap: 4 }}><HubSwitch label="Security desk" defaultChecked showState /><HubSwitch label="#ops-night" showState /></div></HubV2>
    </V2Section>
  </V2Doc>,
}

const SEND_TO = [
  { value: 'c1', label: 'Security desk', description: 'security@northgate.example', icon: <Mail />, group: 'Email' },
  { value: 'c2', label: 'Facility manager', description: 'facilities@northgate.example', icon: <Mail />, group: 'Email' },
  { value: 'c3', label: '#ops-night', description: 'Turned off on the Channels page', icon: <ChatLines />, group: 'Slack', disabled: true },
  { value: 'c5', label: '#security', icon: <ChatLines />, group: 'Slack' },
  { value: 'c4', label: 'VMS integration', icon: <Code />, group: 'Webhook' },
]

export const CheckboxList: Story = {
  name: 'Checkbox list',
  render: () => <V2Doc title="Checkbox and checkbox list" findings={['H1', 'I2', 'I4']}
    intro="Picks several items from a list, such as the channels an alert sends to. The whole row is the target. A list has a legend, optional headings per group, an optional Select all row that shows when only some are ticked, and one action after the list.">
    <V2Compare
      v1={<div className="v2-stack" style={{ gap: 8 }}><HubCheckboxV1 defaultChecked>Security desk</HubCheckboxV1><HubCheckboxV1>Facility manager</HubCheckboxV1></div>}
      v2={<div className="v2-stack" style={{ gap: 0 }}><HubCheckbox label="Security desk" description="security@northgate.example" icon={<Mail />} defaultChecked /><HubCheckbox label="Facility manager" description="facilities@northgate.example" icon={<Mail />} /></div>}
      changes={[
        'The box comes first and the label follows, with an optional icon and a second line, so a long list scans down one edge.',
        'The row grows to 44px on touch and highlights on hover; the box border has 3:1 contrast against the surface.',
        'A mixed state for "some of these", drawn as a dash.',
      ]} />
    <V2Section title="Send to, grouped by type">
      <div style={{ maxWidth: 480 }}><HubCard title="Send to">
        <HubCheckboxGroup legend="Channels this alert sends to" hideLegend options={SEND_TO} defaultValue={['c1', 'c4']} selectAll="Select all"
          action={<HubButton variant="ghost" size="sm" icon={<Plus />}>New channel</HubButton>} />
      </HubCard></div>
    </V2Section>
    <V2Section title="Nothing to pick yet" note="The legend stays, one quiet line says why the list is empty, and the action is still there.">
      <div style={{ maxWidth: 480 }}><HubCard title="Send to">
        <HubCheckboxGroup legend="Channels this alert sends to" hideLegend options={[]} empty="This project has no channels yet."
          action={<HubButton variant="secondary" size="sm" icon={<Plus />}>New channel</HubButton>} />
      </HubCard></div>
    </V2Section>
    <V2Section title="With an error">
      <div style={{ maxWidth: 480 }}>
        <HubCheckboxGroup legend="Send to" description="Pick at least one channel." error="This alert has nowhere to go. Pick a channel." options={SEND_TO.filter((o) => o.group === 'Email')} />
      </div>
    </V2Section>
    <V2Section title="On a touch screen">
      <HubV2 touch><div style={{ maxWidth: 480 }}><HubCheckboxGroup legend="Send to" options={SEND_TO.slice(0, 2)} defaultValue={['c1']} /></div></HubV2>
    </V2Section>
  </V2Doc>,
}

const CHANNEL_TYPES = [
  { value: 'email', label: 'Email', description: 'To one address or a shared inbox', icon: <Mail /> },
  { value: 'slack', label: 'Slack', description: 'Into a Slack channel', icon: <ChatLines /> },
  { value: 'webhook', label: 'Webhook', description: 'To your own system or VMS', icon: <Code /> },
  { value: 'sms', label: 'SMS', description: 'A text to one phone number', icon: <MessageText /> },
  { value: 'telegram', label: 'Telegram', description: 'Into a Telegram chat', icon: <Telegram /> },
  { value: 'pushover', label: 'Pushover', description: 'A push to the Pushover app', icon: <Bell /> },
  { value: 'pushbullet', label: 'Pushbullet', description: 'A push to the Pushbullet app', icon: <SendDiagonal /> },
  { value: 'ifttt', label: 'IFTTT', description: 'Starts an IFTTT applet', icon: <Flash /> },
  { value: 'alexa', label: 'Alexa', description: 'Spoken on an Echo device', icon: <SoundHigh /> },
  { value: 'members', label: 'Members or a team', icon: <Group />, disabled: true, disabledReason: 'Coming later' },
]

export const ChoiceTiles: Story = {
  name: 'Choice tiles',
  render: () => <V2Doc title="Choice tiles" findings={['H1', 'I2', 'I4']}
    intro="Picks one option from a small set where an icon helps, such as the type of a new channel. Radio buttons underneath: Tab reaches the group, the arrow keys move and pick, and disabled tiles are skipped. The picked tile shows a check mark, not only the accent. A tile that cannot be picked says why. There is no v1 widget; today's Channels page shows a card per provider instead.">
    <V2Section title="Pick a channel type, in a dialog">
      <HubDialog title="Add a channel" description="Pick how this channel delivers. You can add several of the same type."
        footer={<><HubButton variant="ghost">Cancel</HubButton><HubButton variant="primary">Next</HubButton></>}>
        <HubChoiceTiles label="Channel type" hideLabel options={CHANNEL_TYPES} defaultValue="email" minTileWidth={180} />
      </HubDialog>
    </V2Section>
    <V2Section title="Nothing picked yet" note="Tab lands on the first tile that can be picked; an arrow key picks.">
      <HubChoiceTiles label="Channel type" options={CHANNEL_TYPES.slice(0, 4)} />
    </V2Section>
    <V2Section title="In a narrow space" note="Below 420px of width the tiles stack, whatever the screen size, so they also fit a side panel or a phone.">
      <div style={{ maxWidth: 360 }}><HubChoiceTiles label="Channel type" options={CHANNEL_TYPES.slice(0, 3)} defaultValue="slack" /></div>
    </V2Section>
  </V2Doc>,
}
