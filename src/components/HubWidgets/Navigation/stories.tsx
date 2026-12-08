import type { Meta, StoryObj } from '@storybook/react-vite'
import { NavigationExample } from '../examples'
import { HubSidebarUser } from '../navigation'

const meta = {
  title: 'Components/Navigation',
  component: NavigationExample,
  tags: ['autodocs'],
  args: { disabled: false, pageActions: false },
  parameters: { docs: { description: { component: 'Hub Breadcrumb, GridToggle, AspectRatioToggle, LanguageSelect and LanguageSwitcher presentations. Layout choices expose pressed state and labels for icon-only buttons. Language selection updates local demo state; it does not install or invoke Hub translation services. Page actions shows a list-page breadcrumb with several actions: outlined Clear filters and Refresh buttons next to an Export menu, as on the Audit page.' } } },
} satisfies Meta<typeof NavigationExample>

export default meta
type Story = StoryObj<typeof meta>
export const BreadcrumbAndLayout: Story = {}
export const Disabled: Story = { args: { disabled: true } }
export const PageActions: Story = { args: { pageActions: true } }

// The user at the foot of the sidebar. With several roles the most privileged
// shows, followed by a "+n" count badge; the tooltip lists every role.
export const SidebarUser: Story = {
  render: () => <div className="hub-stack">
    <HubSidebarUser name="cedricve" roles={['Owner']} />
    <HubSidebarUser name="cedricve" roles={['Organisation manager', 'Project admin']} />
    <HubSidebarUser name="cedricve" roles={['Organisation manager', 'Project admin', 'Viewer']} active />
    <HubSidebarUser name="lars.janssens@example.com" roles={['Security operations coordinator (night shift)', 'Viewer', 'Auditor']} />
    <HubSidebarUser name="cedricve" domain="acme" roles={['Organisation manager', 'Billing admin']} />
  </div>,
}
