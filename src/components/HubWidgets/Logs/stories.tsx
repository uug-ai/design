import type { Meta, StoryObj } from '@storybook/react-vite'
import { LogsExample, LogsInDialog } from './example'

const meta = {
  title: 'Components/Logs',
  component: LogsExample,
  tags: ['autodocs'],
  args: { content: 'agent' },
  argTypes: { content: { control: 'inline-radio', options: ['agent', 'errors', 'empty'] } },
  parameters: { docs: { description: { component: 'The log of an Agent as a list, for reading only. It opens at the newest line, at the bottom. '
    + 'Errors and warnings stand out, with the cause below the message; everything else on a line stays hidden until it is opened. '
    + 'The level filters show only the levels in the log, and the copy button copies the lines on screen. '
    + 'In Hub it is `factory-logs`, on the Factory page and on the device page.' } } },
} satisfies Meta<typeof LogsExample>

export default meta
type Story = StoryObj<typeof meta>
export const Playground: Story = {}
/** A level without lines has no filter. */
export const OnlyErrors: Story = { args: { content: 'errors' } }
export const Empty: Story = { args: { content: 'empty' } }
/** In Hub the log opens in a dialog. */
export const InDialog: Story = { render: () => <LogsInDialog /> }
