import type { Meta, StoryObj } from '@storybook/react-vite'
import { RetentionInputExample, RetentionInputStates } from './example'

const meta = {
  title: 'Components/Inputs/Retention input',
  component: RetentionInputExample,
  tags: ['autodocs'],
  args: {
    label: 'Retention',
    unit: 'days',
    value: '30',
    unlimited: false,
    hint: 'Recordings older than this are deleted.',
    error: '',
    readOnly: false,
    disabled: false,
  },
  parameters: {
    docs: {
      description: {
        component: 'How long a storage account keeps what it stores: a number of days, or **Unlimited**. '
          + 'Checking Unlimited makes the field read-only and shows ∞ in the middle of it; the number is kept, so unchecking brings it back. '
          + 'Built for Vault\'s account editor (Storage tab), where an assets account keeps floor plans until they are deleted. '
          + 'Label, field, hover, focus, read-only and error follow Hub\'s InputField and the kit\'s input; the accent is `--hub`, else the app\'s `--primary` (`--uug-retention-accent` overrides it). '
          + 'Screen readers hear "Unlimited: Kept until deleted" on the field instead of an empty value. '
          + 'Like the control bar, tooltip and KPI tile, `RetentionInput.jsx` and `retention-input.css` are distributed as they are: '
          + '`npm run sync:retention-input -- <app>/src/components/RetentionInput`, checked with `npm run test:retention-input:sync -- <app>/src/components/RetentionInput`.',
      },
    },
  },
} satisfies Meta<typeof RetentionInputExample>

export default meta
type Story = StoryObj<typeof meta>

/** One field; check Unlimited, or change it in the controls. */
export const Playground: Story = {}

/** Unlimited: read-only, ∞ centred. */
export const Unlimited: Story = { args: { unlimited: true, hint: 'Kept until deleted.' } }

/** No number and not unlimited: the error Vault shows on save. */
export const Error: Story = { args: { value: '', error: 'Enter a number of days, or choose Unlimited.' } }

/** An environment account: the number and the checkbox are locked. */
export const ReadOnly: Story = { args: { readOnly: true, unlimited: true, hint: 'Set by VAULT_ACCOUNTS; read-only here.' } }

/** A recordings account, an assets account, a missing value and a read-only account side by side. */
export const States: Story = { render: () => <RetentionInputStates /> }
