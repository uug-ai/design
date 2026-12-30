import { useMemo } from 'react'
import '../IsoIllustration/component.css'
import { DRAWINGS, type DesignDrawing } from './drawings'
import './component.css'

/** A decorative drawing about the design system, in the iso illustration style. */
function DesignIllustration({ drawing, className = '' }: { drawing: DesignDrawing; className?: string }) {
  // The markup is static and built from ./drawings, never from user input.
  const svg = useMemo(() => {
    const { viewBox, markup } = DRAWINGS[drawing]()
    return `<svg viewBox="${viewBox}" focusable="false">${markup}</svg>`
  }, [drawing])
  return (
    <div
      className={`iso-illustration design-illustration ${className}`.trim()}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

export default DesignIllustration
