// Documentation helpers for the V2 stories: v1 beside v2, and the findings a
// story answers. Not part of the widget set.
import type { ReactNode } from 'react'
import { HubV2 } from './widgets'

export function V2Doc({ title, findings, children, intro }: { title: string; findings: string[]; intro?: ReactNode; children: ReactNode }) {
  return <HubV2><div className="v2-doc">
    <header className="v2-stack" style={{ gap: 8 }}>
      <div className="v2-findings" aria-label="Findings">{findings.map((f) => <span key={f} className="v2-finding">{f}</span>)}</div>
      <h1 className="v2-h2">{title}</h1>
      {intro && <p className="v2-doc-note">{intro}</p>}
    </header>
    {children}
  </div></HubV2>
}

/** Today's widget (v1, from Components) beside the V2 widget, with what changed. The v1 column is outside V2's styling (`v2-legacy`), so it looks as it does in Components. */
export function V2Compare({ v1, v2, changes, v1Label = 'v1 · today' }: { v1: ReactNode; v2: ReactNode; changes: string[]; v1Label?: string }) {
  return <div className="v2-stack" style={{ gap: 16 }}>
    <div className="v2-compare">
      <div className="v2-compare-col"><span className="v2-tag is-v1" style={{ justifySelf: 'start' }}>{v1Label}</span><div className="v2-panel v2-legacy">{v1}</div></div>
      <div className="v2-compare-col"><span className="v2-tag is-v2" style={{ justifySelf: 'start' }}>v2</span><div className="v2-panel">{v2}</div></div>
    </div>
    <ul className="v2-doc-list">{changes.map((c) => <li key={c}>{c}</li>)}</ul>
  </div>
}

export function V2Section({ title, children, note }: { title: string; note?: ReactNode; children: ReactNode }) {
  return <section className="v2-doc-section"><h2 className="v2-h3">{title}</h2>{note && <p className="v2-doc-note">{note}</p>}{children}</section>
}
