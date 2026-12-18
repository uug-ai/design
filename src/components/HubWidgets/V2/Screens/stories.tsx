import type { Meta, StoryObj } from '@storybook/react-vite'
import {
  V2AlertsScreen, V2CameraDetailScreen, V2CamerasScreen, V2CasesScreen, V2DashboardScreen, V2LiveViewScreen, V2NotFoundScreen,
  V2PhoneAnalytics, V2PhoneCameras, V2PhoneDashboard, V2RecentRecordingsEmpty, V2RecordingsScreen, V2SignInScreen,
} from '../screens'
import { HubV2 } from '../widgets'
import { V2Doc } from '../docs'

const meta = {
  title: 'V2/Screens',
  parameters: { layout: 'fullscreen' },
  decorators: [(Story) => <div style={{ padding: 24 }}><Story /></div>],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Dashboard: Story = { render: () => <HubV2><V2DashboardScreen /></HubV2> }

export const DashboardCollapsedNavigation: Story = {
  name: 'Dashboard, collapsed navigation',
  render: () => <HubV2><V2DashboardScreen rail /></HubV2>,
}

export const Search: Story = {
  name: 'Search (⌘K)',
  render: () => <HubV2><V2DashboardScreen paletteOpen /></HubV2>,
}

export const LiveView: Story = { name: 'Live view', render: () => <HubV2><V2LiveViewScreen /></HubV2> }

export const Recordings: Story = { render: () => <HubV2><V2RecordingsScreen /></HubV2> }

export const Cameras: Story = { render: () => <HubV2><V2CamerasScreen /></HubV2> }

export const CameraDetail: Story = { name: 'Camera detail', render: () => <HubV2><V2CameraDetailScreen /></HubV2> }

export const Cases: Story = { render: () => <HubV2><V2CasesScreen /></HubV2> }

export const SignIn: Story = { name: 'Sign in', render: () => <HubV2><V2SignInScreen /></HubV2> }

export const Alerts: Story = { name: 'Alerts, first run', render: () => <HubV2><V2AlertsScreen /></HubV2> }

export const RecentRecordingsEmpty: Story = { name: 'Recent recordings, empty', render: () => <HubV2><V2RecentRecordingsEmpty /></HubV2> }

export const NotFound: Story = { name: 'Page not found', render: () => <HubV2><V2NotFoundScreen /></HubV2> }

export const Phone: Story = {
  render: () => <V2Doc title="Phone" findings={['D3', 'H1', 'H2']}
    intro="A bottom tab bar with Home, Live, Recordings, Cases and More. Controls are 44px. The header keeps one action; the rest are in the overflow menu, so content starts on the first screen.">
    <div className="v2-row" style={{ alignItems: 'flex-start', gap: 24 }}>
      <V2PhoneDashboard /><V2PhoneAnalytics /><V2PhoneCameras />
    </div>
  </V2Doc>,
}
