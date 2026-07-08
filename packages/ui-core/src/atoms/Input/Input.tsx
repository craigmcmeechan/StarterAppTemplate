import type { ReactElement } from 'react';
import type { InputProps } from './types';
import './input.css';

/**
 * Input atom — a text input field.
 *
 * Renders an `<input>` (type defaults to `'text'`). Forwards `value` and
 * `onChange` (and other native attributes via spread) for controlled or
 * uncontrolled usage. When `invalid` is `true`, sets `aria-invalid="true"` and
 * adds the `input--invalid` class. Applies `input--disabled`/`input--readonly`
 * classes alongside the native `disabled`/`readOnly` attributes. The
 * `input--focus-ring` class is always present so the CSS `:focus-visible` ring
 * can target it (jsdom cannot resolve `:focus-visible` computed styles, so the
 * class — not the computed outline — is what tests assert; see the substep's
 * variation trigger).
 *
 * @param props - {@link InputProps}
 */
export function Input({
  invalid = false,
  type = 'text',
  className,
  ...rest
}: InputProps): ReactElement {
  const classes = ['input', 'input--focus-ring'];
  if (invalid) classes.push('input--invalid');
  if (rest.disabled) classes.push('input--disabled');
  if (rest.readOnly) classes.push('input--readonly');
  if (className) classes.push(className);

  return (
    <input
      type={type}
      className={classes.join(' ')}
      aria-invalid={invalid || undefined}
      {...rest}
    />
  );
}
