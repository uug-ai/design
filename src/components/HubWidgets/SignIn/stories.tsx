import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent, within } from 'storybook/test'
import { HubButton } from '../controls'
import { HubOrganisationSignIn, HubOrganisationSso, HubPasswordSignIn, HubSignInLayout } from '../signin'
import type { HubIdentityProvider } from '../signin'

const providers: HubIdentityProvider[] = [
  { id: 'entra', name: 'Microsoft Entra ID' },
  { id: 'okta', name: 'Okta' },
]

const meta = {
  title: 'Areas/Sign in',
  component: HubSignInLayout,
  tags: ['autodocs'],
  args: { children: null },
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: [
          'Every sign-in page is the same frame (hub-frontend `sign-in-layout`): the login background with its gradient bar and theme toggle, and one card with the branding, tagline and language on the left and the page\'s own content on the right, on the muted surface. Only the right-hand side changes between pages, so a person who follows their organisation\'s sign-in link, goes to the identity provider and comes back stays on the page they know.',
          'The pages: the **password sign-in** (`/login`), an **organisation\'s sign-in** (`/sso/<slug>`) with one button per identity provider, and the steps **after the provider** (`/login/organisation/callback`, `/verify`, `/confirm`): continuing, signing in, confirming the email the provider sent, and a refusal with its reason. The legacy single sign-on return (`/login/sso/:key`) works the same way.',
          'Coming back from the provider or from the emailed link does not sign in by itself: the page waits for **Continue signing in**. Opening the page alone (a link scanner, a prefetch, or a link someone else sent) uses nothing up.',
          'They use the Hub widgets: **Button** for every action (one per row on the organisation pages, the first one primary), **Infobox** for a refusal, a warning or a sent email, and the sign-in **waiting** note (shared with the passkey prompt) while the browser waits on something outside the page. Under the card, one link leads back: "Not a member? Sign up", "Sign in another way" or "Back to sign-in".',
          'Below 769px the card stacks: the content first, then the link, and the language at the foot of the screen. The title leaves room for the theme toggle beside it, so a long organisation name wraps instead of running under it.',
        ].join('\n\n'),
      },
    },
  },
} satisfies Meta<typeof HubSignInLayout>

export default meta
type Story = StoryObj<typeof meta>

export const PasswordSignIn: Story = {
  name: 'Password sign-in',
  render: () => <HubPasswordSignIn />,
  parameters: { docs: { description: { story: '`/login`: the page the others follow. The form sits in the right-hand side; "Not a member? Sign up" under the card.' } } },
}

export const Organisation: Story = {
  name: 'Organisation: providers',
  render: () => <HubOrganisationSignIn state="ready" organisation="Acme Security" providers={providers} />,
  parameters: { docs: { description: { story: '`/sso/<slug>`: "Sign in to" the organisation, one primary button per enabled identity provider, the width of the form. "Sign in another way" leads to the password sign-in.' } } },
}

export const OrganisationOneProvider: Story = {
  name: 'Organisation: one provider',
  render: () => <HubOrganisationSignIn state="ready" organisation="Acme Security" providers={[providers[0]]} />,
}

export const OrganisationLoading: Story = {
  name: 'Organisation: loading',
  render: () => <HubOrganisationSignIn state="loading" />,
  parameters: { docs: { description: { story: 'While the organisation\'s providers load: the button\'s place shows progress, so the card does not jump when they arrive.' } } },
}

export const OrganisationRedirecting: Story = {
  name: 'Organisation: going to the provider',
  render: () => <HubOrganisationSignIn state="ready" organisation="Acme Security" providers={providers} starting="entra" />,
  parameters: { docs: { description: { story: 'After a provider is chosen the browser leaves for it: that button shows progress and the others lock, so a second click does not start a second sign-in. Coming back through the browser\'s history unlocks them.' } } },
}

export const LinkNotKnown: Story = {
  name: 'Organisation: link not known',
  render: () => <HubOrganisationSignIn state="not-found" />,
  parameters: { docs: { description: { story: 'The slug is not an organisation\'s: an error note, and "Sign in another way" under the card.' } } },
}

export const NoProviders: Story = {
  name: 'Organisation: no provider',
  render: () => <HubOrganisationSignIn state="no-providers" organisation="Acme Security" />,
  parameters: { docs: { description: { story: 'The organisation exists but has no enabled identity provider: a warning, not an error.' } } },
}

export const ReadyToContinue: Story = {
  name: 'After the provider: continue',
  render: () => <HubOrganisationSso state="ready" />,
  parameters: { docs: { description: { story: '`/login/organisation/callback`: back from the provider with a single-use code. Nothing is traded until **Continue signing in**.' } } },
}

export const ReadyToConfirm: Story = {
  name: 'Emailed link: continue',
  render: () => <HubOrganisationSso state="ready" emailedLink />,
  parameters: { docs: { description: { story: '`/login/organisation/confirm`: the link from the proof email. A mail scanner that opens it does not use it up; the person continues.' } } },
}

export const SigningIn: Story = {
  name: 'After the provider: signing in',
  render: () => <HubOrganisationSso state="signing-in" />,
  parameters: { docs: { description: { story: 'After **Continue signing in**: the code or link is traded for a session. The waiting note, as on the passkey prompt; the background moves as on a password sign-in.' } } },
}

export const ConfirmEmail: Story = {
  name: 'After the provider: confirm the email',
  render: () => <HubOrganisationSso state="verify" />,
  parameters: { docs: { description: { story: '`/login/organisation/verify`: the email the provider sent needs its proof once. Emailing a link is the primary action; signing in to an account that already uses the address links it instead.' } } },
}

export const ConfirmEmailSent: Story = {
  name: 'After the provider: email sent',
  render: () => <HubOrganisationSso state="email-sent" />,
}

export const LinkSignedInAccount: Story = {
  name: 'After the provider: link the signed-in account',
  render: () => <HubOrganisationSso state="verify" signedInAs="jane" />,
  parameters: { docs: { description: { story: 'An account is signed in in this browser: it can be linked directly, beside the email link.' } } },
}

export const LinkOnly: Story = {
  name: 'After the provider: no email here',
  render: () => <HubOrganisationSso state="verify" emailAvailable={false} />,
  parameters: { docs: { description: { story: 'Email cannot be sent from this installation: linking an account is the only way, so it becomes the primary action.' } } },
}

export const Refused: Story = {
  name: 'After the provider: refused',
  render: () => <HubOrganisationSso state="failed" failure="Your account's email is not the one your identity provider sent." />,
  parameters: { docs: { description: { story: 'A refused sign-in or proof: the reason in an error note and one way back. The reasons are hub-api\'s (`?sso_error=` and the proof\'s status codes).' } } },
}

export const LegacySingleSignOn: Story = {
  name: 'Legacy single sign-on return',
  render: () => (
    <HubSignInLayout footer={<a href="#login">Back to sign-in</a>}>
      <h1 className="hub-sign-in-title">Sign in</h1>
      <p className="hub-sign-in-text">Your identity provider confirmed who you are. Continue to finish signing in.</p>
      <div className="hub-sign-in-actions"><HubButton>Continue signing in</HubButton></div>
    </HubSignInLayout>
  ),
  parameters: { docs: { description: { story: '`/login/sso/:key`: the domain single sign-on that predates organisation identity providers, on the same frame and with the same button. After it, the waiting note ("Verifying SSO"); a refused key shows an error note and the way back.' } } },
}

export const OrganisationOnPhone: Story = {
  name: 'Organisation: phone',
  render: () => <HubOrganisationSignIn state="ready" organisation="Acme Security Benelux" providers={providers} />,
  globals: { viewport: { value: 'mobile1', isRotated: false } },
  parameters: { docs: { description: { story: 'Below 769px: the content first, the link under it and the language at the foot of the screen. The title wraps before the theme toggle.' } } },
}

export const Playground: Story = {
  parameters: { docs: { description: { story: 'Choose a provider: its button shows progress and the others lock.' } } },
  render: function PlaygroundStory() {
    const [starting, setStarting] = useState('')
    return <HubOrganisationSignIn state="ready" organisation="Acme Security" providers={providers} starting={starting} onStart={setStarting} />
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement)
    await step('Choose Okta: its button shows progress, Entra ID locks', async () => {
      await userEvent.click(canvas.getByRole('button', { name: 'Continue with Okta' }))
      await expect(canvas.getByRole('button', { name: 'Continue with Okta' })).toHaveAttribute('aria-busy', 'true')
      await expect(canvas.getByRole('button', { name: 'Continue with Microsoft Entra ID' })).toBeDisabled()
    })
  },
}

export const ContinuePlayground: Story = {
  name: 'After the provider: playground',
  parameters: { docs: { description: { story: 'Continue: the button gives way to the waiting note.' } } },
  render: function ContinuePlaygroundStory() {
    const [started, setStarted] = useState(false)
    return <HubOrganisationSso state={started ? 'signing-in' : 'ready'} onContinue={() => setStarted(true)} />
  },
  play: async ({ canvasElement, step }) => {
    const canvas = within(canvasElement)
    await step('Nothing happens until Continue signing in', async () => {
      await expect(canvas.queryByRole('status')).toBeNull()
      await userEvent.click(canvas.getByRole('button', { name: 'Continue signing in' }))
      await expect(await canvas.findByText('Signing you in')).toBeVisible()
    })
  },
}
