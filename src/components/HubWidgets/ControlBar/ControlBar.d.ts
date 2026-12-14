// Types for ControlBar.jsx, for TypeScript apps and this repository's
// stories. Distributed with it by scripts/sync-control-bar.mjs.
import type { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from 'react'

export interface ControlBarProps extends HTMLAttributes<HTMLDivElement> {
  /** Filter cells on the left: ControlBarSearch, ControlBarTabs, selects. */
  children?: ReactNode
  /** Shown on the right: sorting or a ControlBarText status line. */
  end?: ReactNode
}
export function ControlBar(props: ControlBarProps): JSX.Element

export interface ControlBarSearchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  /** Names the field for screen readers; defaults to the placeholder. */
  label?: string
}
export function ControlBarSearch(props: ControlBarSearchProps): JSX.Element

export interface ControlBarTabsProps {
  children?: ReactNode
  /** Names the group of tabs for screen readers. */
  label?: string
  className?: string
}
export function ControlBarTabs(props: ControlBarTabsProps): JSX.Element

export interface ControlBarTabProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  count?: number | string | null
  active?: boolean
}
export function ControlBarTab(props: ControlBarTabProps): JSX.Element

export function ControlBarText(props: HTMLAttributes<HTMLSpanElement>): JSX.Element

export default ControlBar
