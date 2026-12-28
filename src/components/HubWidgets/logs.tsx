import { Fragment, useEffect, useState } from 'react'
import { Check, Copy, Xmark } from 'iconoir-react'
import { HubButton, HubSearch } from './controls'

export type HubLogLevel = 'error' | 'warn' | 'info' | 'debug' | 'other'

export type HubLogLine = {
  id: string
  /** Empty for a line that carries no time. */
  time?: Date
  level: HubLogLevel
  /** The part of the program that wrote the line. */
  source?: string
  message: string
  /** Why it went wrong, shown below the message. */
  error?: string
  /** Everything else on the line; hidden until the line is opened. */
  details?: { name: string; value: string }[]
  /** The line as it was written, for the copy button. */
  raw?: string
}

const LEVELS: { value: HubLogLevel; text: string }[] = [
  { value: 'error', text: 'Errors' },
  { value: 'warn', text: 'Warnings' },
  { value: 'info', text: 'Info' },
  { value: 'debug', text: 'Debug' },
  { value: 'other', text: 'Other' },
]

const pad = (value: number, length = 2) => String(value).padStart(length, '0')
const clock = (time: Date) => `${pad(time.getHours())}:${pad(time.getMinutes())}:${pad(time.getSeconds())}`
const fullTime = (time: Date) =>
  `${time.getFullYear()}-${pad(time.getMonth() + 1)}-${pad(time.getDate())} ${clock(time)}.${pad(time.getMilliseconds(), 3)}`

const rawLine = (line: HubLogLine) => line.raw
  ?? [line.time && fullTime(line.time), line.level, line.source, line.message, line.error,
    ...(line.details ?? []).map(detail => `${detail.name}=${detail.value}`)].filter(Boolean).join(' ')

// Read-only log of a program, newest line at the bottom, with a search, level
// filters and a copy button for the lines on screen. A click opens a line.
export function HubLogs({ label = 'Logs', lines }: { label?: string; lines: HubLogLine[] }) {
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState<HubLogLevel | 'all'>('all')
  const [copied, setCopied] = useState<'done' | 'failed' | ''>('')
  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(''), 2000)
    return () => window.clearTimeout(timer)
  }, [copied])

  if (!lines.length) return <p className="hub-logs-empty">No logs yet</p>

  const levels = [
    { value: 'all' as const, text: 'All', count: lines.length },
    ...LEVELS.map(level => ({ ...level, count: lines.filter(line => line.level === level.value).length })).filter(level => level.count),
  ]
  // A level that is gone after a refresh would leave the list empty.
  const level = levels.some(item => item.value === chosen) ? chosen : 'all'
  const needle = query.trim().toLowerCase()
  const shown = lines.filter(line => (level === 'all' || line.level === level)
    && (!needle || [rawLine(line), line.source, line.message, line.error, ...(line.details ?? []).map(detail => `${detail.name} ${detail.value}`)]
      .some(text => text?.toLowerCase().includes(needle))))

  const copy = async () => {
    // Without permission, or without a clipboard on a page served over http.
    try {
      await navigator.clipboard.writeText(shown.map(rawLine).join('\n'))
      setCopied('done')
    } catch {
      setCopied('failed')
    }
  }

  return <div className="hub-logs">
    <div className="hub-logs-tools">
      <HubSearch label="Search logs" value={query} onChange={event => setQuery(event.target.value)} />
      <div className="hub-logs-levels" role="group" aria-label="Filter by level">
        {levels.map(item => <button key={item.value} type="button" aria-pressed={level === item.value}
          className={level === item.value ? 'is-active' : ''} onClick={() => setChosen(item.value)}>
          {item.text} <span>{item.count}</span>
        </button>)}
      </div>
      <HubButton className="hub-logs-copy" variant="outlined" icon={copied === 'done' ? <Check /> : copied ? <Xmark /> : <Copy />} aria-label="Copy logs"
        title={copied === 'failed' ? 'Could not copy the logs' : 'Copy logs'}
        disabled={!shown.length} onClick={copy} />
      <span className={copied === 'failed' ? 'hub-logs-status' : 'hub-sr-only'} role="status">{copied === 'done' ? 'Copied' : copied ? 'Could not copy the logs' : ''}</span>
    </div>
    {shown.length ? <>
      <div className="hub-logs-columns" aria-hidden="true"><span>Time</span><span>Level</span><span>Source</span><span>Message</span></div>
      {/* Reversed, so that it opens at the newest line. */}
      <div className="hub-logs-lines" tabIndex={0} role="region" aria-label={label}><div>
        {shown.map(line => <details key={line.id} className={`hub-logs-line is-${line.level}`}>
          <summary>
            <time title={line.time && fullTime(line.time)}>{line.time && clock(line.time)}</time>
            <span className="hub-logs-level">{line.level}</span>
            <span className="hub-logs-source">{line.source}</span>
            <span className="hub-logs-message">{line.message}{line.error && <span className="hub-logs-error">{line.error}</span>}</span>
          </summary>
          <dl>
            {line.time && <><dt>time</dt><dd>{fullTime(line.time)}</dd></>}
            {line.source && <><dt>source</dt><dd>{line.source}</dd></>}
            {line.details?.map(detail => <Fragment key={detail.name}><dt>{detail.name}</dt><dd>{detail.value}</dd></Fragment>)}
          </dl>
        </details>)}
      </div></div>
    </> : <div className="hub-logs-empty">
      <p>No lines match these filters</p>
      <HubButton variant="outlined" onClick={() => { setQuery(''); setChosen('all') }}>Clear filters</HubButton>
    </div>}
  </div>
}
