import type { ReactElement } from 'react';
import type { IconProps, IconSize } from './types';
import './icon.css';

/**
 * Inline SVG path data for the starter icon set. Each value is the `d`
 * attribute of a single `<path>` drawn on a 24×24 viewBox with
 * `stroke="currentColor"` (stroke-based icons, consistent line style).
 *
 * Typed as a `Record<string, string>` (rather than `Record<IconName, string>`)
 * so the unknown-name guard below can check for membership at runtime without
 * TypeScript narrowing the value to `string` (which would hide `undefined`).
 */
const ICON_PATHS: Record<string, string> = {
  check: 'M20 6 9 17l-5-5',
  close: 'M18 6 6 18M6 6l12 12',
  'chevron-down': 'M6 9l6 6 6-6',
  search: 'M21 21l-4.35-4.35M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z',
  plus: 'M12 5v14M5 12h14',
  info: 'M12 16v-4M12 8h.01',
};

/**
 * Icon atom — renders an inline SVG icon by name.
 *
 * Looks up the requested `name` in the starter set and renders an `<svg>`.
 * When `title` is provided, sets `role="img"` and `aria-label={title}` so the
 * icon is announced by screen readers; otherwise the icon is decorative
 * (`aria-hidden="true"`, `focusable="false"`). Size is applied via class names
 * (`icon--sm`/`icon--md`/`icon--lg`); color is `currentColor` so the icon
 * inherits the surrounding text color. Unknown names render nothing without
 * throwing.
 *
 * @param props - {@link IconProps}
 */
export function Icon({ name, size = 'md', title, className }: IconProps): ReactElement | null {
  const path = ICON_PATHS[name];
  if (!path) return null;

  const classes = ['icon', `icon--${size}` as `icon--${IconSize}`];
  if (className) classes.push(className);

  return (
    <svg
      className={classes.join(' ')}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable={title ? undefined : 'false'}
    >
      <path d={path} />
    </svg>
  );
}
