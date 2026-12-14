import { useState } from 'react'
import { ControlBar, ControlBarSearch, ControlBarTab, ControlBarTabs, ControlBarText } from './ControlBar.jsx'

const FILTERS = [
  { key: 'all', label: 'All', count: 11 },
  { key: 'not_added', label: 'Not added', count: 10 },
  { key: 'running', label: 'Running', count: 1 },
  { key: 'outside', label: 'Outside ranges', count: 0 },
]

// A page around the bar: the title above it and the page padding the bar
// stretches over (--uug-control-bar-gutter), as in Hub's main content.
export function ControlBarExample({ tabs, status, disabled, placeholder }: {
  tabs: boolean; status: boolean; disabled: boolean; placeholder: string
}) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('not_added')
  return (
    <div style={{ padding: '24px 24px 8px', background: 'var(--bg)', ['--uug-control-bar-gutter' as string]: '24px' }}>
      <h1 style={{ margin: '0 0 4px', color: 'var(--text)', fontSize: 28, fontWeight: 600 }}>Discovery</h1>
      <p style={{ margin: '0 0 24px', color: 'var(--text-muted)' }}>Cameras on your network</p>
      <ControlBar end={status ? <ControlBarText>Last scan 11:37 · next 11:52</ControlBarText> : undefined}>
        <ControlBarSearch placeholder={placeholder} value={search} disabled={disabled} onChange={event => setSearch(event.target.value)} />
        {tabs && (
          <ControlBarTabs label="Show">
            {FILTERS.filter(f => f.count > 0 || f.key === filter).map(f => (
              <ControlBarTab key={f.key} count={f.count} active={filter === f.key} disabled={disabled} onClick={() => setFilter(f.key)}>
                {f.label}
              </ControlBarTab>
            ))}
          </ControlBarTabs>
        )}
      </ControlBar>
      <p style={{ color: 'var(--text-muted)' }}>
        {search ? `Searching for "${search}"` : 'The list goes here.'}
        {tabs && ` Filter: ${FILTERS.find(f => f.key === filter)?.label}.`}
      </p>
    </div>
  )
}
