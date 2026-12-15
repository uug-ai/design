import type { Meta, StoryObj } from '@storybook/react-vite'
import { TooltipExample, TooltipInClippedCell, TooltipPlacements, TooltipRichContent } from './example'

const meta = {
  title: 'Components/Tooltip',
  component: TooltipExample,
  tags: ['autodocs'],
  args: {
    label: 'Copy address',
    content: 'Copy the ONVIF address',
    placement: 'above',
    multiline: false,
    delay: 0,
    disabled: false,
  },
  argTypes: {
    placement: { control: 'inline-radio', options: ['above', 'below', 'left', 'right'] },
  },
  parameters: {
    docs: {
      description: {
        component: 'Hub\'s tooltip (Angular Material\'s `matTooltip`, styled by `.mat-mdc-tooltip` in hub-frontend `scss/app.scss`): '
          + 'a short dark label, 11px semi-bold, at most 200px wide, the same in light and dark themes. '
          + 'It opens on hover and on keyboard focus, closes on Escape, and is drawn in `document.body` with fixed coordinates, '
          + 'so a parent with `overflow: hidden` does not clip it; without room on the asked side it flips. '
          + 'The element it wraps gets `aria-describedby`, so screen readers read the text on focus. '
          + 'Like the control bar, `Tooltip.jsx` and `tooltip.css` are distributed to other apps as they are: '
          + '`npm run sync:tooltip -- <app>/src/components/Tooltip`, checked with `npm run test:tooltip:sync -- <app>/src/components/Tooltip`.',
      },
    },
  },
} satisfies Meta<typeof TooltipExample>

export default meta
type Story = StoryObj<typeof meta>

/** One button; change the text, side and delay in the controls. */
export const Playground: Story = {}

/** above, below, left and right. Hub uses above most. */
export const Placements: Story = { render: () => <TooltipPlacements /> }

/** Several lines: a bold title and a sentence, as Factory's ONVIF profile tags. Hub's `.multiline-tooltip`. */
export const RichContent: Story = { render: () => <TooltipRichContent /> }

/** A shortened image name in a table cell with `overflow: hidden`: the tooltip shows the whole name and is not clipped. */
export const InClippedCell: Story = { render: () => <TooltipInClippedCell /> }

export const Disabled: Story = { args: { disabled: true, content: 'Not shown' } }
