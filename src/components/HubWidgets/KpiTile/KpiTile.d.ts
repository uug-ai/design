import type { HTMLAttributes, ReactNode } from 'react'

export type KpiTileTone = 'info' | 'success' | 'warn' | 'alert'

export interface KpiTileProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The app's own icon, about 18px; drawn on a tinted square. */
  icon?: ReactNode
  /** What the figure counts, shown in small capitals above it. */
  label: ReactNode
  value: ReactNode
  /** Drawn after the value as " / total", muted: 10 / 11. */
  total?: ReactNode
  /** One line under the figure, cut with an ellipsis. */
  detail?: ReactNode
  /** The whole detail as a native tooltip, for when it is cut. */
  detailTitle?: string
  /** Colours the figure: info (accent), success, warn or alert. */
  tone?: KpiTileTone
  /** Marks the filter this tile applies (with onClick). */
  active?: boolean
  /** 0 to 100: a thin bar under the detail, for running work. */
  progress?: number
  /** Keeps the label; draws placeholders for the figure and detail. */
  loading?: boolean
  /** Makes the tile a button, for example to filter the list below. */
  onClick?: () => void
}

export function KpiTile(props: KpiTileProps): JSX.Element

export interface KpiTilesProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  /** Tiles per row on wide screens; two per row under 1100px. Default 4. */
  columns?: number
}

export function KpiTiles(props: KpiTilesProps): JSX.Element

export default KpiTile
