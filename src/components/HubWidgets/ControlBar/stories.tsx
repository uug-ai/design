import type { Meta, StoryObj } from '@storybook/react-vite'
import { ControlBarExample } from './example'

const meta = {
  title: 'Components/Control bar',
  component: ControlBarExample,
  tags: ['autodocs'],
  args: { tabs: true, status: true, disabled: false, placeholder: 'Search cameras' },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Hub\'s control bar (`.control-bar` in hub-frontend `scss/app.scss`): the band under a page title for search, filter tabs and sorting. '
          + 'It stretches over the page padding (`--uug-control-bar-gutter`); filter cells sit on the left split by thin dividers, `end` on the right. '
          + 'Below 1216px the cells stack, two per row from 500px. The active tab has Hub\'s top accent line and its count. '
          + 'Unlike the other components, `ControlBar.jsx` and `control-bar.css` are distributed to other apps as they are: plain JavaScript and CSS, '
          + 'no TypeScript or icon library, theme from the app\'s own variables. Copy them with `npm run sync:control-bar -- <app>/src/components/ControlBar` '
          + 'and check a copy with `npm run test:control-bar:sync -- <app>/src/components/ControlBar`.',
      },
    },
  },
} satisfies Meta<typeof ControlBarExample>

export default meta
type Story = StoryObj<typeof meta>

/** Search, filter tabs with counts and a status line, as on Factory's Discovery page. */
export const SearchFiltersAndStatus: Story = {}

/** Search alone, as on most list pages (Hub's roles, Factory's nodes and pods). */
export const SearchOnly: Story = { args: { tabs: false, status: false, placeholder: 'Search nodes' } }

/** Search with filter tabs and nothing on the right. */
export const SearchAndFilters: Story = { args: { status: false } }

export const Disabled: Story = { args: { disabled: true } }
