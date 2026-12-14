import type { CSSProperties, ReactNode } from 'react'
import { Tooltip } from './Tooltip.jsx'
import type { TooltipPlacement } from './Tooltip'

const frame: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 16,
  minHeight: 220,
  padding: 32,
  background: 'var(--bg)',
  color: 'var(--text)',
  fontSize: 14,
}

const button: CSSProperties = {
  height: 36,
  padding: '0 14px',
  border: '1px solid var(--border-color, #d0d0d0)',
  borderRadius: 6,
  background: 'var(--card, #fff)',
  color: 'var(--text)',
  font: 'inherit',
  cursor: 'pointer',
}

const tag: CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 26,
  height: 22,
  padding: '0 8px',
  borderRadius: 999,
  background: 'hsla(162, 24%, 38%, 0.14)',
  fontSize: 12,
  fontWeight: 600,
  cursor: 'help',
}

// One button with a tooltip: the controls of the Playground story.
export function TooltipExample({ content, placement, multiline, delay, disabled, label }: {
  content: string; placement: TooltipPlacement; multiline: boolean; delay: number; disabled: boolean; label: string
}) {
  return (
    <div style={frame}>
      <Tooltip content={content} placement={placement} multiline={multiline} delay={delay} disabled={disabled}>
        <button type="button" style={button}>{label}</button>
      </Tooltip>
    </div>
  )
}

// The four sides.
export function TooltipPlacements() {
  const sides: TooltipPlacement[] = ['above', 'below', 'left', 'right']
  return (
    <div style={{ ...frame, gap: 120 }}>
      {sides.map(side => (
        <Tooltip key={side} content={`Opens ${side}`} placement={side}>
          <button type="button" style={button}>{side}</button>
        </Tooltip>
      ))}
    </div>
  )
}

const PROFILES: [string, string, string][] = [
  ['G', 'Recording', 'Recording on the camera (SD card or NAS), with search and playback of those recordings.'],
  ['M', 'Metadata and analytics', 'Analytics on the camera, such as object classification and counting, sent as metadata and events.'],
  ['S', 'Streaming', 'Live video and audio, PTZ control and relay outputs. The basic profile an Agent uses to read a camera.'],
  ['T', 'Advanced streaming', 'H.264 and H.265 streams, motion and tamper events, imaging settings and two-way audio.'],
]

// Tags with a bold title and a line of text, as Factory's ONVIF profiles.
export function TooltipRichContent() {
  return (
    <div style={frame}>
      <span style={{ color: 'var(--text-muted, #777)', fontSize: 13 }}>Profiles</span>
      {PROFILES.map(([key, name, text]) => (
        <Tooltip key={key} multiline content={<><strong>{`Profile ${key}: ${name}`}</strong>{`\n${text}`}</>}>
          <span tabIndex={0} style={tag}>{key}</span>
        </Tooltip>
      ))}
    </div>
  )
}

// Inside a table cell with overflow: hidden, the tooltip is not clipped: it
// is drawn in document.body.
export function TooltipInClippedCell({ children }: { children?: ReactNode }) {
  return (
    <div style={frame}>
      <table style={{ borderCollapse: 'collapse', tableLayout: 'fixed', width: 360 }}>
        <tbody>
          <tr>
            <td style={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', padding: '12px 16px', border: '1px solid var(--border-color, #d0d0d0)' }}>
              {children ?? (
                <Tooltip content="ghcr.io/uug-ai/odee:v0.1.1@sha256:76605e2cc0979c951103c695627db890b313eb4c38f71ebb42228c2fb8cd0d72">
                  <span tabIndex={0} style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>ghcr.io/uug-ai/odee:v0.1.1@sha256:76605…</span>
                </Tooltip>
              )}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
