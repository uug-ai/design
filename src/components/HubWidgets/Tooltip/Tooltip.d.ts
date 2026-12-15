// Types for Tooltip.jsx, for TypeScript apps and this repository's stories.
// Distributed with it by scripts/sync-component.mjs.
import type { ReactNode } from 'react'

export type TooltipPlacement = 'above' | 'below' | 'left' | 'right'

export interface TooltipProps {
  /** What the tooltip says: text, or a short node (a <strong> title). */
  content: ReactNode
  /** The side it opens on; it flips when there is no room. Default above. */
  placement?: TooltipPlacement
  /** Several lines: keeps line breaks in the text and aligns it left. */
  multiline?: boolean
  /** Milliseconds before it opens. Default 0, as in Hub. */
  delay?: number
  disabled?: boolean
  /** Extra class on the tooltip itself. */
  className?: string
  /** The element it explains: one element (it gets aria-describedby), or
   *  text, which is wrapped in a focusable span. */
  children: ReactNode
}
export function Tooltip(props: TooltipProps): JSX.Element

export default Tooltip
