import { useState } from 'react'
import type { ReactNode } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  ArrowLeft, Bell, CreditCard, Dashboard, Filter, LightBulb, Lock, Mail, MediaVideo, PlusCircle, Refresh, VideoCamera,
} from 'iconoir-react'
import { HubButton } from '../controls'
import { HubPlaceholder } from '../feedback'
import type { IsoFigure } from '../../IsoIllustration/figures'

// In Hub a placeholder fills the area it replaces. Stories that show it in a
// slot (a page, or a card in a row) stretch it the same way.
const FILL_CSS = '.placeholder-fill { display: flex; flex-direction: column; flex: 1; } .placeholder-fill > .hub-placeholder { flex: 1; }'

const FIGURES: IsoFigure[] = ['agent', 'cases', 'workflows', 'videowall', 'watchlist', 'no-access', 'lost-camera', 'subscribe']

const meta = {
  title: 'Components/Placeholder',
  component: HubPlaceholder,
  tags: ['autodocs'],
  args: {
    title: 'No cases found',
    description: 'To create your first case go to the media section, and select a media item. Create a new case and assign it to the relevant person.',
    error: false,
    illustration: 'cases',
  },
  argTypes: {
    illustration: { control: 'select', options: [undefined, ...FIGURES] },
    children: { control: false },
  },
  parameters: {
    docs: {
      description: {
        component: 'The empty and error state of every Hub list, page and block: an optional isometric illustration, a title, an optional description and optional actions (children). All parts sit in one flex column with a single 12px gap inside 24px padding, so the space above the content equals the space below it and the parts are evenly spaced whichever are present. The Angular Hub frontend renders the same element as `<Placeholder>` (shared/widgets/placeholder); see uug-ai/hub-frontend#1359 for the spacing fix. "In Hub" lists every placeholder the app shows, with its real copy.',
      },
    },
  },
  render: args => <HubPlaceholder {...args}>
    <HubButton icon={<MediaVideo />}>Go to Media</HubButton>
  </HubPlaceholder>,
} satisfies Meta<typeof HubPlaceholder>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

// Every combination of parts the app uses, side by side, so the spacing can be
// compared: the gap between parts and the padding stay the same in each.
export const Variants: Story = {
  render: () => <div className="hub-demo-grid">
    <HubPlaceholder title="No chart data" />
    <HubPlaceholder title="No markers found" description="Adjust the filters or search for another marker name." />
    <HubPlaceholder title="No alerts found" description="We didn't find any alerts. Go ahead and create your own custom alert!">
      <HubButton icon={<PlusCircle />}>Create an alert</HubButton>
    </HubPlaceholder>
    <HubPlaceholder illustration="watchlist" title="No alerts found" description="No alerts were found. Make sure to create an alert to generate notifications.">
      <HubButton icon={<Bell />}>Go to Alerts</HubButton>
    </HubPlaceholder>
    <HubPlaceholder illustration="no-access" title="You don't have access to audit events" description="Your role in this workspace opens this page but doesn't include reading audit events. Ask a workspace owner or admin if you need access." />
    <HubPlaceholder error title="Invalid day. Select a valid date." />
    <HubPlaceholder error title="No recipients" description="To add a recipient, submit an email address in the above input field." />
    <HubPlaceholder error title="Unable to load recordings" description="Check your connection and try again.">
      <HubButton variant="outlined" icon={<Refresh />}>Try again</HubButton>
    </HubPlaceholder>
  </div>,
}

// The reported case (hub-frontend#1359): the Cases list for a month without
// cases, at page width and filling the list area below the chart.
export const PageWidth: Story = {
  parameters: { layout: 'fullscreen' },
  render: () => <div style={{ padding: 24, minHeight: 640, display: 'flex', flexDirection: 'column' }}>
    <style>{FILL_CSS}</style>
    <div className="placeholder-fill">
      <HubPlaceholder illustration="cases" title="No cases found" description="To create your first case go to the media section, and select a media item. Create a new case and assign it to the relevant person.">
        <HubButton icon={<MediaVideo />}>Go to Media</HubButton>
      </HubPlaceholder>
    </div>
  </div>,
}

// Shades the 24px padding and outlines each part, so it is visible that the
// space above equals the space below and every gap is the same 12px.
function SpacingGuideDemo() {
  const [guide, setGuide] = useState(true)
  return <div className="hub-stack">
    <style>{`
      .placeholder-guide .hub-placeholder { box-shadow: inset 0 0 0 24px hsla(var(--hub-hsl), 0.10); }
      .placeholder-guide .hub-placeholder > * { outline: 1px dashed hsla(var(--hub-hsl), 0.7); }
    `}</style>
    <label><input type="checkbox" checked={guide} onChange={event => setGuide(event.target.checked)} /> Show padding and parts</label>
    <div className={`hub-demo-grid ${guide ? 'placeholder-guide' : ''}`}>
      <HubPlaceholder illustration="cases" title="No cases found" description="To create your first case go to the media section, and select a media item. Create a new case and assign it to the relevant person.">
        <HubButton icon={<MediaVideo />}>Go to Media</HubButton>
      </HubPlaceholder>
      <HubPlaceholder title="Setup your first site" description="Sites are a useful tool to organise your devices across multiple locations and assign different permissions for multiple user Accounts.">
        <HubButton icon={<PlusCircle />}>Add a site</HubButton>
      </HubPlaceholder>
      <HubPlaceholder title="No upload data found" description="This device has no recording uploads in the selected period." />
      <HubPlaceholder title="No Factory matches your search." />
    </div>
  </div>
}

export const SpacingGuide: Story = {
  render: () => <SpacingGuideDemo />,
}

// A phone-width column: long descriptions wrap and the spacing holds.
export const Mobile: Story = {
  render: () => <div className="hub-stack" style={{ width: 360, maxWidth: '100%' }}>
    <HubPlaceholder illustration="cases" title="No cases found" description="To create your first case go to the media section, and select a media item. Create a new case and assign it to the relevant person.">
      <HubButton icon={<MediaVideo />}>Go to Media</HubButton>
    </HubPlaceholder>
    <HubPlaceholder title="Multi-factor Auth not set up" description="Secure your account by enabling MFA. When enabled, you will need to use TOTP codes generated by your app in addition to your username and password. We recommend enabling MFA.">
      <HubButton icon={<Lock />}>Setup Multi-factor Auth</HubButton>
    </HubPlaceholder>
  </div>,
}

interface HubEmptyState {
  page: string
  title: string
  description?: string
  button?: string
  icon?: ReactNode
  illustration?: IsoFigure
  error?: boolean
}

// Every placeholder hub-frontend renders, with its English copy, grouped like
// the sidebar. Dynamic copy shows its usual value; repeats are listed once.
const HUB_EMPTY_STATES: { section: string; states: HubEmptyState[] }[] = [
  {
    section: 'Monitoring',
    states: [
      { page: 'Latest events', title: 'No latest events found', description: 'You currently have no Agents connected to your Kerberos Hub account. Create an Agent and connect it to Kerberos Hub.', button: 'Connect an Agent', icon: <VideoCamera /> },
      { page: 'Latest events, search', title: 'No devices found', description: "No matches were found for 'garage'." },
      { page: 'Live view', title: 'No livestreams found', description: 'You currently have no Agents connected to your Kerberos Hub account. Create an Agent and connect it to Kerberos Hub.', button: 'Connect an Agent', icon: <VideoCamera />, illustration: 'agent' },
      { page: 'Video wall, mine', title: 'Create a videowall', description: 'Provide access to external users and devices without exposing your entire account.', button: 'Add videowall', icon: <PlusCircle />, illustration: 'videowall' },
      { page: 'Video wall, assigned', title: 'No videowalls', description: 'You do not have any videowalls assigned to you.', illustration: 'videowall' },
      { page: 'Video wall, peers', title: 'No videowalls found', description: "We didn't find any videowalls from your peers." },
      { page: 'Recordings, grid', title: 'No recordings found.', description: 'Try another filter.', button: 'Review filters', icon: <Filter /> },
      { page: 'Recordings, media list', title: 'No recordings found.', description: 'No recordings found using this time window or filtering. If not already done, create a Agent and connect it to your Hub account.', button: 'Connect a Agent', icon: <VideoCamera /> },
      { page: 'Recordings, no devices assigned', title: 'No recordings found.', description: 'No recordings found using this time window or filtering. If this is not expected, reach out to your administrator.' },
      { page: 'Recordings, timeline', title: 'No timeline data', description: 'Try another filter.' },
      { page: 'Recordings, chart', title: 'Select day and device' },
      { page: 'Recordings, export', title: 'No recordings found to be added', description: 'No recordings found using this time window or filter' },
      { page: 'Day overview', title: 'Select at least one camera and a day to view recordings.' },
      { page: 'Day overview, error', title: 'Invalid day. Select a valid date.', error: true },
    ],
  },
  {
    section: 'Analysis',
    states: [
      { page: 'Analytics', title: 'No alerts found', description: 'Create an alert or enable existing ones to start receiving analytics.', button: 'Alerts', icon: <LightBulb /> },
      { page: 'Analytics, chart', title: 'No chart data' },
      { page: 'Markers', title: 'No markers found', description: 'Adjust the filters or search for another marker name.' },
      { page: 'Markers, no access', title: "You don't have access to markers", description: "Your role in this workspace opens this page but doesn't include reading markers. Ask a workspace owner or admin if you need access.", illustration: 'no-access' },
      { page: 'Watchlist', title: 'No alerts found', description: 'No alerts were found. Make sure to create an alert to generate notifications.', button: 'Go to Alerts', icon: <Bell />, illustration: 'watchlist' },
      { page: 'Cases', title: 'No cases found', description: 'To create your first case go to the media section, and select a media item. Create a new case and assign it to the relevant person.', button: 'Go to Media', icon: <MediaVideo />, illustration: 'cases' },
      { page: 'Case detail', title: 'Case not found', description: 'The case could not be found or is no longer available.', button: 'Back to cases', icon: <ArrowLeft /> },
      { page: 'Datasets', title: 'Set up your first Agent', description: 'To use Kerberos Hub, first you need to configure your Agent. We support a wide range of USB, IP and RPi devices', button: 'Add an Agent', icon: <PlusCircle /> },
      { page: 'Datasets, no devices', title: 'No devices are available', description: 'Contact your administrator to assign you one or more devices.' },
      { page: 'Datasets, no plan', title: 'Subscribe to a plan', description: 'Before you can connect Agents, you will need to subscribe to a plan, to receive your Kerberos Hub credentials.', button: 'Subscribe', icon: <CreditCard /> },
    ],
  },
  {
    section: 'Integrations',
    states: [
      { page: 'Alerts', title: 'No alerts found', description: "We didn't find any alerts. Go ahead and create your own custom alert!", button: 'Create an alert', icon: <PlusCircle /> },
      { page: 'Alerts, peers', title: 'No alerts found', description: "We didn't find any alerts from your peers." },
      { page: 'Alert, devices', title: 'No devices selected', description: 'Select one or more devices from the list.' },
      { page: 'Alert, channels', title: 'No channels selected', description: 'Select one or more channels from the list.' },
      { page: 'Alert, audit log', title: 'No audit events found', description: 'Events will appear here as activity is recorded.' },
      { page: 'Workflows', title: 'No workflows found', description: "We didn't find any workflows. Go ahead and create your own!", button: 'Create a workflow', icon: <PlusCircle />, illustration: 'workflows' },
      { page: 'Workflow runs', title: 'No workflow runs found', description: 'Try changing the selected filters.' },
      { page: 'Workflow detail', title: 'Workflow not found', description: 'It may have been deleted, or you no longer have access to it.', button: 'Back to workflows', icon: <ArrowLeft /> },
    ],
  },
  {
    section: 'Management',
    states: [
      { page: 'Agents', title: 'Set up your first Agent', description: 'To use Hub, you first need to configure one or more Agents. We support a wide range of IP cameras.', button: 'Add an Agent', icon: <PlusCircle />, illustration: 'agent' },
      { page: 'Agents, none assigned', title: 'No devices available', description: 'Contact your administrator to assign one or more devices to you.', illustration: 'lost-camera' },
      { page: 'Agents, no plan', title: 'Subscribe to a plan', description: 'Before connecting Agents, subscribe to a plan to get your Hub credentials.', button: 'Subscribe', icon: <CreditCard />, illustration: 'subscribe' },
      { page: 'Agents, plan inactive', title: 'No active subscription', description: 'This organisation has no active subscription.', button: 'Contact us', icon: <Mail />, illustration: 'subscribe' },
      { page: 'Agent detail, analytics', title: 'No upload data found', description: 'This device has no recording uploads in the selected period.' },
      { page: 'Sites', title: 'Setup your first site', description: 'Sites are a useful tool to organise your devices across multiple locations and assign different permissions for multiple user Accounts.', button: 'Add a site', icon: <PlusCircle /> },
      { page: 'Sites, no access', title: 'Setup your first site', description: 'You do not have access to any site', button: 'Request access to a site', icon: <Lock /> },
      { page: 'Site detail', title: 'No livestreams found', description: 'You currently have no Agents connected to your Kerberos Hub account. Create an Agent and connect it to Kerberos Hub.', button: 'Connect an Agent', icon: <VideoCamera /> },
      { page: 'Site detail, roadmap', title: 'Under construction', description: 'This feature will be implemented in one of the the next release. Follow our roadmap to get more insights.', button: 'Visit roadmap', icon: <LightBulb /> },
      { page: 'Groups', title: 'Setup your first Group', description: 'Use Groups to create concept separate of devices and Sites.', button: 'Add a Group', icon: <PlusCircle /> },
      { page: 'Groups, no access', title: 'You do not have access to any Groups', description: 'Use Groups to create concept separate of devices and Sites.', button: 'Request access to a Group', icon: <Lock /> },
      { page: 'Group detail, no access', title: "You don't have access to this page", description: "Your role in this workspace doesn't include this page. Ask a workspace owner or admin if you need access.", button: 'Go to dashboard', icon: <Dashboard />, illustration: 'no-access' },
      { page: 'Factories', title: 'No Factories connected yet', description: 'Give a Factory a Hub API URL and key pair, and it appears here after its first heartbeat.' },
      { page: 'Factories, search', title: 'No Factory matches your search.' },
      { page: 'Factory detail', title: 'Factory not found', description: 'This Factory does not exist or is not in this project.' },
      { page: 'Accounts', title: 'Create an Account', description: 'Delegate devices and sites to other business users by creating privileged accounts.', button: 'Add account', icon: <PlusCircle /> },
      { page: 'Roles', title: 'Create a Role', description: 'Group permissions on role level and assign to user accounts.', button: 'Add role', icon: <PlusCircle /> },
      { page: 'Roles, custom', title: 'No role found', description: 'Group permissions on role level and assign to user accounts.', button: 'Add a custom role', icon: <PlusCircle /> },
      { page: 'Audit', title: 'No audit events found', description: 'Events will appear here as activity is recorded.' },
      { page: 'Audit, no access', title: "You don't have access to audit events", description: "Your role in this workspace opens this page but doesn't include reading audit events. Ask a workspace owner or admin if you need access.", illustration: 'no-access' },
    ],
  },
  {
    section: 'Organisation settings and profile',
    states: [
      { page: 'Members', title: 'No members', description: 'Members of your organisation appear here.' },
      { page: 'Project access', title: 'Nobody has access yet', description: 'Give a member or team access to this project.' },
      { page: 'Teams', title: 'No teams', description: 'Create a team to give several members the same access at once.' },
      { page: 'SCIM, people', title: 'No one provisioned yet', description: 'Assign people to the app in your identity provider. They appear here after its next sync.' },
      { page: 'SCIM, groups', title: 'No groups provisioned yet', description: 'Assign groups to the app in your identity provider and turn on group provisioning. They appear here after its next sync.' },
      { page: 'Profile, MFA', title: 'Multi-factor Auth not set up', description: 'Secure your account by enabling MFA. When enabled, you will need to use TOTP codes generated by your app in addition to your username and password. We recommend enabling MFA.', button: 'Setup Multi-factor Auth', icon: <Lock /> },
      { page: 'Profile, encryption', title: 'Encryption', description: 'Enabling this feature will encrypt all communication from/to your remote devices using your own custom encryption keys. Next to our out of the box encryption, this is an additional encryption layer you might activate (so double encryption). Once enabled, livestreams, ptz, io triggers, heartbeats are all end-to-end encrypted.', button: 'Setup encryption', icon: <Lock /> },
      { page: 'Share, no recipients', title: 'No recipients', description: 'To add a recipient, submit an email address in the above input field.', error: true },
    ],
  },
]

// Every empty state in Hub with its real copy, grouped like the sidebar, to
// review them together. Each card is labelled with the page that shows it.
export const InHub: Story = {
  render: () => <div className="hub-stack">
    <style>{FILL_CSS}</style>
    {HUB_EMPTY_STATES.map(({ section, states }) => <section key={section} className="hub-stack" style={{ gap: 12 }}>
      <h2 style={{ fontSize: 18 }}>{section}</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 380px), 1fr))', gap: 24 }}>
        {states.map(state => <figure key={state.page} style={{ margin: 0, display: 'flex', flexDirection: 'column' }}>
          <figcaption style={{ fontSize: 12, color: 'var(--text-muted)' }}>{state.page}</figcaption>
          <div className="placeholder-fill">
            <HubPlaceholder title={state.title} description={state.description} illustration={state.illustration} error={state.error}>
              {state.button && <HubButton icon={state.icon}>{state.button}</HubButton>}
            </HubPlaceholder>
          </div>
        </figure>)}
      </div>
    </section>)}
  </div>,
}
