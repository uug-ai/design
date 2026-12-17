import type { Meta, StoryObj } from '@storybook/react-vite'
import { Bell, Fingerprint, Journal, MediaVideoList, Menu, Plus, VideoCamera, ViewGrid } from 'iconoir-react'
import { Next, NextDemoAttention as Attention, NextDemoKpis as Kpis, NextDemoSitesMap as SitesMap, NextAsk, NextButton, NextCameraTile, NextCard, NextPageHeader, NextShell, NextStatus } from '../next'

const meta = {
  title: 'Proposals/Screens',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: 'Proposals from the Hub design review of December 2026. Not in production. Whole pages composed from the proposed foundations and components, to judge them together. Content is invented.',
      },
    },
  },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Dashboard: Story = {
  render: () => <Next><div style={{ padding: 24 }}><NextShell>
    <NextPageHeader eyebrow="Thursday 17 December" title="Good evening, Sam" description="5 of 6 cameras are online. One camera needs attention." actions={<NextButton variant="primary" icon={<Plus />}>Add Agent</NextButton>} />
    <NextAsk />
    <Kpis />
    <div className="n-two">
      <div style={{ display: 'grid', gap: 16 }}>
        <Attention />
        <NextCard title="Live now" action={<NextButton variant="ghost" size="sm">Open Live view</NextButton>}>
          <div className="n-cams" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            <NextCameraTile name="Loading dock" site="Bijlokehof" scene={1} time="21:37:48" />
            <NextCameraTile name="Entrance" site="Bijlokehof" scene={2} time="21:37:48" />
          </div>
        </NextCard>
      </div>
      <SitesMap />
    </div>
  </NextShell></div></Next>,
  parameters: {
    docs: {
      description: {
        story: 'Today\'s dashboard opens with four equal counters, then a large empty prompt box, then a map. This one answers "is everything all right?" in its first sentence, puts the question box where a search box belongs, and lists what needs attention with one action each.',
      },
    },
  },
}

export const DashboardRail: Story = {
  name: 'Dashboard, collapsed navigation',
  render: () => <Next><div style={{ padding: 24 }}><NextShell rail>
    <NextPageHeader title="Live view" description="6 cameras on 3 sites" />
    <div className="n-cams" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
      <NextCameraTile name="Loading dock" site="Bijlokehof" scene={1} time="21:37:48" />
      <NextCameraTile name="Entrance" site="Bijlokehof" scene={2} time="21:37:48" />
      <NextCameraTile name="Reception" site="Bijlokehof" scene={3} time="21:37:48" />
      <NextCameraTile name="Car park" site="Waterfront" scene={4} time="21:37:48" />
      <NextCameraTile name="Back door" site="Waterfront" state="idle" />
      <NextCameraTile name="Warehouse" site="Waterfront" state="offline" />
    </div>
  </NextShell></div></Next>,
  parameters: {
    docs: {
      description: {
        story: 'The sidebar today is a fixed 280px, a fifth of a 1440px screen. Collapsed to a 64px rail, video pages get that width back. The rail keeps icons, tooltips and the active marker.',
      },
    },
  },
}

export const SignIn: Story = {
  name: 'Sign in',
  render: () => <Next><div style={{ padding: 24 }}><div className="n-signin">
    <div className="n-signin-hero">
      <div className="n-brand" style={{ padding: 0, color: '#fff' }}><span className="n-brand-mark" style={{ background: '#fff' }} /><span>HUB</span></div>
      <div><h2>Every camera, one place.</h2><p>Watch live, find the moment that matters and share it as evidence, across all your sites.</p></div>
      <div className="n-signin-stats"><div><b>Live</b><span>in under a second</span></div><div><b>Search</b><span>in plain language</span></div><div><b>Yours</b><span>end-to-end encrypted</span></div></div>
    </div>
    <form className="n-signin-form" onSubmit={(e) => e.preventDefault()}>
      <div style={{ display: 'grid', gap: 6 }}><h1 className="n-h1">Sign in</h1><p className="n-body-l">Welcome back.</p></div>
      <div className="n-field"><label htmlFor="n-user">Username or email</label><input id="n-user" autoComplete="username" placeholder="you@company.com" /></div>
      <div className="n-field"><div className="n-field-row"><label htmlFor="n-pass">Password</label><button type="button" className="n-link">Forgot password?</button></div><input id="n-pass" type="password" autoComplete="current-password" /></div>
      <NextButton variant="primary" size="lg" block type="submit">Sign in</NextButton>
      <div className="n-divider">or</div>
      <div style={{ display: 'grid', gap: 8 }}>
        <NextButton size="lg" block icon={<Fingerprint />}>Sign in with a passkey</NextButton>
        <NextButton size="lg" block>Sign in with SSO</NextButton>
      </div>
      <p className="n-body" style={{ textAlign: 'center' }}>New to Hub? <a className="n-link" href="#signup">Create an account</a></p>
    </form>
  </div></div></Next>,
  parameters: {
    docs: {
      description: {
        story: 'Today the left half of the sign-in card is an empty space above a quotation with two grammar slips ("defacto", "footages"), and "Forgot password" is a grey button the same size as "Sign in". Proposed: the brand gradient and one clear promise on the left; on the right one primary action, with passkey and SSO as named secondary buttons in place of the arrow on the Sign in button.',
      },
    },
  },
}

export const MobileDashboard: Story = {
  name: 'Mobile dashboard',
  render: () => <Next><div style={{ padding: 24, display: 'flex', gap: 32, flexWrap: 'wrap', justifyContent: 'center' }}>
    <div className="n-phone">
      <div className="n-phone-top">
        <div className="n-brand" style={{ padding: 0 }}><span className="n-brand-mark" /><span>HUB</span></div>
        <div className="n-row" style={{ gap: 4 }}><NextStatus tone="alert">1 offline</NextStatus><NextButton variant="ghost" icon={<Bell />} aria-label="Notifications" /></div>
      </div>
      <div className="n-phone-body">
        <div style={{ display: 'grid', gap: 2 }}><h1 className="n-h2">Good evening</h1><p>5 of 6 cameras are online.</p></div>
        <Kpis />
        <NextCameraTile name="Loading dock" site="Bijlokehof" scene={1} time="21:37:48" />
        <NextCameraTile name="Warehouse" site="Waterfront" state="offline" />
      </div>
      <nav className="n-tabbar" aria-label="Main">
        <button type="button" className="n-tab" aria-current="page"><ViewGrid />Home</button>
        <button type="button" className="n-tab"><VideoCamera />Live</button>
        <button type="button" className="n-tab"><MediaVideoList />Recordings</button>
        <button type="button" className="n-tab"><Journal />Cases</button>
        <button type="button" className="n-tab"><Menu />More</button>
      </nav>
    </div>
    <p className="n-doc-note" style={{ maxWidth: 360, alignSelf: 'center' }}>On a phone today, Hub has a white bar along the bottom that holds one menu button; every page is two taps away and the bar’s width goes unused. Proposed: the four pages people open most, plus More, each a 48px target. The page keeps its title at the top with state and notifications.</p>
  </div></Next>,
}
