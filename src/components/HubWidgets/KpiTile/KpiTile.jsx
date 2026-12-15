// KPI tile: a figure with its label and a line of detail, for a row of
// tiles above a list (Factory's Discovery page: cameras found, without an
// Agent, brands recognised, last scan). Hub's dashboard figures are HubKpi;
// this tile adds an icon and label on top, a detail line, a progress bar,
// a tone, and can be a button that filters the list below.
//
// This file and kpi-tile.css are distributed as they are to other apps with
// `npm run sync:kpi-tile -- <app>/src/components/KpiTile`. Keep them
// self-contained: plain JavaScript and React only (React 16.8 or later), no
// TypeScript, no imports from this repository, no icon library (the app
// passes its own icon).
import React from 'react';
import './kpi-tile.css';

const join = (...names) => names.filter(Boolean).join(' ');

// KpiTile is one tile. With onClick it is a button; `active` marks the
// filter it applies. `loading` keeps the label and draws placeholders for
// the figure and the detail.
export function KpiTile({
  icon,
  label,
  value,
  total,
  detail,
  detailTitle,
  tone,
  active = false,
  progress,
  loading = false,
  onClick,
  className,
  ...rest
}) {
  const Tag = onClick ? 'button' : 'div';
  const percent = progress === undefined || progress === null ? null : Math.max(0, Math.min(100, Math.round(progress)));
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      className={join('uug-kpi', tone && `is-${tone}`, active && 'is-active', loading && 'is-loading', className)}
      onClick={onClick}
      aria-pressed={onClick ? active : undefined}
      aria-busy={loading || undefined}
      {...rest}
    >
      <span className="uug-kpi__head">
        {icon && (
          <span className="uug-kpi__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <span className="uug-kpi__label">{label}</span>
      </span>
      <span className="uug-kpi__value">
        {loading ? (
          <span className="uug-kpi__placeholder" />
        ) : (
          <>
            {value}
            {total !== undefined && total !== null && <span className="uug-kpi__total">{` / ${total}`}</span>}
          </>
        )}
      </span>
      <span className="uug-kpi__detail" title={!loading && detailTitle ? detailTitle : undefined}>
        {loading ? <span className="uug-kpi__placeholder uug-kpi__placeholder--line" /> : detail}
      </span>
      {percent !== null && !loading && (
        <span className="uug-kpi__progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${percent}%` }} />
        </span>
      )}
    </Tag>
  );
}

// KpiTiles lays tiles out in a row: `columns` wide (4 by default), two
// wide on narrow screens.
export function KpiTiles({ children, columns = 4, className, style, ...rest }) {
  return (
    <div className={join('uug-kpis', className)} style={{ '--uug-kpi-columns': columns, ...style }} {...rest}>
      {children}
    </div>
  );
}

export default KpiTile;
