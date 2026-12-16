import { useState } from 'react'
import { RetentionInput } from './RetentionInput.jsx'

const frame = { padding: 24, background: 'var(--bg)', color: 'var(--text)', maxWidth: 420 }

// Vault's account editor, Storage tab: recordings kept 30 days, or an assets
// account (floor plans, logos) that keeps everything until it is deleted.
export function RetentionInputExample(props: {
  label: string
  unit: string
  value: string
  unlimited: boolean
  hint: string
  error: string
  readOnly: boolean
  disabled: boolean
}) {
  const [value, setValue] = useState(props.value)
  const [unlimited, setUnlimited] = useState(props.unlimited)
  return (
    <div style={frame}>
      <RetentionInput
        label={props.label}
        unit={props.unit}
        value={value}
        onChange={event => setValue(event.target.value)}
        unlimited={unlimited}
        onUnlimitedChange={setUnlimited}
        placeholder="Days to keep recordings"
        hint={props.hint || undefined}
        error={!unlimited && props.error ? props.error : undefined}
        readOnly={props.readOnly}
        disabled={props.disabled}
      />
    </div>
  )
}

export function RetentionInputStates() {
  const [value, setValue] = useState('30')
  return (
    <div style={{ ...frame, maxWidth: 900, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 24 }}>
      <RetentionInput label="Recordings account" value={value} onChange={event => setValue(event.target.value)} hint="Recordings older than this are deleted." />
      <RetentionInput label="Assets account" value="30" unlimited hint="Floor plans and other assets are kept until deleted." />
      <RetentionInput label="Without a number" value="" error="Enter a number of days, or choose Unlimited." />
      <RetentionInput label="Environment account" value="" unlimited readOnly hint="Set by VAULT_ACCOUNTS; read-only here." />
    </div>
  )
}
