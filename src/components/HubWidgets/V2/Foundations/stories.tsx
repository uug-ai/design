import type { Meta, StoryObj } from '@storybook/react-vite'
import { V2Doc, V2Section } from '../docs'
import { V2Brand, V2ColourContrast, V2Dates, V2Figures, V2Focus, V2Layers, V2Motion, V2Shape, V2Swatches, V2TypeScale, V2Words } from '../foundations'

const meta = {
  title: 'V2/Foundations',
  parameters: {
    layout: 'padded',
    docs: { description: { component: 'The tokens behind every V2 widget: colour that passes WCAG AA in both themes, eight type sizes, three radii, three shadows, three durations and six named layers. `npm run check:v2` keeps the V2 stylesheet to them.' } },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Colour: Story = {
  render: () => <V2Doc title="Colour" findings={['B1', 'B2', 'G1']}
    intro="Every text pair below is measured in the page from the live values, in the theme chosen in the toolbar. The middle column is the smallest change to today's tokens that passes; V2 is the full token set. Switch the Hub theme to dark to see the dark pairs.">
    <V2Section title="Contrast, today and in V2"><V2ColourContrast /></V2Section>
    <V2Section title="Tokens" note="Role tokens replace the literals in component stylesheets: overlay and scrim, text on video, soft status backgrounds. A white label overrides the accent, its hover and its soft tint, nothing else.">
      <V2Swatches />
    </V2Section>
  </V2Doc>,
}

export const Typography: Story = {
  render: () => <V2Doc title="Typography" findings={['B3', 'A2']}
    intro="Eight sizes replace 67. Nothing is smaller than 12px. Outfit sets titles and key figures, Inter everything else. Counts and times use tabular figures so they do not jitter as they change.">
    <V2Section title="Scale"><V2TypeScale /></V2Section>
    <V2Section title="Figures"><V2Figures /></V2Section>
  </V2Doc>,
}

export const ShapeAndDepth: Story = {
  name: 'Shape and depth',
  render: () => <V2Doc title="Shape and depth" findings={['B4']}
    intro="Three radii replace 56 and three shadows replace 176. Surfaces at rest get a border; shadow is for what floats: menus, dialogs and hover.">
    <V2Shape />
  </V2Doc>,
}

export const Motion: Story = {
  render: () => <V2Doc title="Motion" findings={['B5']} intro="Three durations replace more than twenty.">
    <V2Motion />
  </V2Doc>,
}

export const Layers: Story = {
  render: () => <V2Doc title="Layers" findings={['B6']}
    intro="Six named layers replace 57 z-index values that reached 2,147,483,647. A new overlay picks its layer by name instead of outbidding the last one.">
    <V2Layers />
  </V2Doc>,
}

export const Focus: Story = {
  render: () => <V2Doc title="Focus and interactive elements" findings={['I4', 'I2']}
    intro="One focus ring for every control. Every V2 widget that can be clicked is a button or a link, so it can be reached with Tab and used with Enter or Space; none attaches a click handler to a div.">
    <V2Focus />
  </V2Doc>,
}

export const Brand: Story = {
  render: () => <V2Doc title="Brand" findings={['A2']}
    intro="Hub takes the brand's violet as its accent, the gradient as its mark, and Outfit for titles and figures. The accent stays a token so a white label can still replace it.">
    <V2Brand />
  </V2Doc>,
}

export const Words: Story = {
  render: () => <V2Doc title="Words" findings={['J1', 'J2', 'D2']}
    intro="Plain words instead of engineering terms, sentence case everywhere, and one name per destination in the sidebar, the page title, the browser tab and links. Product nouns (Agent, Factory, Vault) keep their capital.">
    <V2Words />
  </V2Doc>,
}

export const Dates: Story = {
  render: () => <V2Doc title="Dates and times" findings={['J3']}
    intro="One formatter for every page, driven by the user's language and time zone: relative within the last week, short and absolute after that, and the full date with its time zone on hover.">
    <V2Section title="English (United Kingdom)"><V2Dates /></V2Section>
    <V2Section title="Nederlands"><V2Dates locale="nl-BE" /></V2Section>
  </V2Doc>,
}
