import { Children, cloneElement, isValidElement, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './tooltip.css'

// Hub's tooltip (Angular Material's matTooltip, styled by .mat-mdc-tooltip in
// hub-frontend scss/app.scss) for React apps: a short dark label next to the
// element it explains. It shows on hover and on keyboard focus, hides on
// Escape, and is drawn in document.body with fixed coordinates, so a parent
// with overflow: hidden (a table cell) does not clip it. When it does not fit
// on the asked side it flips to the other side.

const GAP = 9 // Hub's tooltip margin, size(0.75).
const EDGE = 8 // Minimum distance to the window edge.
const OPPOSITE = { above: 'below', below: 'above', left: 'right', right: 'left' }

let counter = 0

function place(anchor, bubble, wanted) {
  const fits = {
    above: anchor.top - bubble.height - GAP >= EDGE,
    below: anchor.bottom + bubble.height + GAP <= window.innerHeight - EDGE,
    left: anchor.left - bubble.width - GAP >= EDGE,
    right: anchor.right + bubble.width + GAP <= window.innerWidth - EDGE,
  }
  const side = fits[wanted] || !fits[OPPOSITE[wanted]] ? wanted : OPPOSITE[wanted]
  let top
  let left
  if (side === 'above' || side === 'below') {
    top = side === 'above' ? anchor.top - bubble.height - GAP : anchor.bottom + GAP
    left = anchor.left + anchor.width / 2 - bubble.width / 2
  } else {
    top = anchor.top + anchor.height / 2 - bubble.height / 2
    left = side === 'left' ? anchor.left - bubble.width - GAP : anchor.right + GAP
  }
  const clamp = (value, max) => Math.min(Math.max(value, EDGE), Math.max(EDGE, max - EDGE))
  return {
    side,
    top: clamp(top, window.innerHeight - bubble.height),
    left: clamp(left, window.innerWidth - bubble.width),
  }
}

export function Tooltip({ content, placement = 'above', multiline = false, delay = 0, disabled = false, className, children }) {
  const [id] = useState(() => `uug-tooltip-${++counter}`)
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState(null)
  const anchorRef = useRef(null)
  const bubbleRef = useRef(null)
  const timer = useRef(null)
  const active = open && !disabled && content !== null && content !== undefined && content !== ''

  const show = () => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(true), delay)
  }
  const hide = () => {
    clearTimeout(timer.current)
    setOpen(false)
    setPosition(null)
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  useLayoutEffect(() => {
    if (!active || !anchorRef.current || !bubbleRef.current) return undefined
    const update = () => {
      if (!anchorRef.current || !bubbleRef.current) return
      // offsetWidth/Height: the size without the scale-in animation's transform.
      const bubble = { width: bubbleRef.current.offsetWidth, height: bubbleRef.current.offsetHeight }
      setPosition(place(anchorRef.current.getBoundingClientRect(), bubble, placement))
    }
    update()
    const onKey = event => {
      if (event.key === 'Escape') hide()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [active, content, placement])

  // The description for screen readers lives next to the element, so it is
  // read on focus whether or not the bubble is drawn yet.
  const child = Children.count(children) === 1 && isValidElement(children)
    ? cloneElement(children, {
        'aria-describedby': [children.props['aria-describedby'], id].filter(Boolean).join(' '),
      })
    : <span tabIndex={0} aria-describedby={id}>{children}</span>

  const classes = ['uug-tooltip']
  if (multiline) classes.push('uug-tooltip--multiline')
  if (position) classes.push(`uug-tooltip--${position.side}`)
  if (className) classes.push(className)

  return (
    <span
      ref={anchorRef}
      className="uug-tooltip-anchor"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {child}
      {!disabled && (
        <span id={id} hidden>
          {content}
        </span>
      )}
      {active && typeof document !== 'undefined' && createPortal(
        <div
          ref={bubbleRef}
          className={classes.join(' ')}
          aria-hidden="true"
          style={position ? { top: position.top, left: position.left } : { top: 0, left: 0, visibility: 'hidden' }}
        >
          {content}
        </div>,
        document.body,
      )}
    </span>
  )
}

export default Tooltip
