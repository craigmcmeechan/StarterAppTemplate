import type { ReactElement } from 'react';
import type { ButtonProps } from './types';
import './button.css';

/**
 * Button atom — triggers an action.
 *
 * Renders a `<button>` with variant/size/loading classes
 * (`btn btn--<variant> btn--<size>`). When `loading` is `true`, renders a
 * spinner element and forces `disabled` (so clicks cannot fire — loading
 * implies disabled). Legitimate native button attributes (`onClick`, `type`,
 * `aria-*`) are spread through via rest props.
 *
 * @param props - {@link ButtonProps}
 */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className,
  children,
  ...rest
}: ButtonProps): ReactElement {
  const isDisabled = Boolean(disabled || loading);
  const classes = ['btn', `btn--${variant}`, `btn--${size}`];
  if (loading) classes.push('btn--loading');
  if (isDisabled) classes.push('btn--disabled');
  if (className) classes.push(className);

  return (
    <button
      className={classes.join(' ')}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      aria-disabled={isDisabled || undefined}
      {...rest}
    >
      {loading && <span className="btn__spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
