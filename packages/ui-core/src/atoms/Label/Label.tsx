import type { ReactElement } from 'react';
import type { LabelProps } from './types';
import './label.css';

/**
 * Label atom — a label associated to a form control.
 *
 * Renders a `<label>` with `htmlFor` (inherited from `LabelHTMLAttributes`).
 * When `required` is `true`, renders a
 * `<span class="label__required" aria-hidden="true">*</span>` after the text and
 * sets `aria-required="true"` on the label. The visual `*` is decorative
 * (`aria-hidden`) so it is not announced twice; `aria-required` conveys the
 * requiredness semantically to assistive technology.
 *
 * @param props - {@link LabelProps}
 */
export function Label({
  required = false,
  className,
  children,
  ...rest
}: LabelProps): ReactElement {
  const classes = ['label'];
  if (required) classes.push('label--required');
  if (className) classes.push(className);

  return (
    <label className={classes.join(' ')} aria-required={required || undefined} {...rest}>
      {children}
      {required && (
        <span className="label__required" aria-hidden="true">
          *
        </span>
      )}
    </label>
  );
}
