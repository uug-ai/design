import { useState } from 'react'
import { RetentionInput } from './RetentionInput.jsx'

const frame = { padding: 24, background: 'var(--bg)', color: 'var(--text)' }

// One field with its own days and Unlimited state, so every example can be
// checked and unchecked.
function Field({ label, days, unlimited, hint, error, readOnly }: {
  label: string
  days: string
  unlimited?: boolean
  hint?: string
  error?: string
  readOnly?: boolean
}) {
  const [value, setValue] = useState(days)
  const [isUnlimited, setUnlimited] = useState(Boolean(unlimited))
  const missing = !isUnlimited && !(Number.parseInt(value, 10) > 0)
  return (
    <RetentionInput
      label={label}
      value={value}
      onChange={event => setValue(event.target.value)}
      unlimited={isUnlimited}
      onUnlimitedChange={setUnlimited}
      placeholder="Days to keep recordings"
      hint={isUnlimited ? 'Kept until deleted, for assets such as floor plans.' : hint}
      error={error && missing ? error : undefined}
      readOnly={readOnly}
    />
  )
}

// Vault's account editor, Storage tab: a recordings account, an assets
// account (Hub floor plans), a missing value and a read-only environment
// account.
export function RetentionInputStates() {
  return (
    <div style={{ ...frame, maxWidth: 900, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 24 }}>
      <Field label="Recordings account" days="30" hint="Recordings older than this are deleted." />
      <Field label="Assets account" days="30" unlimited />
      <Field label="Without a number" days="" error="Enter a number of days, or choose Unlimited." />
      <Field label="Environment account" days="" unlimited readOnly />
    </div>
  )
}
