import type { ReactElement } from 'react';
import type { BadgeProps } from './types';
import './badge.css';

/**
 * Badge atom — a count or status pill.
 *
 * Renders a `<span class="badge badge--<tone>">`. Two modes:
 *
 * - **Count mode** (`count` provided): renders the count, capped at `max`
 *   (renders `{max}+` when `count > max`; renders `count` verbatim when
 *   `count <= max`, including at equality). Sets `role="status"` and an
 *   `aria-label` describing the displayed count so screen readers announce it.
 * - **Pill mode** (`count` omitted): renders `children` as a status pill
 *   without `role="status"` (the children convey their own semantics).
 *
 * @param props - {@link BadgeProps}
 */
export function Badge({
  tone = 'neutral',
  count,
  max = 99,
  children,
  className,
}: BadgeProps): ReactElement {
  const classes = ['badge', `badge--${tone}`];
  if (className) classes.push(className);

  if (count !== undefined) {
    const overflow = count > max;
    const display = overflow ? `${max}+` : `${count}`;
    return (
      <span className={classes.join(' ')} role="status" aria-label={display}>
        {display}
      </span>
    );
  }

  return <span className={classes.join(' ')}>{children}</span>;
}
