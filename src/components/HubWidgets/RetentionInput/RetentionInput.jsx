// Retention input: a number of days with an "Unlimited" checkbox. Vault's
// account editor: how long a storage account keeps its recordings. With
// Unlimited checked the field is read-only and shows ∞ centred; the number
// stays in the app's state, so unchecking brings it back.
//
// This file and retention-input.css are distributed as they are to other
// apps with `npm run sync:retention-input -- <app>/src/components/RetentionInput`.
// Keep them self-contained: plain JavaScript and React only (React 16.8 or
// later), no TypeScript, no imports from this repository, no icon library.
import React, { useState } from 'react';
import './retention-input.css';

const join = (...names) => names.filter(Boolean).join(' ');

let counter = 0;

// RetentionInput is one field. `value` is the number as the app holds it
// (a string or a number); `onChange` gets the input's change event, as a
// native input would give it. `unlimited` and `onUnlimitedChange(checked)`
// drive the checkbox. `readOnly` locks both, for an account the app cannot
// edit; `disabled` greys both out.
export function RetentionInput({
  id,
  name,
  label = 'Retention',
  unit = 'days',
  value,
  onChange,
  unlimited = false,
  onUnlimitedChange,
  unlimitedLabel = 'Unlimited',
  unlimitedDescription = 'Kept until deleted',
  placeholder,
  hint,
  error,
  readOnly = false,
  disabled = false,
  className,
  ...rest
}) {
  const [generatedId] = useState(() => `uug-retention-${++counter}`);
  const inputId = id || generatedId;
  const unlimitedId = `${inputId}-unlimited`;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = join(unlimited && unlimitedId, hint && !error && hintId, error && errorId) || undefined;
  return (
    <div
      className={join(
        'uug-retention',
        unlimited && 'is-unlimited',
        error && 'has-error',
        (readOnly || disabled) && 'is-locked',
        className,
      )}
      {...rest}
    >
      <div className="uug-retention__head">
        <label className="uug-retention__label" htmlFor={inputId}>
          {label}
          {unit && <span className="uug-retention__unit">{` (${unit})`}</span>}
        </label>
        <label className="uug-retention__unlimited">
          <input
            type="checkbox"
            name={name ? `${name}_unlimited` : undefined}
            checked={unlimited}
            disabled={readOnly || disabled}
            onChange={event => onUnlimitedChange && onUnlimitedChange(event.target.checked, event)}
          />
          <span>{unlimitedLabel}</span>
        </label>
      </div>
      <div className="uug-retention__field">
        <input
          id={inputId}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className="uug-retention__input"
          value={unlimited ? '' : value === undefined || value === null ? '' : value}
          placeholder={unlimited ? undefined : placeholder}
          readOnly={readOnly || unlimited}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={event => onChange && onChange(event)}
        />
        {unlimited && (
          <span className="uug-retention__infinity" aria-hidden="true">
            ∞
          </span>
        )}
      </div>
      {unlimited && (
        <span id={unlimitedId} className="uug-retention__sr">
          {unlimitedLabel}
          {`: ${unlimitedDescription}`}
        </span>
      )}
      {hint && !error && (
        <span id={hintId} className="uug-retention__hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className="uug-retention__error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

export default RetentionInput;
