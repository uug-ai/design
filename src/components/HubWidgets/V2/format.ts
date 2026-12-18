// Hub V2: helpers shared by the V2 widgets and their stories. Plain functions
// and data only, so the widget files export components alone.

/** One date and time formatter for every page (finding J3): minutes or hours ago within six hours, then today, yesterday or the weekday within a week, then a short date. */
export function formatHubDate(date: Date, { now = new Date(), locale = 'en-GB', timeZone }: {
  now?: Date
  locale?: string
  timeZone?: string
} = {}) {
  const time = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone }).format(date)
  const dayKey = (d: Date) => new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone }).format(d)
  const days = Math.round((Date.parse(dayKey(now)) - Date.parse(dayKey(date))) / 86_400_000)
  const relative = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  const capital = (text: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1)
  const minutes = Math.round((now.getTime() - date.getTime()) / 60_000)
  let short: string
  if (minutes >= 0 && minutes < 60) short = minutes < 1 ? capital(relative.format(0, 'second')) : capital(relative.format(-minutes, 'minute'))
  else if (minutes >= 60 && minutes < 6 * 60) short = capital(relative.format(-Math.round(minutes / 60), 'hour'))
  else if (days === 0 || days === 1) short = `${capital(relative.format(-days, 'day'))} ${time}`
  else if (days > 1 && days < 7) short = `${capital(new Intl.DateTimeFormat(locale, { weekday: 'long', timeZone }).format(date))} ${time}`
  else {
    const sameYear = new Intl.DateTimeFormat('en', { year: 'numeric', timeZone }).format(date) === new Intl.DateTimeFormat('en', { year: 'numeric', timeZone }).format(now)
    short = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: sameYear ? undefined : 'numeric', timeZone }).format(date) + `, ${time}`
  }
  const full = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeStyle: 'long', timeZone }).format(date)
  return { short, full, iso: date.toISOString() }
}

/** Counts such as "2,573 recordings", in the user's language (finding J2). */
export function formatCount(count: number, one: string, other: string, locale = 'en-GB') {
  return `${new Intl.NumberFormat(locale).format(count)} ${count === 1 ? one : other}`
}

// ---------------------------------------------------------------- contrast

export function parseColour(value: string | undefined): [number, number, number] | null {
  if (!value) return null
  const v = value.trim()
  const hex = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].split('').map((c) => c + c).join('') : hex[1]
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
  }
  const rgb = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/i)
  if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])]
  const hsl = v.match(/^hsla?\(\s*([\d.]+)[\s,]+([\d.]+)%[\s,]+([\d.]+)%/i)
  if (hsl) {
    const h = Number(hsl[1]), s = Number(hsl[2]) / 100, l = Number(hsl[3]) / 100
    const k = (n: number) => (n + h / 30) % 12
    const a = s * Math.min(l, 1 - l)
    const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))
    return [f(0) * 255, f(8) * 255, f(4) * 255]
  }
  return null
}

function luminance([r, g, b]: [number, number, number]) {
  const lin = (c: number) => { const v = c / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

export function contrast(a: string | undefined, b: string | undefined) {
  const ca = parseColour(a), cb = parseColour(b)
  if (!ca || !cb) return NaN
  const [hi, lo] = [luminance(ca), luminance(cb)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Today's production token values, from hub-frontend scss/_app.variables.scss. */
export const HUB_TODAY = {
  light: { card: 'hsl(0, 0%, 100%)', bg: 'hsl(0, 5%, 93%)', text: 'hsl(0, 3%, 15%)', textMuted: 'hsl(0, 3%, 41%)', textLight: 'hsl(0, 5%, 63%)',
    hub: '#84569f', success: 'hsl(131, 31%, 52%)', warning: 'hsl(47, 86%, 47%)', info: 'hsl(205, 74%, 53%)', alert: 'hsl(2, 58%, 48%)' },
  dark: { card: 'hsl(0, 0%, 18%)', bg: 'hsl(0, 0%, 10%)', text: 'hsl(0, 0%, 90%)', textMuted: 'hsl(0, 0%, 70%)', textLight: 'hsl(0, 0%, 55%)',
    hub: '#84569f', alert: 'hsl(2, 58%, 48%)' },
}

/** The smallest change to today's tokens that passes, for teams that fix values before adopting V2 (findings B2, G1). */
export const HUB_TODAY_FIXED = {
  textLight: 'hsl(0, 3%, 42%)',
  darkTextLight: 'hsl(0, 0%, 62%)',
  darkHub: '#a98aff',
  darkAlert: '#ff7b72',
  statusText: { success: 'hsl(140, 60%, 26%)', warning: 'hsl(40, 100%, 26%)', info: 'hsl(210, 79%, 39%)' },
}

// ---------------------------------------------------------------- words

/** One name per destination (finding D2): the same words in the sidebar, the page title, the tab and links. */
export const DESTINATIONS: [string, string, string][] = [
  // today in the sidebar · today on the page · V2 everywhere
  ['Recording', 'Recordings', 'Recordings'],
  ['Latest events', 'Latest Events', 'Events'],
  ['Agents', 'Agents ("Manage Devices")', 'Cameras (Agents in settings)'],
  ['Video wall', 'Videowalls', 'Video walls'],
  ['Audit events', 'Management', 'Audit log'],
  ['Plans & integrations', 'Plans & Integrations', 'Plans and integrations'],
  ['(workspace menu)', 'Workspace Settings', 'Workspace settings'],
]

/** Interface text that asks users to know how Hub is built, and what V2 says instead (finding J2). */
export const PLAIN_WORDS: [string, string][] = [
  ['Gathering ICE', 'Connecting…'],
  ['6 pages · 2573', '2,573 recordings'],
  ['Agent Idle: The agent is online, but the camera stream seems to be offline', 'No picture from this camera'],
  ['Add an Agent (agent)', 'Add an Agent'],
  ['Cancel & Close', 'Done'],
  ['N/A', '—'],
  ['not online', 'Last seen 2 hours ago'],
]

/** Sentence case (finding J1). Product nouns keep their capital. */
export const SENTENCE_CASE: [string, string][] = [
  ['Agents Online', 'Agents online'],
  ['Add Custom Alert', 'Add custom alert'],
  ['Add videowall', 'Add video wall'],
  ['Go to Alerts', 'Go to alerts'],
  ['Add Site group or Agent group', 'Add site group or Agent group'],
  ['ONLINE', 'Online'],
  ['Workspace Settings', 'Workspace settings'],
]
