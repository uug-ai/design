import type { CSSProperties } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import IsoIllustration from '../../IsoIllustration'
import { ISO_FIGURE_NAMES } from '../../IsoIllustration/figures'

const meta = {
  title: 'Components/Illustrations',
  component: IsoIllustration,
  tags: ['autodocs'],
  args: { figure: 'agent', glow: 'auto' },
  argTypes: {
    figure: { control: 'inline-radio', options: ISO_FIGURE_NAMES },
    glow: { control: 'inline-radio', options: ['auto', 'on', 'off'] },
  },
  decorators: [
    (Story, { parameters }) => <div style={{ width: parameters.isoWidth ?? '260px', maxWidth: '100%', margin: '0 auto' }}>
      <Story />
    </div>,
  ],
  parameters: { docs: { description: { component: 'Isometric line art for empty states (agent), the session inactivity prompt (away), the no-access placeholder (no-access), a member without devices (lost-camera), a workspace without a subscription (subscribe), the Watchlist without alerts (watchlist), the Workflows page without workflows (workflows), the Cases page without cases (cases), the Videowalls page without videowalls (videowall), the setup of a clean install before and after (platform-setup, platform-setup-done), hero backgrounds (control-tower) and explaining Hub (hub), Vault (vault) and Factory (factory), the whole platform at a glance (ecosystem), whose product zones can be links, a wide banner per docs tutorial (tutorial-*) and the camera-to-Agent link (agent-link). Faces use the Hub card tones and only live parts use the --hub accent, so white-label themes recolour them; set --iso-accent to override. With glow="auto" lit parts glow in the dark Hub theme and stay flat in light. Decorative unless a label is passed. The figures render plain SVG strings (renderIsoSvg), which the Angular Hub frontend and the docs reuse.' } } },
} satisfies Meta<typeof IsoIllustration>

export default meta
type Story = StoryObj<typeof meta>

export const Agent: Story = {}
export const Away: Story = {
  args: { figure: 'away' },
  parameters: {
    isoWidth: '180px',
    docs: { description: { story: 'An empty desk for the Hub "Are you still there?" session prompt: the chair is pushed back, the monitor still shows a prompt whose button blinks, and the wall clock\'s second hand steps once a second.' } },
  },
}
export const NoAccess: Story = {
  args: { figure: 'no-access' },
  parameters: {
    isoWidth: '240px',
    docs: { description: { story: 'A lowered barrier in front of a guard booth for the Hub "You don\'t have access to this page" placeholder: the keycard reader\'s light blinks, and its halo breathes with it when the figure glows.' } },
  },
}
export const LostCamera: Story = {
  args: { figure: 'lost-camera' },
  parameters: {
    isoWidth: '280px',
    docs: { description: { story: 'A camera on a pole in a big city, a question mark above it, for the Hub Devices page of a member who has no devices assigned ("No devices available"): its recording light blinks, the search rings around its foot pulse in turn and a few windows are lit.' } },
  },
}
export const Subscribe: Story = {
  args: { figure: 'subscribe' },
  parameters: {
    isoWidth: '220px',
    docs: { description: { story: 'Three plan tiers as steps with a plan card hovering over the top one, for any "subscribe to a plan" state, such as the Hub Devices page of a workspace without an (active) subscription: each tier carries one more dot, the top tier is lit and the card bobs over it.' } },
  },
}
export const PlatformSetup: Story = {
  args: { figure: 'platform-setup' },
  parameters: {
    isoWidth: '200px',
    docs: { description: { story: 'The setup of a clean install (Hub `/setup`): one person on a lit path walking up to the open gate of a park, ready for its first visitor. Only the gate\'s sign and the person\'s badge are lit.' } },
  },
}
export const PlatformSetupDone: Story = {
  args: { figure: 'platform-setup-done' },
  parameters: {
    isoWidth: '200px',
    docs: { description: { story: 'The platform is set up: the person has walked through the gate and stands inside, under some confetti. Same frame as platform-setup, so only the person moves.' } },
  },
}
export const Watchlist: Story = {
  args: { figure: 'watchlist' },
  parameters: {
    isoWidth: '240px',
    docs: { description: { story: 'An empty watchlist board on its stand with a bell hovering over it, wired to a camera, for the Hub Watchlist without alerts ("No alerts found"): the rows are empty, the wire is dashed, the bell swings now and then, its clapper a beat behind so it strikes, two rings fade out around it and the camera\'s recording light blinks. Only the bell\'s sound bow and clapper, the rings and the light are lit.' } },
  },
}
export const Workflows: Story = {
  args: { figure: 'workflows' },
  parameters: {
    isoWidth: '260px',
    docs: { description: { story: 'A trigger block feeds a decision block that splits the flow in two, for the Hub Workflows page without workflows ("No workflows found ... create your own"): one branch is done and ends in a message block, the other is dashed and ends in an empty slot with a lit "+" card hovering over it. A pulse runs down the trunk, the fork lights, the pulse runs both branches, the message flashes and the halo under the card flares.' } },
  },
}
export const Cases: Story = {
  args: { figure: 'cases' },
  parameters: {
    isoWidth: '240px',
    docs: { description: { story: 'An empty evidence box with a lit recording clip hovering over it, for the Hub Cases page without cases ("No cases found ... go to the media section and select a media item"): the clip drops into the box behind its near wall and fades, the label on the box lights as the case is made, the halo in the box flares, and the clip appears again above.' } },
  },
}
export const Videowall: Story = {
  args: { figure: 'videowall' },
  parameters: {
    isoWidth: '260px',
    docs: { description: { story: 'A wall of six empty screens on its plinth, wired to a small tablet in front, for the Hub Videowalls page without videowalls ("Create a videowall ... provide access to external users and devices"): a live feed lights one screen at a time with a frame and a play mark, and each time a pulse runs down the dashed link and the tablet lights with it.' } },
  },
}
export const ControlTower: Story = { args: { figure: 'control-tower' }, parameters: { isoWidth: '160px' } }
export const Hub: Story = {
  args: { figure: 'hub', label: 'Hub event flow: a camera event travels through its own Agent on the site gateway and the Hub pipeline to a videowall tile and a phone alert.' },
  parameters: { isoWidth: '640px' },
}
export const Factory: Story = {
  args: { figure: 'factory', label: 'Factory: each camera on a site gets its own Agent, built by Factory, stamped with the global settings and deployed to a cluster node, where it records that camera.' },
  parameters: { isoWidth: '640px' },
}
export const Vault: Story = {
  args: { figure: 'vault', label: 'Vault: four Agents upload recordings to the Vault, a crane drops each one into the S3, Azure or Ceph bucket its account uses, and Hub reads a recording straight from its bucket.' },
  parameters: { isoWidth: '640px' },
}
const ECOSYSTEM_LINKS = { factory: '#factory', agent: '#agent', vault: '#vault', hub: '#hub' }

export const Ecosystem: Story = {
  args: {
    figure: 'ecosystem',
    label: 'The Kerberos platform: Factory deploys an Agent for every camera, the Agents upload recordings to Vault and send events to Hub, and Hub plays recordings back from Vault.',
    links: ECOSYSTEM_LINKS,
  },
  parameters: {
    isoWidth: '720px',
    docs: {
      description: {
        story: `
A map of the platform for landing pages: every product is a zone, and with \`links\` each zone is a real link (keyboard focusable, announced by name) that lights its outline on hover and focus. The scene runs one product step per 3s beat: deploy, upload, events, playback.

Each zone can take its own colour: set \`--iso-zone-accent\` on \`[data-iso-zone="factory" | "agent" | "vault" | "hub"]\`. This example uses the docs' product colours; without them every zone uses the figure's accent.
`,
      },
    },
  },
  render: args => <div className="iso-zone-colours">
    <style>{`
      .iso-zone-colours [data-iso-zone='agent'] { --iso-zone-accent: #933734; }
      .iso-zone-colours [data-iso-zone='factory'] { --iso-zone-accent: #4a786a; }
      .iso-zone-colours [data-iso-zone='vault'] { --iso-zone-accent: #56618f; }
      .iso-zone-colours [data-iso-zone='hub'] { --iso-zone-accent: #a239d7; }
    `}</style>
    <IsoIllustration {...args} />
  </div>,
}
const TUTORIAL_FIGURES = ISO_FIGURE_NAMES.filter(name => name.startsWith('tutorial-'))

export const TutorialBanners: Story = {
  parameters: {
    isoWidth: '720px',
    docs: {
      description: {
        story: 'Wide 10:3 banners for the docs tutorials, one per tutorial, each animating its subject on a 6s round: Install Agent, Connect any IP camera, Set up your own workflow stage, Deploy a MoQ relay on Kubernetes, MoQ vs HLS vs WebRTC, Set up HLS live view and Set up WebRTC with TURN. Set --iso-accent to the product colour.',
      },
    },
  },
  render: args => <div style={{ display: 'grid', gap: '16px' }}>
    {TUTORIAL_FIGURES.map(figure => <div key={figure} style={{ aspectRatio: '10 / 3', overflow: 'hidden', borderRadius: '8px', border: '1px solid var(--card-muted, #ddd)' }}>
      <IsoIllustration {...args} figure={figure} label={figure.replace('tutorial-', '').split('-').join(' ')} />
    </div>)}
  </div>,
}
export const AgentLink: Story = {
  args: { figure: 'agent-link', label: 'Agent link: an Agent reads one camera over RTSP; the camera cycles through bullet, dome, PTZ and turret models and the Agent through a Raspberry Pi, mini PC, laptop and Kubernetes server.' },
  parameters: { isoWidth: '480px' },
}
export const AccentOverride: Story = {
  render: args => <div style={{ '--iso-accent': 'hsl(205, 74%, 53%)' } as CSSProperties}>
    <IsoIllustration {...args} />
  </div>,
}
