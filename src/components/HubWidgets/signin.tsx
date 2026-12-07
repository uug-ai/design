import { useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { HalfMoon, Key, SunLight } from 'iconoir-react'
import { HubButton, HubInput } from './controls'
import { HubInfobox } from './feedback'
import { HubLanguageSwitcher } from './navigation'
import './signin.css'

const TAGLINE = '"Hub is the defacto cloud platform for managing your video surveillance footages. We handle millions of footages every day, and provide our customers with state-of-the-art features to review their data."'

/**
 * The frame every Hub sign-in page shares (hub-frontend `sign-in-layout`):
 * the login background with its gradient bar and theme toggle, and one card
 * with the branding, tagline and language on the left and the page's own
 * content on the right. The password sign-in, an organisation's sign-in
 * (/sso/<slug>) and the steps after its identity provider all use it, so
 * moving between them only changes the right-hand side.
 */
export function HubSignInLayout({ children, footer, aside, tagline = TAGLINE, onToggleTheme }: {
  /** The right-hand side of the card: title, form, actions. */
  children: ReactNode
  /** Under the card: "Not a member? Sign up", "Sign in another way". */
  footer?: ReactNode
  /** Replaces the branding on the left (the MFA set-up shows its QR code there). */
  aside?: ReactNode
  tagline?: string
  onToggleTheme?: () => void
}) {
  const [language, setLanguage] = useState('en')
  return (
    <div className="hub-sign-in">
      <div className="hub-sign-in-gradient" aria-hidden="true" />
      {/* The icon follows the theme (CSS): the sun in light, the moon in dark. */}
      <button type="button" className="hub-sign-in-theme" onClick={onToggleTheme} aria-label="Switch theme">
        <SunLight className="hub-sign-in-theme-sun" width={20} height={20} aria-hidden="true" />
        <HalfMoon className="hub-sign-in-theme-moon" width={20} height={20} aria-hidden="true" />
      </button>

      <div className="hub-sign-in-grid">
        <main className="hub-sign-in-card">
          {aside
            ? <div className="hub-sign-in-intro">{aside}</div>
            : <div className="hub-sign-in-intro hub-sign-in-intro--branding">
              <p className="hub-sign-in-tagline">{tagline}</p>
              <div className="hub-sign-in-language">
                <span>Choose language</span>
                <HubLanguageSwitcher value={language} onChange={setLanguage} />
              </div>
            </div>}
          <div className="hub-sign-in-content">
            <div className="hub-sign-in-section">{children}</div>
          </div>
        </main>
        {footer && <p className="hub-sign-in-footer">{footer}</p>}
      </div>
    </div>
  )
}

/**
 * A sign-in waiting on something outside the page (hub-frontend
 * `sign-in-waiting`): a passkey prompt, or the identity provider's answer
 * being traded for a session. Announced politely; the icon pulses unless the
 * reader asked for less motion.
 */
export function HubSignInWaiting({ title, text, icon }: { title: string; text?: string; icon?: ReactNode }) {
  return (
    <div className="hub-sign-in-waiting" role="status" aria-live="polite">
      <span className="hub-sign-in-waiting-icon" aria-hidden="true">{icon ?? <Key width={20} height={20} />}</span>
      <div className="hub-sign-in-waiting-text">
        <strong>{title}</strong>
        {text && <p>{text}</p>}
      </div>
    </div>
  )
}

/** The password sign-in (/login), the page the other sign-in pages follow. */
export function HubPasswordSignIn({ onSubmit }: { onSubmit?: () => void }) {
  const submit = (event: FormEvent) => { event.preventDefault(); onSubmit?.() }
  return (
    <HubSignInLayout footer={<>Not a member? <a href="#signup">Sign up</a></>}>
      <form onSubmit={submit} noValidate>
        <h1 className="hub-sign-in-title">Sign in</h1>
        <HubInput label="Username or email" placeholder="Username or email" autoComplete="username" />
        <HubInput label="Password" type="password" placeholder="Password" autoComplete="current-password" />
        <div className="hub-sign-in-row">
          <HubButton type="submit">Sign in</HubButton>
          <HubButton variant="neutral">Forgot password</HubButton>
        </div>
      </form>
    </HubSignInLayout>
  )
}

export interface HubIdentityProvider { id: string; name: string }

/**
 * What an organisation's sign-in page (/sso/<slug>) shows:
 * - loading: GET /sign-in/organisations/<slug> has not answered
 * - ready: one button per enabled identity provider
 * - not-found: the slug is not an organisation's
 * - no-providers: the organisation has no enabled provider
 */
export type HubOrganisationSignInState = 'loading' | 'ready' | 'not-found' | 'no-providers'

/** An organisation's sign-in page, /sso/<slug>: its identity providers on the login card. */
export function HubOrganisationSignIn({ state, organisation, providers = [], starting = '', onStart }: {
  state: HubOrganisationSignInState
  organisation?: string
  providers?: HubIdentityProvider[]
  /** The provider the browser is being sent to: its button shows progress, the others lock. */
  starting?: string
  onStart?: (id: string) => void
}) {
  const known = state !== 'not-found' && organisation
  return (
    <HubSignInLayout footer={<a href="#login">Sign in another way</a>}>
      <div aria-busy={state === 'loading' || undefined}>
        <h1 className="hub-sign-in-title">{known ? `Sign in to ${organisation}` : 'Sign in'}</h1>
        {state === 'loading' && <>
          <p className="hub-sign-in-text">Continue with your organisation's identity provider.</p>
          <div className="hub-sign-in-actions"><HubButton loading disabled>Loading…</HubButton></div>
        </>}
        {state === 'not-found' && <HubInfobox tone="error" className="hub-sign-in-note">This sign-in link is not known.</HubInfobox>}
        {state === 'no-providers' && <HubInfobox tone="warning" className="hub-sign-in-note">
          This organisation has no identity provider to sign in with.
        </HubInfobox>}
        {state === 'ready' && <>
          <p className="hub-sign-in-text">Continue with your organisation's identity provider.</p>
          <div className="hub-sign-in-actions">
            {providers.map(provider => (
              <HubButton key={provider.id} loading={starting === provider.id} disabled={starting !== ''}
                onClick={() => onStart?.(provider.id)}>
                Continue with {provider.name}
              </HubButton>
            ))}
          </div>
        </>}
      </div>
    </HubSignInLayout>
  )
}

/**
 * What the pages after the identity provider show
 * (/login/organisation/callback, /verify and /confirm):
 * - ready: back from the provider (callback) or from the emailed link
 *   (confirm, with `emailedLink`); nothing happens until "Continue signing
 *   in", so opening the page (a link scanner, a prefetch, someone else's
 *   link) signs no one in
 * - signing-in: after Continue, the code or link is being traded for a session
 * - verify: the email the provider sent needs its proof, by an emailed link
 *   or by linking an account that already uses it
 * - email-sent: the link went out
 * - failed: the sign-in or the proof was refused; the reason and the way back
 */
export type HubOrganisationSsoState = 'ready' | 'signing-in' | 'verify' | 'email-sent' | 'failed'

export function HubOrganisationSso({ state, provider = 'Microsoft Entra ID', organisation = 'Acme Security', email = 'jane.doe@acme.com',
  emailAvailable = true, signedInAs, busy = '', failure = 'Signing in failed. Start again.', emailedLink = false, onContinue, onSendEmail, onLink, onSignInToLink }: {
  state: HubOrganisationSsoState
  provider?: string
  organisation?: string
  email?: string
  /** Email can be sent here; otherwise linking an account is the only way. */
  emailAvailable?: boolean
  /** The account signed in in this browser, which can be linked directly. */
  signedInAs?: string
  busy?: '' | 'email' | 'link'
  failure?: string
  /** Ready on the emailed link (/confirm) rather than back from the provider. */
  emailedLink?: boolean
  onContinue?: () => void
  onSendEmail?: () => void
  onLink?: () => void
  onSignInToLink?: () => void
}) {
  const verifying = state === 'verify' || state === 'email-sent'
  const secondary = emailAvailable ? 'neutral' : 'primary'
  return (
    <HubSignInLayout footer={<a href="#login">Back to sign-in</a>}>
      <div aria-busy={busy !== '' || undefined}>
        <h1 className="hub-sign-in-title">{verifying ? 'Confirm your email' : 'Sign in'}</h1>
        {state === 'ready' && <>
          <p className="hub-sign-in-text">{emailedLink
            ? 'Continue to confirm your email and finish signing in.'
            : 'Your identity provider confirmed who you are. Continue to finish signing in.'}</p>
          <div className="hub-sign-in-actions"><HubButton onClick={onContinue}>Continue signing in</HubButton></div>
        </>}
        {state === 'signing-in' && <HubSignInWaiting title="Signing you in" text="This only takes a moment." />}
        {state === 'failed' && <>
          <HubInfobox tone="error" className="hub-sign-in-note">{failure}</HubInfobox>
          <div className="hub-sign-in-actions"><HubButton>Back to sign-in</HubButton></div>
        </>}
        {verifying && <>
          <p className="hub-sign-in-text">
            {provider} signed you in to {organisation} as {email}. Confirm this address once before we link it to your account.
          </p>
          {state === 'email-sent' && <HubInfobox tone="success" className="hub-sign-in-note">
            We sent a link to {email}. Open it to finish signing in.
          </HubInfobox>}
          <div className="hub-sign-in-actions">
            {emailAvailable && <HubButton loading={busy === 'email'} disabled={busy !== ''} onClick={onSendEmail}>
              {state === 'email-sent' ? 'Send the link again' : 'Email me a link'}
            </HubButton>}
            {signedInAs
              ? <HubButton variant={secondary} loading={busy === 'link'} disabled={busy !== ''} onClick={onLink}>
                Link to my account ({signedInAs})
              </HubButton>
              : <HubButton variant={secondary} disabled={busy !== ''} onClick={onSignInToLink}>Sign in to my account to link it</HubButton>}
          </div>
          <p className="hub-sign-in-hint">Already have an account with this email? Sign in to it to link it.</p>
        </>}
      </div>
    </HubSignInLayout>
  )
}
