import type { ChangeEvent, HTMLAttributes, ReactNode } from 'react'

export interface RetentionInputProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** The input's id; generated when omitted. The checkbox gets `${id}-unlimited`. */
  id?: string
  /** The input's name; the checkbox gets `${name}_unlimited`. */
  name?: string
  /** Default "Retention". */
  label?: ReactNode
  /** Drawn after the label in brackets. Default "days"; pass '' for none. */
  unit?: string
  /** The number of days as the app holds it. Shown only while not unlimited. */
  value?: string | number
  /** The input's change event, as a native input gives it. */
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void
  /** Checked: the field is read-only and shows ∞. */
  unlimited?: boolean
  onUnlimitedChange?: (unlimited: boolean, event: ChangeEvent<HTMLInputElement>) => void
  /** The checkbox text. Default "Unlimited". */
  unlimitedLabel?: ReactNode
  /** Read to screen readers after the checkbox text while unlimited. Default "Kept until deleted". */
  unlimitedDescription?: string
  placeholder?: string
  /** A line under the field; hidden while there is an error. */
  hint?: ReactNode
  /** Red label and border, with the message under the field. */
  error?: ReactNode
  /** Locks the number and the checkbox: an account the app cannot edit. */
  readOnly?: boolean
  disabled?: boolean
}

export function RetentionInput(props: RetentionInputProps): JSX.Element

export default RetentionInput
