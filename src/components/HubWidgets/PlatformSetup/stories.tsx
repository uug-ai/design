import type { Meta, StoryObj } from '@storybook/react-vite'
import { HubOnboarding } from '../onboarding'
import { emptyOnboardingData, emptyPlatformAccount } from '../onboarding-data'
import type { HubOnboardingData, HubPlatformAccount } from '../onboarding-data'

const first: HubPlatformAccount = {
  setupToken: '', username: 'ada-lovelace', email: 'ada@acme-security.com', password: 'correct horse', passwordConfirm: 'correct horse',
}

const filled: HubOnboardingData = {
  ...emptyOnboardingData(),
  profile: { firstName: 'Ada', lastName: 'Lovelace', timezone: 'Europe/Brussels', language: 'en' },
  organisation: {
    ...emptyOnboardingData().organisation,
    name: 'Acme Security', legalName: 'Acme Security NV', vatNumber: 'BE0123456789', locale: 'nl-BE',
  },
  project: { name: 'Head office', description: '' },
}

const meta = {
  title: 'Areas/Platform setup',
  component: HubOnboarding,
  tags: ['autodocs'],
  args: { variant: 'platform', step: 'welcome', plan: 'enterprise' },
  argTypes: {
    step: { control: 'select', options: ['welcome', 'account', 'organisation', 'billing', 'project', 'review', 'creating', 'done'] },
    setupTokenRequired: { control: 'boolean' },
  },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: [
          'The setup of a clean install (hub-api `PLATFORM_ONBOARDING_ENABLED`, the Hub chart\'s `platformOnboarding.enabled`), at `/setup`. While the platform has no account, the login and sign-up pages open it instead.',
          'A **welcome** says what the setup creates. The wizard starts with **your account** (setup token when the install has one, name, username, email, password, time zone, language), then the organisation onboarding\'s own **organisation**, **billing & contacts** (business only, optional) and **first project** steps, and a **review**. There is no team step: invitations come later.',
          'One request (`POST /platform/onboarding`) creates the active owner account, the organisation with its project, and gives the organisation the plan the install names (`platformOnboarding.subscription`). Then the new account signs in. Once an account exists, `/setup` leads to the sign-in for good.',
          'The illustration is `platform-setup`: the visitor in front of the open gate, and once the platform is ready `platform-setup-done`, through it, under some confetti.',
        ].join('\n\n'),
      },
    },
  },
} satisfies Meta<typeof HubOnboarding>

export default meta
type Story = StoryObj<typeof meta>

export const Welcome: Story = {
  parameters: { docs: { description: { story: 'A clean install: nobody to sign in yet.' } } },
}

export const Account: Story = {
  args: { step: 'account', data: filled, platformAccount: first },
  parameters: { docs: { description: { story: 'The first account. Its name, time zone and language are the profile\'s.' } } },
}

export const AccountWithSetupToken: Story = {
  args: {
    step: 'account', setupTokenRequired: true, data: filled,
    platformAccount: { ...first, username: 'ada l', passwordConfirm: 'correct hors' },
    errors: {
      'account.setupToken': 'Enter the setup token.',
      'account.username': 'Use 5 to 100 characters, without spaces or @.',
      'account.passwordConfirm': "The passwords don't match.",
    },
  },
  parameters: { docs: { description: { story: 'The install has a setup token (`platformOnboarding.setupToken`; open `/setup?token=…` to fill it in), and Continue found what is missing.' } } },
}

export const Organisation: Story = {
  args: { step: 'organisation', data: filled, platformAccount: first },
  parameters: { docs: { description: { story: 'The organisation onboarding\'s own step.' } } },
}

export const Review: Story = {
  args: { step: 'review', data: filled, platformAccount: first },
  parameters: { docs: { description: { story: 'The account instead of the profile, no invitations, and the subscription the install names.' } } },
}

export const Creating: Story = {
  args: { step: 'creating', data: filled, platformAccount: first },
}

export const Done: Story = {
  args: { step: 'done', data: filled, platformAccount: first },
  parameters: { docs: { description: { story: 'Everything is set up: the visitor is through the gate. Sign in opens the application with the new account.' } } },
}

export const DoneNotEverythingFinished: Story = {
  args: {
    step: 'done', data: filled, platformAccount: first,
    tasks: [
      { label: 'Creating ada-lovelace and Acme Security', state: 'done' },
      { label: 'Saving the organisation details and Head office', state: 'done' },
      { label: 'Giving the organisation the enterprise plan', state: 'failed', note: 'Not given. An administrator can set it in the admin app.' },
    ],
  },
  parameters: { docs: { description: { story: 'The account and organisation exist, so the platform is set up; what did not follow is done afterwards.' } } },
}

export const EmptyAccount: Story = {
  args: { step: 'account', data: emptyOnboardingData(), platformAccount: emptyPlatformAccount() },
  parameters: { docs: { description: { story: 'As the wizard opens.' } } },
}
