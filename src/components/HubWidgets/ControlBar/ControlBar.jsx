// Control bar: the band under a page title that holds search, filter tabs and
// sorting, after Hub's `.control-bar` (hub-frontend scss/app.scss).
//
// This file and control-bar.css are distributed as they are to other apps
// with `npm run sync:control-bar -- <app>/src/components/ControlBar`. Keep
// them self-contained: plain JavaScript and React only (React 16.8 or
// later), no TypeScript, no imports from this repository, no icon library.
import React from 'react';
import './control-bar.css';

const join = (...names) => names.filter(Boolean).join(' ');

// ControlBar lays out its children as filter cells on the left (search,
// tabs, selects), and `end` on the right (sorting, a status line).
export function ControlBar({ children, end, className, ...rest }) {
  return (
    <div className={join('uug-control-bar', className)} {...rest}>
      <div className="uug-control-bar__filtering">{children}</div>
      {end && <div className="uug-control-bar__end">{end}</div>}
    </div>
  );
}

const SearchIcon = () => (
  <svg className="uug-control-bar__icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      d="M17 17l4 4M3 11a8 8 0 1016 0 8 8 0 00-16 0z"
    />
  </svg>
);

// ControlBarSearch is the search cell. Pass value and onChange like an
// input; label names the field for screen readers and defaults to the
// placeholder.
export function ControlBarSearch({ label, placeholder = 'Search', className, ...input }) {
  return (
    <label className={join('uug-control-bar__cell', 'uug-control-bar__search', className)}>
      <SearchIcon />
      <span className="uug-control-bar__sr-only">{label || placeholder}</span>
      <input type="search" placeholder={placeholder} autoComplete="off" {...input} />
    </label>
  );
}

// ControlBarTabs groups the tabs of one filter; each ControlBarTab shows its
// label and, when given, a count. The active tab carries aria-pressed.
export function ControlBarTabs({ children, label = 'Filter', className, ...rest }) {
  return (
    <div className={join('uug-control-bar__tabs', className)} role="group" aria-label={label} {...rest}>
      {children}
    </div>
  );
}

export function ControlBarTab({ children, count, active = false, className, ...button }) {
  return (
    <button type="button" className={join('uug-control-bar__tab', active && 'is-active', className)} aria-pressed={active} {...button}>
      {children}
      {count !== undefined && count !== null && <span className="uug-control-bar__count">{count}</span>}
    </button>
  );
}

// ControlBarText is a quiet line of text for the end of the bar, such as
// when the list was last refreshed.
export function ControlBarText({ children, className, ...rest }) {
  return (
    <span className={join('uug-control-bar__text', className)} {...rest}>
      {children}
    </span>
  );
}

export default ControlBar;
