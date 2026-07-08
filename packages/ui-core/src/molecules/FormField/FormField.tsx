import { useId, type ReactElement } from 'react';
import type { FormFieldProps } from './types';
import { Input } from '../../atoms/Input';
import { Label } from '../../atoms/Label';
import './form-field.css';

/**
 * FormField molecule — a labelled input field with optional error/hint.
 *
 * Composes the `Label` + `Input` atoms (from 04.2) into a single labelled field
 * unit. `fieldId` is the provided `id` prop, or a stable id derived via
 * `React.useId` (React 19 is installed, so `useId` is available — the "React <
 * 18" variation trigger does not fire). `errorId`/`hintId` derive from
 * `fieldId`.
 *
 * When `error` is set, the input is marked `invalid`/`aria-invalid` and
 * `aria-describedby` points at the error element (`role="alert"`). When `hint`
 * is set and `error` is not, `aria-describedby` points at the hint element.
 * `error` takes precedence over `hint` (a field in an error state should not
 * also announce a hint).
 *
 * The composed atoms are imported via internal relative paths and are NOT
 * re-exported from this module (lower-only rule: molecules depend on atoms
 * only; the molecule barrel stays a pure re-export of the molecule's own
 * surface).
 *
 * @param props - {@link FormFieldProps}
 */
export function FormField({
  label,
  name,
  id,
  value,
  defaultValue,
  onChange,
  onFocus,
  onBlur,
  type,
  placeholder,
  disabled = false,
  required = false,
  error,
  hint,
  className,
}: FormFieldProps): ReactElement {
  const reactId = useId();
  const fieldId = id ?? reactId;
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;

  const describedBy = error ? errorId : hint ? hintId : undefined;

  const classes = ['form-field'];
  if (error) classes.push('form-field--error');
  if (disabled) classes.push('form-field--disabled');
  if (className) classes.push(className);

  return (
    <div className={classes.join(' ')}>
      <Label htmlFor={fieldId} required={required}>
        {label}
      </Label>
      <Input
        id={fieldId}
        name={name}
        type={type}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        invalid={!!error}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy}
      />
      {error && (
        <span id={errorId} className="form-field__error" role="alert">
          {error}
        </span>
      )}
      {!error && hint && (
        <span id={hintId} className="form-field__hint">
          {hint}
        </span>
      )}
    </div>
  );
}
