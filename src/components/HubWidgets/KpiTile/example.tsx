import { useState } from 'react'
import type { ReactNode } from 'react'
import { Camera, PlusCircle, Refresh, ShieldCheck } from 'iconoir-react'
import { KpiTile, KpiTiles } from './KpiTile.jsx'

const icon = (node: ReactNode) => node
const frame = { padding: 24, background: 'var(--bg)', color: 'var(--text)' }

// Factory's Discovery page: what the last scan found, the cameras without an
// Agent (a button that filters the table), brands recognised, the last scan.
export function KpiTileRow({ loading = false, scanning = false }: { loading?: boolean; scanning?: boolean }) {
  const [filter, setFilter] = useState('all')
  return (
    <div style={frame}>
      <KpiTiles>
        <KpiTile icon={icon(<Camera />)} label="Cameras found" value={11} detail="ONVIF 11 · RTSP only 0" loading={loading} />
        <KpiTile
          icon={icon(<PlusCircle />)}
          label="Without an Agent"
          value={10}
          tone="warn"
          active={filter === 'not_added'}
          detail={filter === 'not_added' ? 'Shown in the table below' : 'Show the cameras to add'}
          onClick={() => setFilter(filter === 'not_added' ? 'all' : 'not_added')}
          loading={loading}
        />
        <KpiTile
          icon={icon(<ShieldCheck />)}
          label="Brands recognised"
          value={10}
          total={10}
          detail="Hikvision 4 · Bosch · Capture · 4 more"
          detailTitle="Hikvision 4 · Bosch · Capture · Dahua · Linksys · Reolink · TOA"
          loading={loading}
        />
        {scanning ? (
          <KpiTile icon={icon(<Refresh />)} label="Scanning" value="47%" tone="info" progress={47} detail="Scanning 120 / 254 addresses…" />
        ) : (
          <KpiTile icon={icon(<Refresh />)} label="Last scan" value="18:54" detail="took 31 s · 254 addresses · next 19:09" loading={loading} />
        )}
      </KpiTiles>
    </div>
  )
}

export function KpiTileTones() {
  return (
    <div style={frame}>
      <KpiTiles>
        <KpiTile icon={<Camera />} label="Default" value={25} total={25} detail="No tone: the text colour" />
        <KpiTile icon={<Refresh />} label="Info" value="47%" tone="info" detail="The accent: running work" progress={47} />
        <KpiTile icon={<ShieldCheck />} label="Success" value={25} tone="success" detail="All good" />
        <KpiTile icon={<PlusCircle />} label="Warn" value={10} tone="warn" detail="Needs a look" />
        <KpiTile icon={<Camera />} label="Alert" value={3} tone="alert" detail="Something is wrong" />
        <KpiTile label="Without icon" value="—" detail="No scan yet" />
      </KpiTiles>
    </div>
  )
}

export function KpiTileExample(props: {
  label: string
  value: string
  total: string
  detail: string
  tone: '' | 'info' | 'success' | 'warn' | 'alert'
  clickable: boolean
  active: boolean
  progress: number
  loading: boolean
}) {
  return (
    <div style={{ ...frame, maxWidth: 360 }}>
      <KpiTile
        icon={<ShieldCheck />}
        label={props.label}
        value={props.value}
        total={props.total || undefined}
        detail={props.detail}
        detailTitle={props.detail}
        tone={props.tone || undefined}
        active={props.active}
        progress={props.progress > 0 ? props.progress : undefined}
        loading={props.loading}
        onClick={props.clickable ? () => {} : undefined}
      />
    </div>
  )
}
